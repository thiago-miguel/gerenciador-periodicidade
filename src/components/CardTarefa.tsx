import type { DataISO, Tarefa } from '../domain/tipos'

interface CardTarefaProps {
  tarefa: Tarefa
  equipamentoNome?: string
  categoriaCor: string
  proximaData: DataISO
  atrasada: boolean
  onConcluir: (tarefaId: string) => void
}

export default function CardTarefa({
  tarefa,
  equipamentoNome,
  categoriaCor,
  proximaData,
  atrasada,
  onConcluir,
}: CardTarefaProps) {
  return (
    <article className="card-tarefa">
      <div
        className="card-tarefa__faixa"
        style={{ backgroundColor: categoriaCor }}
      />

      <div className="card-tarefa__conteudo">
        <h2>{tarefa.item}</h2>

        {equipamentoNome && <p>{equipamentoNome}</p>}

        <p className={atrasada ? 'data-atrasada' : 'data-prevista'}>
          Próxima execução: {proximaData}
        </p>

        <button onClick={() => onConcluir(tarefa.id)}>
          Feito
        </button>
      </div>
    </article>
  )
}

export {}