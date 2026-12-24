import type { Execucao, Tarefa, Categoria, Equipamento, OcorrenciaIgnorada } from '../domain/tipos'
import type { Repositorio } from './repositorio'
import { banco } from './banco'

export const repositorioDexie: Repositorio = {
    async listarTarefas(): Promise<Tarefa[]> {
        return banco.tarefas.toArray()
    },

    async salvarTarefa(tarefa: Tarefa): Promise<void> {
        await banco.tarefas.put(tarefa)
    },

    async listarExecucoes(tarefaId: string): Promise<Execucao[]> {
        return banco.execucoes
        .where('tarefaId')
        .equals(tarefaId)
        .toArray()
    },

    async registrarExecucao(execucao: Execucao): Promise<void> {
        await banco.transaction(
            'rw',
            banco.execucoes,
            banco.tarefas,
            async () => {
                await banco.execucoes.add(execucao)

                const tarefa = await banco.tarefas.get(execucao.tarefaId)

                if (tarefa?.adiadaAte) {
                    await banco.tarefas.update(tarefa.id, {
                        adiadaAte: undefined,
                    })
                }
            },
        )
    },

    async listarOcorrenciasIgnoradas(
        tarefaId: string,
    ): Promise<OcorrenciaIgnorada[]> {
        return banco.ocorrenciasIgnoradas
            .where('tarefaId')
            .equals(tarefaId)
            .toArray()
    },

    async pularOcorrencia(
        tarefa: Tarefa,
        ocorrencia: OcorrenciaIgnorada,
    ): Promise<void> {
        await banco.transaction(
            'rw',
            banco.tarefas,
            banco.ocorrenciasIgnoradas,
            async () => {
                await banco.tarefas.put(tarefa)
                await banco.ocorrenciasIgnoradas.add(ocorrencia)
            },
        )
    },

    async listarCategorias(): Promise<Categoria[]> {
        return banco.categorias.toArray()
    },

    async salvarCategoria(categoria: Categoria): Promise<void> {
        await banco.categorias.put(categoria)
    },

    async listarEquipamentos(): Promise<Equipamento[]> {
        return banco.equipamentos.toArray()
    },

    async salvarEquipamento(equipamento: Equipamento): Promise<void> {
        await banco.equipamentos.put(equipamento)
    },

    async salvarCadastroTarefa(dados: {
        tarefa: Tarefa
        categoria?: Categoria
        equipamento?: Equipamento
        execucao?: Execucao
    }): Promise<void> {
        await banco.transaction(
            'rw',
            banco.tarefas,
            banco.execucoes,
            banco.categorias,
            banco.equipamentos,
            async () => {
            if (dados.categoria) {
                await banco.categorias.add(dados.categoria)
            }

            if (dados.equipamento) {
                await banco.equipamentos.add(dados.equipamento)
            }

            await banco.tarefas.add(dados.tarefa)

            if (dados.execucao) {
                await banco.execucoes.add(dados.execucao)
            }
            },
        )
    },

    async salvarEdicaoTarefa(dados: {
        tarefa: Tarefa
        categoria?: Categoria
        equipamento?: Equipamento
        execucaoInformada?: Execucao | null
    }): Promise<void> {
        await banco.transaction(
            'rw',
            banco.tarefas,
            banco.execucoes,
            banco.categorias,
            banco.equipamentos,
            async () => {
                if (dados.categoria) {
                    await banco.categorias.put(dados.categoria)
                }

                if (dados.equipamento) {
                    await banco.equipamentos.put(dados.equipamento)
                }

                await banco.tarefas.put(dados.tarefa)

                if (dados.execucaoInformada !== undefined) {
                    await banco.execucoes
                    .where('tarefaId')
                    .equals(dados.tarefa.id)
                    .filter((execucao) => execucao.origem === 'informada')
                    .delete()

                    if (dados.execucaoInformada) {
                        await banco.execucoes.add(dados.execucaoInformada)
                    }
                }
            },
        )
    },
}