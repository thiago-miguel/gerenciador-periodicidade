import { useEffect, useState } from 'react'

import Cabecalho from './components/Cabecalho'
import CardTarefa from './components/CardTarefa'
import FormularioTarefa, {
  type DadosFormularioTarefa,
} from './components/FormularioTarefa'

import type {
  Tarefa,
  Execucao,
  Ocorrencia,
  ExecucaoLegada,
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
  const [ocorrencias, setOcorrencias] = useState<Ocorrencia[]>([])
  const [historicoExecucoes, setHistoricoExecucoes] = useState<ExecucaoLegada[]>([])
  const [carregando, setCarregando] = useState(true)
  const [modalAberto, setModalAberto] = useState(false)
  const [categorias, setCategorias] = useState<Categoria[]>([])
  const [equipamentos, setEquipamentos] = useState<Equipamento[]>([])
  const [categoriaFiltro, setCategoriaFiltro] = useState<string | null>(null)
  const [tarefaEmEdicao, setTarefaEmEdicao] = useState<Tarefa | null>(null)
  const [execucoesPorOcorrencia, setExecucoesPorOcorrencia] = useState<Execucao[]>([])
  const [ocorrenciaEmGerenciamento, setOcorrenciaEmGerenciamento] = useState<{
    tarefa: Tarefa
    dataPrevista: DataISO
  } | null>(null)
  const [modoAdiamento, setModoAdiamento] = useState(false)
  const [dataAdiamento, setDataAdiamento] = useState<DataISO | ''>('')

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

        const ocorrenciasPorTarefa = await Promise.all(
          tarefasCarregadas.map((tarefa) =>
            repositorioDexie.listarOcorrencias(tarefa.id),
          ),
        )

        const historicos = await Promise.all(
          tarefasCarregadas.map((tarefa) =>
            repositorioDexie.listarExecucoes(tarefa.id),
          ),
        )

        const todasOcorrencias = ocorrenciasPorTarefa.flat()

        const execucoesCarregadas = await Promise.all(
          todasOcorrencias.map((ocorrencia) =>
            repositorioDexie.listarExecucoesPorOcorrencia(ocorrencia.id),
          ),
        )

        setTarefas(tarefasCarregadas)
        setOcorrencias(ocorrenciasPorTarefa.flat())
        setExecucoesPorOcorrencia(execucoesCarregadas.flat())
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

  const tarefasExibicao = ocorrencias.flatMap((ocorrencia) => {
    // A tela principal mostra somente ocorrências pendentes.
    if (
      ocorrencia.situacao !== 'pendente' ||
      !ocorrencia.dataPrevista
    ) {
      return []
    }

    const tarefa = tarefas.find(
      (tarefa) => tarefa.id === ocorrencia.tarefaId,
    )

    if (!tarefa || tarefa.dataEncerramento) {
      return []
    }

    const categoria = categorias.find(
      (categoria) => categoria.id === ocorrencia.categoriaId,
    )

    const equipamento = equipamentos.find(
      (equipamento) => equipamento.id === ocorrencia.equipamentoId,
    )

    return [{
      tarefa,
      ocorrencia,
      item: ocorrencia.item,
      equipamentoNome: equipamento?.nome,
      categoriaCor: categoria?.cor ?? '#6b7280',
      proximaData: ocorrencia.dataPrevista,
      atrasada: ocorrencia.dataPrevista < hoje,
    }]
  })

  tarefasExibicao.sort((a, b) =>
    a.proximaData.localeCompare(b.proximaData),
  )

  tarefasExibicao.sort((a, b) =>
    a.proximaData.localeCompare(b.proximaData),
  )

  const tarefasFiltradas = categoriaFiltro
    ? tarefasExibicao.filter(
        (item) => item.ocorrencia.categoriaId === categoriaFiltro,
      )
  : tarefasExibicao

  async function salvarTarefa(dados: DadosFormularioTarefa) {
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

    const tarefaId = crypto.randomUUID()

    const dataReferencia = dados.dataUltimaExecucao ?? hoje

    if (dataReferencia > hoje) {
      alert('A última execução não pode estar no futuro.')
      return
    }

    const tarefa: Tarefa = {
      id: tarefaId,
      item: dados.item,
      categoriaId: categoriaNova?.id ?? dados.categoriaId,
      equipamentoId: equipamentoNovo?.id ?? dados.equipamentoId,
      frequencia: dados.frequencia,
      dataCriacao: hoje,
      dataInicioContagem: dataReferencia,
    }

    // Calcula a primeira ocorrência pendente.
    const proxima = proximaData(
      dataReferencia,
      tarefa.frequencia,
    )

    const ocorrenciaPendente: Ocorrencia = {
      id: crypto.randomUUID(),
      tarefaId,
      item: tarefa.item,
      categoriaId: tarefa.categoriaId,
      equipamentoId: tarefa.equipamentoId,
      dataPrevistaOriginal: proxima,
      dataPrevista: proxima,
      dataCriacao: hoje,
      situacao: 'pendente',
    }

    // Se o usuário informou uma última execução,
    // criamos uma ocorrência histórica e sua execução.
    const ocorrenciaHistorica: Ocorrencia | undefined =
      dados.dataUltimaExecucao
        ? {
            id: crypto.randomUUID(),
            tarefaId,
            item: tarefa.item,
            categoriaId: tarefa.categoriaId,
            equipamentoId: tarefa.equipamentoId,
            dataCriacao: hoje,
            situacao: 'concluida',
          }
        : undefined

    const execucaoInformada: Execucao | undefined =
      ocorrenciaHistorica && dados.dataUltimaExecucao
        ? {
            id: crypto.randomUUID(),
            ocorrenciaId: ocorrenciaHistorica.id,
            data: dados.dataUltimaExecucao,
            origem: 'informada',
          }
        : undefined

    try {
      await repositorioDexie.salvarCadastroTarefaComOcorrencias({
        tarefa,
        categoria: categoriaNova,
        equipamento: equipamentoNovo,
        ocorrenciaPendente,
        ocorrenciaHistorica,
        execucaoInformada,
      })

      setTarefas((atual) => [...atual, tarefa])

      setOcorrencias((atual) => [
        ...atual,
        ocorrenciaPendente,
        ...(ocorrenciaHistorica ? [ocorrenciaHistorica] : []),
      ])

      if (categoriaNova) {
        setCategorias((atual) => [...atual, categoriaNova])
      }

      if (equipamentoNovo) {
        setEquipamentos((atual) => [...atual, equipamentoNovo])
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
    const execucaoInformada: ExecucaoLegada | null | undefined =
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

  async function registrarConclusao(
    ocorrenciaId: string,
    data: DataISO,
  ) {
    if (data > hoje) {
      alert('A data da execução não pode estar no futuro.')
      return
    }

    const ocorrenciaAtual = ocorrencias.find(
      (item) => item.id === ocorrenciaId,
    )

    if (!ocorrenciaAtual || ocorrenciaAtual.situacao !== 'pendente') {
      alert('Essa ocorrência não está disponível para conclusão.')
      return
    }

    const tarefa = tarefas.find(
      (item) => item.id === ocorrenciaAtual.tarefaId,
    )

    if (!tarefa || tarefa.dataEncerramento) {
      alert('A tarefa não está disponível.')
      return
    }

    // Identifica todas as ocorrências dessa sequência.
    const idsOcorrencias = ocorrencias
      .filter((item) => item.tarefaId === tarefa.id)
      .map((item) => item.id)

    // Recupera as datas das execuções anteriores.
    const datasExecucoes = execucoesPorOcorrencia
      .filter((item) => idsOcorrencias.includes(item.ocorrenciaId))
      .map((item) => item.data)

    // Uma ocorrência ignorada também representa um ciclo
    // que avançou a recorrência.
    const datasIgnoradas = ocorrencias
      .filter(
        (item) =>
          item.tarefaId === tarefa.id &&
          item.situacao === 'ignorada' &&
          item.dataPrevista,
      )
      .map((item) => item.dataPrevista!)

    // Preserva o comportamento anterior: um registro mais antigo
    // não deve fazer a recorrência voltar no tempo.
    const datasReferencia = [
      ...datasExecucoes,
      ...datasIgnoradas,
      data,
    ]

    const ultimaData = datasReferencia.reduce(
      (maior, atual) => atual > maior ? atual : maior,
    )

    const novaData = proximaData(
      ultimaData,
      tarefa.frequencia,
    )

    const novaExecucao: Execucao = {
      id: crypto.randomUUID(),
      ocorrenciaId,
      data,
      origem: 'aplicativo',
    }

    const proximaOcorrencia: Ocorrencia = {
      id: crypto.randomUUID(),
      tarefaId: tarefa.id,
      item: tarefa.item,
      categoriaId: tarefa.categoriaId,
      equipamentoId: tarefa.equipamentoId,
      dataPrevistaOriginal: novaData,
      dataPrevista: novaData,
      dataCriacao: hoje,
      situacao: 'pendente',
    }

    try {
      await repositorioDexie.concluirOcorrencia(
        novaExecucao,
        proximaOcorrencia,
      )

      // Atualiza a ocorrência que acabou de ser concluída.
      setOcorrencias((atual) => [
        ...atual.map((item) =>
          item.id === ocorrenciaId
            ? {
                ...item,
                situacao: 'concluida' as const,
                dataAtualizacao: hoje,
              }
            : item,
        ),
        proximaOcorrencia,
      ])

      // Atualiza o histórico de execuções.
      setExecucoesPorOcorrencia((atual) => [
        ...atual,
        novaExecucao,
      ])
    } catch (erro) {
      console.error('Erro ao concluir ocorrência:', erro)
      alert(
        erro instanceof Error
          ? erro.message
          : 'Não foi possível registrar a execução.',
      )
    }
  }

  async function concluirTarefa(ocorrenciaId: string) {
    await registrarConclusao(ocorrenciaId, hoje)
  }

  async function concluirTarefaEm(
    ocorrenciaId: string,
    data: DataISO,
  ) {
    await registrarConclusao(ocorrenciaId, data)
  }

  function abrirGerenciamentoOcorrencia(
    tarefaId: string,
    dataPrevista: DataISO,
  ) {
    const tarefa = tarefas.find((item) => item.id === tarefaId)

    if (!tarefa) return

    setOcorrenciaEmGerenciamento({ tarefa, dataPrevista })
    setModoAdiamento(false)
    setDataAdiamento('')
  }

  function fecharGerenciamentoOcorrencia() {
    setOcorrenciaEmGerenciamento(null)
    setModoAdiamento(false)
    setDataAdiamento('')
  }

  async function pularOcorrenciaAtual() {
    if (!ocorrenciaEmGerenciamento) return

    const { tarefa, dataPrevista } = ocorrenciaEmGerenciamento

    // Localiza a ocorrência pendente que será ignorada.
    const ocorrenciaAtual = ocorrencias.find(
      (item) =>
        item.tarefaId === tarefa.id &&
        item.dataPrevista === dataPrevista &&
        item.situacao === 'pendente',
    )

    if (!ocorrenciaAtual || !ocorrenciaAtual.dataPrevista) {
      alert('Ocorrência pendente não encontrada.')
      return
    }

    if (tarefa.dataEncerramento) {
      alert('Essa tarefa já foi encerrada.')
      return
    }

    // A próxima ocorrência será calculada a partir
    // da data prevista da ocorrência ignorada.
    const proxima = proximaData(
      ocorrenciaAtual.dataPrevista,
      tarefa.frequencia,
    )

    // Atualiza a ocorrência atual.
    const ocorrenciaAtualizada: Ocorrencia = {
      ...ocorrenciaAtual,
      situacao: 'ignorada',
      dataAtualizacao: hoje,
      dataResolucao: hoje,
    }

    // Cria o próximo ciclo da recorrência.
    const proximaOcorrencia: Ocorrencia = {
      id: crypto.randomUUID(),
      tarefaId: tarefa.id,
      item: tarefa.item,
      categoriaId: tarefa.categoriaId,
      equipamentoId: tarefa.equipamentoId,
      dataPrevistaOriginal: proxima,
      dataPrevista: proxima,
      dataCriacao: hoje,
      situacao: 'pendente',
    }

    try {
      await repositorioDexie.ignorarOcorrencia(
        ocorrenciaAtualizada,
        proximaOcorrencia,
      )

      setOcorrencias((atual) => [
        ...atual.map((item) =>
          item.id === ocorrenciaAtual.id
            ? ocorrenciaAtualizada
            : item,
        ),
        proximaOcorrencia,
      ])

      fecharGerenciamentoOcorrencia()
    } catch (erro) {
      console.error('Erro ao pular ocorrência:', erro)
      alert(
        erro instanceof Error
          ? erro.message
          : 'Não foi possível pular essa ocorrência.',
      )
    }
  }

  async function adiarOcorrenciaAtual() {
    if (!ocorrenciaEmGerenciamento || !dataAdiamento) return

    const { tarefa, dataPrevista } = ocorrenciaEmGerenciamento

    const ocorrenciaAtual = ocorrencias.find(
      (item) =>
        item.tarefaId === tarefa.id &&
        item.dataPrevista === dataPrevista &&
        item.situacao === 'pendente',
    )

    if (!ocorrenciaAtual || !ocorrenciaAtual.dataPrevista) {
      alert('Ocorrência pendente não encontrada.')
      return
    }

    if (tarefa.dataEncerramento) {
      alert('Essa tarefa já foi encerrada.')
      return
    }

    if (
      dataAdiamento <= hoje ||
      dataAdiamento <= ocorrenciaAtual.dataPrevista
    ) {
      alert('Escolha uma data posterior a hoje e à data prevista atual.')
      return
    }

    const ocorrenciaAtualizada: Ocorrencia = {
      ...ocorrenciaAtual,
      dataPrevista: dataAdiamento,
      dataAtualizacao: hoje,
    }

    try {
      await repositorioDexie.adiarOcorrencia(ocorrenciaAtualizada)

      setOcorrencias((atual) =>
        atual.map((item) =>
          item.id === ocorrenciaAtual.id
            ? ocorrenciaAtualizada
            : item,
        ),
      )

      fecharGerenciamentoOcorrencia()
    } catch (erro) {
      console.error('Erro ao adiar ocorrência:', erro)
      alert(
        erro instanceof Error
          ? erro.message
          : 'Não foi possível adiar essa ocorrência.',
      )
    }
  }

  async function encerrarRecorrencia() {
    if (!ocorrenciaEmGerenciamento) return

    const { tarefa, dataPrevista } = ocorrenciaEmGerenciamento

    const ocorrenciaAtual = ocorrencias.find(
      (item) =>
        item.tarefaId === tarefa.id &&
        item.dataPrevista === dataPrevista &&
        item.situacao === 'pendente',
    )

    if (!ocorrenciaAtual) {
      alert('Ocorrência pendente não encontrada.')
      return
    }

    if (tarefa.dataEncerramento) {
      alert('Essa recorrência já foi encerrada.')
      return
    }

    const ocorrenciaCancelada: Ocorrencia = {
      ...ocorrenciaAtual,
      situacao: 'cancelada',
      dataAtualizacao: hoje,
      dataResolucao: hoje,
    }

    const tarefaAtualizada: Tarefa = {
      ...tarefa,
      dataEncerramento: hoje,
    }

    try {
      await repositorioDexie.encerrarRecorrencia(
        tarefaAtualizada,
        ocorrenciaCancelada,
      )

      setOcorrencias((atual) =>
        atual.map((item) =>
          item.id === ocorrenciaAtual.id
            ? ocorrenciaCancelada
            : item,
        ),
      )

      setTarefas((atual) =>
        atual.map((item) =>
          item.id === tarefa.id
            ? tarefaAtualizada
            : item,
        ),
      )

      fecharGerenciamentoOcorrencia()
    } catch (erro) {
      console.error('Erro ao encerrar recorrência:', erro)
      alert(
        erro instanceof Error
          ? erro.message
          : 'Não foi possível encerrar a recorrência.',
      )
    }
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

      {ocorrenciaEmGerenciamento && (
        <div className="modal">
          <div className="modal__conteudo">
            <h2>Gerenciar ocorrência</h2>

            <p>
              <strong>{ocorrenciaEmGerenciamento.tarefa.item}</strong>
            </p>

            <p>
              Data prevista:{' '}
              {formatarData(ocorrenciaEmGerenciamento.dataPrevista)}
            </p>

            <hr />

            {!modoAdiamento ? (
              <>
                <button
                  type="button"
                  onClick={pularOcorrenciaAtual}
                >
                  Pular esta ocorrência
                </button>

                <button
                  type="button"
                  onClick={() => setModoAdiamento(true)}
                >
                  Adiar ocorrência
                </button>

                <button
                  type="button"
                  onClick={encerrarRecorrencia}
                >
                  Encerrar esta tarefa e todas as seguintes
                </button>
              </>
            ) : (
              <>
                <label>
                  Nova data da ocorrência
                  <input
                    type="date"
                    value={dataAdiamento}
                    min={hoje}
                    onChange={(event) =>
                      setDataAdiamento(event.target.value)
                    }
                  />
                </label>

                <button
                  type="button"
                  onClick={adiarOcorrenciaAtual}
                >
                  Confirmar adiamento
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setModoAdiamento(false)
                    setDataAdiamento('')
                  }}
                >
                  Voltar
                </button>
              </>
            )}

            <button
              type="button"
              onClick={fecharGerenciamentoOcorrencia}
            >
              Cancelar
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
              key={item.ocorrencia.id}
              tarefa={item.tarefa}
              ocorrenciaId={item.ocorrencia.id}
              item={item.item}
              equipamentoNome={item.equipamentoNome}
              categoriaCor={item.categoriaCor}
              proximaData={formatarData(item.proximaData)}
              atrasada={item.atrasada}
              onConcluir={concluirTarefa}
              onEditar={abrirEdicaoTarefa}
              hoje={hoje}
              onConcluirEm={concluirTarefaEm}
              dataPrevista={item.proximaData}
              onGerenciar={abrirGerenciamentoOcorrencia}
            />
          ))
        )}
      </main>
    </div>
  )
}