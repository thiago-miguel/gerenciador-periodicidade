import { useEffect, useState } from 'react'

import Cabecalho from './components/Cabecalho'
import CardTarefa from './components/CardTarefa'
import FormularioTarefa from './components/FormularioTarefa'

import type { Tarefa, Execucao, Categoria, Equipamento } from './domain/tipos'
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

    const ultimaData = historico[0]?.data ?? tarefa.dataCriacao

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

  async function concluirTarefa(tarefaId: string) {
    const novaExecucao: Execucao = {
      id: crypto.randomUUID(),
      tarefaId,
      data: hoje,
    }

    try {
      await repositorioDexie.registrarExecucao(novaExecucao)

      setHistoricoExecucoes((atual) => [
        ...atual,
        novaExecucao,
      ])
    } catch (erro) {
      console.error('Erro ao registrar execução:', erro)
    }
  }

  return (
    <div className="app">
      <Cabecalho onNovaTarefa={() => setModalAberto(true)} />

      {modalAberto && (
        <div className="modal">
          <div className="modal__conteudo">
            <FormularioTarefa categorias={categorias} />
            <button
              type="button"
              onClick={() => setModalAberto(false)}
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
          tarefasExibicao.map((item) => (
            <CardTarefa
              key={item.tarefa.id}
              tarefa={item.tarefa}
              equipamentoNome={item.equipamentoNome}
              categoriaCor={item.categoriaCor}
              proximaData={formatarData(item.proximaData)}
              atrasada={item.atrasada}
              onConcluir={concluirTarefa}
            />
          ))
        )}
      </main>
    </div>
  )
}