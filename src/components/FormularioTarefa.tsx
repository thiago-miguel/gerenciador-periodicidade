import { useState } from 'react'

import { categorias } from '../data/tarefas'

export default function FormularioTarefa() {
    const [referencia, setReferencia] = useState<'hoje' | 'ultimaExecucao'>('hoje')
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
                <select name="categoriaId" required defaultValue="">
                    <option value="" disabled>Selecione uma categoria</option>

                    {categorias.map((categoria) => (
                    <option key={categoria.id} value={categoria.id}>
                        {categoria.nome}
                    </option>
                    ))}
                </select>
            </label>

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