import type { DataISO, Tarefa } from '../domain/tipos'
import { useState } from 'react'

interface CardTarefaProps {
    tarefa: Tarefa
    ocorrenciaId: string
    equipamentoNome?: string
    categoriaCor: string
    proximaData: DataISO
    atrasada: boolean
    item: string
    onConcluir: (tarefaId: string) => void
    onEditar: (tarefa: Tarefa) => void
    hoje: DataISO
    onConcluirEm: (tarefaId: string, data: DataISO) => void
    dataPrevista: DataISO
    onGerenciar: (tarefaId: string, dataPrevista: DataISO) => void
}

export default function CardTarefa({
  tarefa,
  ocorrenciaId,
  item,
  equipamentoNome,
  categoriaCor,
  proximaData,
  atrasada,
  onConcluir,
  onEditar,
  hoje,
  onConcluirEm,
  dataPrevista,
  onGerenciar,
}: CardTarefaProps) {
    const [seletorAberto, setSeletorAberto] = useState(false)
    const [dataSelecionada, setDataSelecionada] = useState<DataISO>(hoje)
    return (
        <article className="card-tarefa" onClick={() => onEditar(tarefa)}>
            <div
                className="card-tarefa__faixa"
                style={{ backgroundColor: categoriaCor }}
            />

            <div className="card-tarefa__conteudo">
                <h2>{item}</h2>

                {equipamentoNome && <p>{equipamentoNome}</p>}

                <p className={atrasada ? 'data-atrasada' : 'data-prevista'}>
                    Próxima execução: {proximaData}
                </p>

                <button
                    type="button"
                    onClick={(event) => {
                        event.stopPropagation()
                        onConcluir(ocorrenciaId)
                    }}
                >
                Feito
                </button>
                
                <button
                    type="button"
                    onClick={(event) => {
                        event.stopPropagation()
                        setDataSelecionada(hoje)
                        setSeletorAberto(true)
                }}
                >
                Feito em
                </button>

                <button
                    type="button"
                    onClick={(event) => {
                        event.stopPropagation()
                        onGerenciar(tarefa.id, dataPrevista)
                    }}
                >
                Opções
                </button>

                {seletorAberto && (
                <div
                    className="card-tarefa__registro-data"
                    onClick={(event) => event.stopPropagation()}
                >
                    <label>
                        Data em que foi feito
                        <input
                            type="date"
                            value={dataSelecionada}
                            max={hoje}
                            required
                            onChange={(event) => setDataSelecionada(event.target.value)}
                        />
                    </label>

                    <button
                        type="button"
                        disabled={!dataSelecionada}
                        onClick={() => {
                            onConcluirEm(ocorrenciaId, dataSelecionada)
                            setSeletorAberto(false)
                        }}
                    >
                    Registrar
                    </button>

                    <button
                        type="button"
                        onClick={() => setSeletorAberto(false)}
                    >
                    Cancelar
                    </button>
                </div>
                )}
            </div>
        </article>
    )
}

export {}