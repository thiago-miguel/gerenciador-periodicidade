import Cabecalho from './components/Cabecalho'
import CardTarefa from './components/CardTarefa'

import { tarefas, execucoes, categorias, equipamentos } from './data/tarefas'
import { proximaData } from './domain/datas'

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

  const tarefasExibicao = tarefas.flatMap((tarefa) => {
    const historico = execucoes
      .filter((execucao) => execucao.tarefaId === tarefa.id)
      .sort((a, b) => b.data.localeCompare(a.data))

    const ultimaExecucao = historico[0]

    if (!ultimaExecucao) {
      return []
    }

    const proxima = proximaData(
      ultimaExecucao.data,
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

  return (
    <div className="app">
      <Cabecalho />

      <main className="lista-tarefas">
        {tarefasExibicao.map((item) => (
          <CardTarefa
            key={item.tarefa.id}
            tarefa={item.tarefa}
            equipamentoNome={item.equipamentoNome}
            categoriaCor={item.categoriaCor}
            proximaData={formatarData(item.proximaData)}
            atrasada={item.atrasada}
            onConcluir={(tarefaId) => console.log('Concluir:', tarefaId)}
          />
        ))}
      </main>
    </div>
  )
}