import { useState, type SubmitEvent } from 'react'
import type {
    Categoria,
    Equipamento,
    Frequencia,
    DataISO,
} from '../domain/tipos'

export interface DadosFormularioTarefa {
    item: string
    categoriaId: string
    novaCategoria?: string
    equipamentoId?: string
    novoEquipamento?: string
    frequencia: Frequencia
    dataUltimaExecucao?: DataISO
}

interface FormularioTarefaProps {
    categorias: Categoria[]
    equipamentos: Equipamento[]
    onSalvar: (dados: DadosFormularioTarefa) => void
}

export default function FormularioTarefa({
    categorias,
    equipamentos,
    onSalvar,
}: FormularioTarefaProps) {
    const [referencia, setReferencia] = useState<'hoje' | 'ultimaExecucao'>('hoje')
    const [categoriaSelecionada, setCategoriaSelecionada] = useState('')
    const [nomeCategoria, setNomeCategoria] = useState('')
    const [equipamentoSelecionado, setEquipamentoSelecionado] = useState('')
    const [nomeEquipamento, setNomeEquipamento] = useState('')

    function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault()

        const formulario = new FormData(event.currentTarget)

        const item = String(formulario.get('item') ?? '').trim()
        const valorFrequencia = Number(formulario.get('frequencia'))
        const unidade = formulario.get('unidade') as Frequencia['unidade']

        const novaCategoria =
            categoriaSelecionada === 'outros'
                ? nomeCategoria.trim()
                : undefined

        const novoEquipamento =
            equipamentoSelecionado === '__novo__'
                ? nomeEquipamento.trim()
                : undefined

        if (!item || !novaCategoria && categoriaSelecionada === 'outros' ||
            !novoEquipamento && equipamentoSelecionado === '__novo__') {
            alert('Preencha os campos obrigatórios.')
            return
        }

        if (!Number.isInteger(valorFrequencia) || valorFrequencia < 1) {
            alert('Informe uma frequência válida.')
            return
        }

        const dataUltimaExecucao =
            referencia === 'ultimaExecucao'
                ? formulario.get('dataUltimaExecucao') as DataISO
                : undefined

        onSalvar({
            item,
            categoriaId: categoriaSelecionada,
            novaCategoria,
            equipamentoId:
                equipamentoSelecionado && equipamentoSelecionado !== '__novo__'
                    ? equipamentoSelecionado
                    : undefined,
            novoEquipamento,
            frequencia: {
                valor: valorFrequencia,
                unidade,
            },
            dataUltimaExecucao,
        })
    }

    return (
        <form onSubmit={handleSubmit}>
            <h2>Nova tarefa</h2>

            <label>
                Nome da tarefa
                <input
                    type="text"
                    name="item"
                    placeholder="Ex.: Trocar filtro"
                    required
                />
            </label>

            <label>
                Equipamento
                <select
                    name="equipamentoId"
                    value={equipamentoSelecionado}
                    onChange={(event) => setEquipamentoSelecionado(event.target.value)}
                >
                    <option value="">Nenhum equipamento</option>

                    {equipamentos.map((equipamento) => (
                        <option key={equipamento.id} value={equipamento.id}>
                            {equipamento.nome}
                        </option>
                    ))}

                    <option value="__novo__">Novo equipamento</option>
                </select>
            </label>

            {equipamentoSelecionado === '__novo__' && (
                <label>
                    Nome do equipamento
                    <input
                        type="text"
                        name="novoEquipamento"
                        value={nomeEquipamento}
                        onChange={(event) => setNomeEquipamento(event.target.value)}
                        placeholder="Ex.: PlayStation 5"
                        required
                    />
                </label>
            )}

            <label>
                Categoria
                <select
                    name="categoriaId"
                    value={categoriaSelecionada}
                    onChange={(event) => setCategoriaSelecionada(event.target.value)}
                    required
                >
                    <option value="" disabled>Selecione uma categoria</option>

                    {categorias.map((categoria) => (
                        <option key={categoria.id} value={categoria.id}>
                            {categoria.nome}
                        </option>
                    ))}

                    <option value="outros">Outros</option>
                </select>
            </label>

            {categoriaSelecionada === 'outros' && (
                <label>
                    Nome da categoria
                    <input
                        type="text"
                        name="novaCategoria"
                        value={nomeCategoria}
                        onChange={(event) => setNomeCategoria(event.target.value)}
                        placeholder="Ex.: Manutenção preventiva"
                        required
                    />
                </label>
            )}

            <label>
                Frequência
                <input
                    type="number"
                    name="frequencia"
                    min="1"
                    placeholder="Ex.: 6"
                    required
                />
            </label>

            <label>
                Unidade
                <select name="unidade" defaultValue="meses">
                <option value="dias">Dias</option>
                <option value="semanas">Semanas</option>
                <option value="meses">Meses</option>
                <option value="anos">Anos</option>
                </select>
            </label>

            <fieldset>
                <legend>Quando começar a contagem?</legend>

                <label>
                    <input
                        type="radio"
                        name="referencia"
                        value="hoje"
                        checked={referencia === 'hoje'}
                        onChange={() => setReferencia('hoje')}
                    />
                    A partir de hoje
                </label>

                <label>
                    <input
                        type="radio"
                        name="referencia"
                        value="ultimaExecucao"
                        checked={referencia === 'ultimaExecucao'}
                        onChange={() => setReferencia('ultimaExecucao')}
                    />
                    Informar a última execução
                </label>
            </fieldset>

            {referencia === 'ultimaExecucao' && (
                <label>
                    Data da última execução
                    <input
                        type="date"
                        name="dataUltimaExecucao"
                        required
                    />
                </label>
            )}

            <button type="submit">Salvar tarefa</button>
        </form>
    )
}