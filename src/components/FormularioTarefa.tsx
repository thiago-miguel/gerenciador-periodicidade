import { useState } from 'react'

import type { Categoria } from '../domain/tipos'

interface FormularioTarefaProps {
    categorias: Categoria[]
}

export default function FormularioTarefa({ categorias }: FormularioTarefaProps) {
    const [referencia, setReferencia] = useState<'hoje' | 'ultimaExecucao'>('hoje')
    const [categoriaSelecionada, setCategoriaSelecionada] = useState('')
    const [nomeCategoria, setNomeCategoria] = useState('')
    return (
        <form>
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
                <input
                    type="text"
                    name="equipamento"
                    placeholder="Ex.: Purificador de água"
                />
            </label>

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