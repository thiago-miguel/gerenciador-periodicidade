import { useEffect, useState } from 'react'

import Cabecalho from './components/Cabecalho'
import CardTarefa from './components/CardTarefa'
import FormularioTarefa, {
  type DadosFormularioTarefa,
} from './components/FormularioTarefa'

import type {
  Tarefa,
  Execucao,
  Categoria,
  Equipamento,
  DataISO,
} from './domain/tipos'
import { proximaData } from './domain/datas'

import { repositorioDexie } from './data/repositorioDexie'
import { inicializarBanco } from './data/inicializar'

function obterHoje(): string {
  const hoje = new Date()

  const ano = hoje.getFullYear()
  const mes = String(hoje.getMonth() + 1).padStart(2, '0')
  const dia = String(hoje.getDate()).padStart(2, '0')

  return `${ano}-${mes}-${dia}`
}

function formatarData(data: string): string {
  const [ano, mes, dia] = data.split('-')
  return `${dia}/${mes}/${ano}`
}

export default function App() {
  const hoje = obterHoje()

  const [tarefas, setTarefas] = useState<Tarefa[]>([])
  const [historicoExecucoes, setHistoricoExecucoes] = useState<Execucao[]>([])
  const [carregando, setCarregando] = useState(true)
  const [modalAberto, setModalAberto] = useState(false)
  const [categorias, setCategorias] = useState<Categoria[]>([])
  const [equipamentos, setEquipamentos] = useState<Equipamento[]>([])
  const [categoriaFiltro, setCategoriaFiltro] = useState<string | null>(null)
  const [tarefaEmEdicao, setTarefaEmEdicao] = useState<Tarefa | null>(null)

  function abrirNovaTarefa() {
    setTarefaEmEdicao(null)
    setModalAberto(true)
  }

  function abrirEdicaoTarefa(tarefa: Tarefa) {
    setTarefaEmEdicao(tarefa)
    setModalAberto(true)
  }

  function fecharModal() {
    setModalAberto(false)
    setTarefaEmEdicao(null)
  }

  useEffect(() => {
    async function carregarDados() {
      try {
        await inicializarBanco()

        const tarefasCarregadas = await repositorioDexie.listarTarefas()
        const categoriasCarregadas = await repositorioDexie.listarCategorias()
        const equipamentosCarregados = await repositorioDexie.listarEquipamentos()

        const historicos = await Promise.all(
          tarefasCarregadas.map((tarefa) =>
            repositorioDexie.listarExecucoes(tarefa.id),
          ),
        )

        setTarefas(tarefasCarregadas)
        setHistoricoExecucoes(historicos.flat())
        setCategorias(categoriasCarregadas)
        setEquipamentos(equipamentosCarregados)
      } catch (erro) {
        console.error('Erro ao carregar dados:', erro)
      } finally {
        setCarregando(false)
      }
    }

    carregarDados()
  }, [])

  const tarefasExibicao = tarefas.flatMap((tarefa) => {
    const historico = historicoExecucoes
      .filter((execucao) => execucao.tarefaId === tarefa.id)
      .sort((a, b) => b.data.localeCompare(a.data))

    const ultimaData =
      historico[0]?.data ??
      tarefa.dataInicioContagem ??
      tarefa.dataCriacao

    const proxima = proximaData(
      ultimaData,
      tarefa.frequencia,
    )

    const categoria = categorias.find(
      (categoria) => categoria.id === tarefa.categoriaId,
    )

    const equipamento = equipamentos.find(
      (equipamento) => equipamento.id === tarefa.equipamentoId,
    )

    return [{
      tarefa,
      equipamentoNome: equipamento?.nome,
      categoriaCor: categoria?.cor ?? '#6b7280',
      proximaData: proxima,
      atrasada: proxima < hoje,
    }]
  })

  tarefasExibicao.sort((a, b) =>
    a.proximaData.localeCompare(b.proximaData),
  )

  const tarefasFiltradas = categoriaFiltro
    ? tarefasExibicao.filter(
        (item) => item.tarefa.categoriaId === categoriaFiltro,
      )
  : tarefasExibicao

  async function salvarTarefa(dados: DadosFormularioTarefa) {
    // Cria uma categoria nova, se necessário.
    const categoriaNova: Categoria | undefined = dados.novaCategoria
      ? {
          id: crypto.randomUUID(),
          nome: dados.novaCategoria,
          cor: '#6b7280',
        }
      : undefined

    // Cria um equipamento novo, se necessário.
    const equipamentoNovo: Equipamento | undefined = dados.novoEquipamento
      ? {
          id: crypto.randomUUID(),
          nome: dados.novoEquipamento,
        }
      : undefined

    const tarefaId = crypto.randomUUID()

    const tarefa: Tarefa = {
      id: tarefaId,
      item: dados.item,
      categoriaId: categoriaNova?.id ?? dados.categoriaId,
      equipamentoId: equipamentoNovo?.id ?? dados.equipamentoId,
      frequencia: dados.frequencia,
      dataCriacao: hoje,
      dataInicioContagem: hoje,
    }

    // Só cria uma execução se o usuário informou uma data anterior.
    const execucao: Execucao | undefined = dados.dataUltimaExecucao
      ? {
          id: crypto.randomUUID(),
          tarefaId,
          data: dados.dataUltimaExecucao,
          origem: 'informada',
        }
      : undefined

    if (dados.dataUltimaExecucao && dados.dataUltimaExecucao > hoje) {
      alert('A última execução não pode estar no futuro.')
      return
    }

    try {
      await repositorioDexie.salvarCadastroTarefa({
        tarefa,
        categoria: categoriaNova,
        equipamento: equipamentoNovo,
        execucao,
      })

      // Atualiza os estados do aplicativo.
      setTarefas((atual) => [...atual, tarefa])

      if (categoriaNova) {
        setCategorias((atual) => [...atual, categoriaNova])
      }

      if (equipamentoNovo) {
        setEquipamentos((atual) => [...atual, equipamentoNovo])
      }

      if (execucao) {
        setHistoricoExecucoes((atual) => [...atual, execucao])
      }

      setModalAberto(false)
    } catch (erro) {
      console.error('Erro ao salvar tarefa:', erro)
      alert('Não foi possível salvar a tarefa. Tente novamente.')
    }
  }

  async function editarTarefa(dados: DadosFormularioTarefa) {
    if (!tarefaEmEdicao) return

    const categoriaNova: Categoria | undefined = dados.novaCategoria
      ? {
          id: crypto.randomUUID(),
          nome: dados.novaCategoria,
          cor: '#6b7280',
        }
      : undefined

    const equipamentoNovo: Equipamento | undefined = dados.novoEquipamento
      ? {
          id: crypto.randomUUID(),
          nome: dados.novoEquipamento,
        }
      : undefined

    // Atualiza os dados sem perder informações existentes da tarefa.
    const tarefaAtualizada: Tarefa = {
      ...tarefaEmEdicao,
      item: dados.item,
      categoriaId: categoriaNova?.id ?? dados.categoriaId,
      equipamentoId: equipamentoNovo?.id ?? dados.equipamentoId,
      frequencia: dados.frequencia,
      dataInicioContagem:
        dados.dataUltimaExecucao === null
          ? hoje
          : tarefaEmEdicao.dataInicioContagem,
    }

    // Determina se devemos substituir, remover ou preservar
    // a última execução informada manualmente.
    const execucaoInformada: Execucao | null | undefined =
      permiteAlterarUltimaExecucao
        ? dados.dataUltimaExecucao
          ? {
              id: crypto.randomUUID(),
              tarefaId: tarefaEmEdicao.id,
              data: dados.dataUltimaExecucao,
              origem: 'informada',
            }
          : dados.dataUltimaExecucao === null
            ? null
            : undefined
        : undefined

    if (execucaoInformada && execucaoInformada.data > hoje) {
      alert('A última execução não pode estar no futuro.')
      return
    }

    try {
      await repositorioDexie.salvarEdicaoTarefa({
        tarefa: tarefaAtualizada,
        categoria: categoriaNova,
        equipamento: equipamentoNovo,
        execucaoInformada,
      })

      // Atualiza a tarefa na tela.
      setTarefas((atual) =>
        atual.map((tarefa) =>
          tarefa.id === tarefaAtualizada.id
            ? tarefaAtualizada
            : tarefa,
        ),
      )

      // Inclui a categoria nova, se houver.
      if (categoriaNova) {
        setCategorias((atual) => [...atual, categoriaNova])
      }

      // Inclui o equipamento novo, se houver.
      if (equipamentoNovo) {
        setEquipamentos((atual) => [...atual, equipamentoNovo])
      }

      // Atualiza somente a execução informada manualmente.
      if (execucaoInformada !== undefined) {
        setHistoricoExecucoes((atual) => [
          ...atual.filter(
            (execucao) =>
              !(
                execucao.tarefaId === tarefaEmEdicao.id &&
                execucao.origem === 'informada'
              ),
          ),
          ...(execucaoInformada ? [execucaoInformada] : []),
        ])
      }

      fecharModal()
    } catch (erro) {
      console.error('Erro ao editar tarefa:', erro)
      alert('Não foi possível salvar as alterações. Tente novamente.')
    }
  }

  async function salvarFormularioTarefa(dados: DadosFormularioTarefa) {
    if (tarefaEmEdicao) {
      await editarTarefa(dados)
    } else {
      await salvarTarefa(dados)
    }
  }

  async function registrarExecucao(tarefaId: string, data: DataISO) {
    if (data > hoje) {
      alert('A data da execução não pode estar no futuro.')
      return
    }

    const execucaoExistente = historicoExecucoes.some(
      (execucao) =>
        execucao.tarefaId === tarefaId &&
        execucao.data === data,
    )

    if (execucaoExistente) {
      alert('Já existe uma execução registrada para essa tarefa nessa data.')
      return
    }

    const novaExecucao: Execucao = {
      id: crypto.randomUUID(),
      tarefaId,
      data,
      origem: 'aplicativo',
    }

    try {
      await repositorioDexie.registrarExecucao(novaExecucao)

      setHistoricoExecucoes((atual) => [
        ...atual,
        novaExecucao,
      ])
    } catch (erro) {
      console.error('Erro ao registrar execução:', erro)
      alert('Não foi possível registrar a execução.')
    }
  }

  async function concluirTarefa(tarefaId: string) {
    await registrarExecucao(tarefaId, hoje)
  }

  async function concluirTarefaEm(tarefaId: string, data: DataISO) {
    await registrarExecucao(tarefaId, data)
  }

  const historicoTarefaEmEdicao = tarefaEmEdicao
    ? historicoExecucoes.filter(
        (execucao) => execucao.tarefaId === tarefaEmEdicao.id,
      )
    : []

  const ultimaExecucaoInformada = historicoTarefaEmEdicao
    .filter((execucao) => execucao.origem === 'informada')
    .sort((a, b) => b.data.localeCompare(a.data))[0]?.data

  const permiteAlterarUltimaExecucao =
    tarefaEmEdicao !== null &&
    !historicoTarefaEmEdicao.some(
      (execucao) => execucao.origem === 'aplicativo',
    )

  return (
    <div className="app">
      <Cabecalho
        onNovaTarefa={abrirNovaTarefa}
        categorias={categorias}
        categoriaFiltro={categoriaFiltro}
        onFiltrarCategoria={setCategoriaFiltro}
      />

      {modalAberto && (
        <div className="modal">
          <div className="modal__conteudo">
            <FormularioTarefa
              key={tarefaEmEdicao?.id ?? 'nova'}
              tarefa={tarefaEmEdicao ?? undefined}
              categorias={categorias}
              equipamentos={equipamentos}
              onSalvar={salvarFormularioTarefa}
              ultimaExecucaoInformada={ultimaExecucaoInformada}
              permiteAlterarUltimaExecucao={permiteAlterarUltimaExecucao}
            />
            <button
              type="button"
              onClick={fecharModal}
            >
              Fechar
            </button>
          </div>
        </div>
      )}

      <main className="lista-tarefas">
        {carregando ? (
          <p>Carregando tarefas...</p>
        ) : (
          tarefasFiltradas.map((item) => (
            <CardTarefa
              key={item.tarefa.id}
              tarefa={item.tarefa}
              equipamentoNome={item.equipamentoNome}
              categoriaCor={item.categoriaCor}
              proximaData={formatarData(item.proximaData)}
              atrasada={item.atrasada}
              onConcluir={concluirTarefa}
              onEditar={abrirEdicaoTarefa}
              hoje={hoje}
              onConcluirEm={concluirTarefaEm}
            />
          ))
        )}
      </main>
    </div>
  )
}