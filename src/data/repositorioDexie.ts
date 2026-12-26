import type {
  Execucao,
  ExecucaoLegada,
  Tarefa,
  Categoria,
  Equipamento,
  Ocorrencia,
  OcorrenciaIgnorada,
} from '../domain/tipos'
import type { Repositorio, CadastroTarefaComOcorrencias } from './repositorio'
import { banco } from './banco'

export const repositorioDexie: Repositorio = {
    async listarTarefas(): Promise<Tarefa[]> {
        return banco.tarefas.toArray()
    },

    async salvarTarefa(tarefa: Tarefa): Promise<void> {
        await banco.tarefas.put(tarefa)
    },

    async listarExecucoes(tarefaId: string): Promise<ExecucaoLegada[]> {
        return banco.execucoes
        .where('tarefaId')
        .equals(tarefaId)
        .toArray()
    },

    async registrarExecucao(execucao: ExecucaoLegada): Promise<void> {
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

    async adiarOcorrencia(ocorrencia: Ocorrencia): Promise<void> {
        await banco.transaction(
            'rw',
            banco.ocorrencias,
            async () => {
                const atual = await banco.ocorrencias.get(ocorrencia.id)

                if (!atual) {
                    throw new Error('Ocorrência não encontrada.')
                }

                if (atual.situacao !== 'pendente') {
                    throw new Error('Essa ocorrência não está pendente.')
                }

                if (
                    ocorrencia.situacao !== 'pendente' ||
                    ocorrencia.tarefaId !== atual.tarefaId ||
                    ocorrencia.dataPrevistaOriginal !== atual.dataPrevistaOriginal ||
                    !ocorrencia.dataPrevista
                ) {
                    throw new Error('Dados do adiamento inválidos.')
                }

                await banco.ocorrencias.update(ocorrencia.id, {
                    dataPrevista: ocorrencia.dataPrevista,
                    dataAtualizacao: ocorrencia.dataAtualizacao,
                })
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
        execucao?: ExecucaoLegada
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
        execucaoInformada?: ExecucaoLegada | null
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

    async listarOcorrencias(tarefaId: string): Promise<Ocorrencia[]> {
        return banco.ocorrencias
            .where('tarefaId')
            .equals(tarefaId)
            .toArray()
    },

    async salvarOcorrencia(ocorrencia: Ocorrencia): Promise<void> {
        await banco.ocorrencias.put(ocorrencia)
    },

    async listarExecucoesPorOcorrencia(
        ocorrenciaId: string,
    ): Promise<Execucao[]> {
        return banco.execucoesPorOcorrencia
            .where('ocorrenciaId')
            .equals(ocorrenciaId)
            .toArray()
    },

    async concluirOcorrencia(
        execucao: Execucao,
        proximaOcorrencia: Ocorrencia,
    ): Promise<void> {
        await banco.transaction(
            'rw',
            banco.execucoesPorOcorrencia,
            banco.ocorrencias,
            async () => {
                const ocorrenciaAtual = await banco.ocorrencias.get(
                    execucao.ocorrenciaId,
                )

                if (!ocorrenciaAtual) {
                    throw new Error('Ocorrência não encontrada.')
                }

                if (ocorrenciaAtual.situacao !== 'pendente') {
                    throw new Error('Essa ocorrência não está pendente.')
                }

                if (
                    proximaOcorrencia.tarefaId !== ocorrenciaAtual.tarefaId ||
                    proximaOcorrencia.situacao !== 'pendente' ||
                    proximaOcorrencia.id === ocorrenciaAtual.id
                ) {
                    throw new Error('Próxima ocorrência inválida.')
                }

                // Garante que exista somente uma ocorrência pendente
                // para essa sequência.
                const ocorrenciasPendentes = await banco.ocorrencias
                    .where('tarefaId')
                    .equals(ocorrenciaAtual.tarefaId)
                    .filter((item) => item.situacao === 'pendente')
                    .toArray()

                if (
                    ocorrenciasPendentes.length !== 1 ||
                    ocorrenciasPendentes[0].id !== ocorrenciaAtual.id
                ) {
                    throw new Error('A sequência possui ocorrências pendentes inválidas.')
                }

                // Impede duas execuções da mesma tarefa na mesma data.
                const idsOcorrencias = await banco.ocorrencias
                    .where('tarefaId')
                    .equals(ocorrenciaAtual.tarefaId)
                    .primaryKeys()

                const execucoesAnteriores = await banco.execucoesPorOcorrencia
                    .where('ocorrenciaId')
                    .anyOf(idsOcorrencias)
                    .toArray()

                if (execucoesAnteriores.some((item) => item.data === execucao.data)) {
                    throw new Error(
                        'Já existe uma execução registrada nessa data para essa tarefa.',
                    )
                }

                // Registra a execução.
                await banco.execucoesPorOcorrencia.add(execucao)

                // Conclui a ocorrência atual.
                await banco.ocorrencias.update(ocorrenciaAtual.id, {
                    situacao: 'concluida',
                })

                // Cria o próximo ciclo.
                await banco.ocorrencias.add(proximaOcorrencia)
            },
        )
    },

    async salvarCadastroTarefaComOcorrencias(
        dados: CadastroTarefaComOcorrencias,
    ): Promise<void> {
        await banco.transaction(
            'rw',
            banco.tarefas,
            banco.categorias,
            banco.equipamentos,
            banco.ocorrencias,
            banco.execucoesPorOcorrencia,
            async () => {
                if (dados.ocorrenciaPendente.tarefaId !== dados.tarefa.id || dados.ocorrenciaPendente.situacao !== 'pendente') {
                    throw new Error('Ocorrência pendente inválida.')
                }

                if (dados.categoria) {
                    await banco.categorias.put(dados.categoria)
                }

                if (dados.equipamento) {
                    await banco.equipamentos.put(dados.equipamento)
                }

                await banco.tarefas.add(dados.tarefa)

                await banco.ocorrencias.add(dados.ocorrenciaPendente)

                if (dados.ocorrenciaHistorica) {
                    if (
                    dados.ocorrenciaHistorica.tarefaId !== dados.tarefa.id ||
                    dados.ocorrenciaHistorica.situacao !== 'concluida'
                    ) {
                    throw new Error('Ocorrência histórica inválida.')
                    }

                    if (
                        !dados.execucaoInformada ||
                        dados.execucaoInformada.ocorrenciaId !==
                        dados.ocorrenciaHistorica.id
                    ) {
                        throw new Error('Execução informada inválida.')
                    }

                    await banco.ocorrencias.add(dados.ocorrenciaHistorica)
                    await banco.execucoesPorOcorrencia.add(
                        dados.execucaoInformada,
                    )
                } else if (dados.execucaoInformada) {
                    throw new Error(
                        'Não é possível registrar execução sem ocorrência histórica.',
                    )
                }
            },
        )
    },

    async ignorarOcorrencia(
        ocorrencia: Ocorrencia,
        proximaOcorrencia: Ocorrencia,
    ): Promise<void> {
        await banco.transaction(
            'rw',
            banco.ocorrencias,
            async () => {
                const atual = await banco.ocorrencias.get(ocorrencia.id)

                if (!atual) {
                    throw new Error('Ocorrência não encontrada.')
                }

                if (atual.situacao !== 'pendente') {
                    throw new Error('Essa ocorrência não está pendente.')
                }

                if (
                    ocorrencia.situacao !== 'ignorada' ||
                    ocorrencia.tarefaId !== atual.tarefaId ||
                    proximaOcorrencia.tarefaId !== atual.tarefaId ||
                    proximaOcorrencia.situacao !== 'pendente' ||
                    proximaOcorrencia.id === atual.id ||
                    !proximaOcorrencia.dataPrevista ||
                    !proximaOcorrencia.dataPrevistaOriginal
                ) {
                    throw new Error('Dados das ocorrências inválidos.')
                }

                const pendentes = await banco.ocorrencias
                    .where('tarefaId')
                    .equals(atual.tarefaId)
                    .filter((item) => item.situacao === 'pendente')
                    .toArray()

                if (
                    pendentes.length !== 1 ||
                    pendentes[0].id !== atual.id
                ) {
                    throw new Error(
                    'A sequência possui ocorrências pendentes inválidas.',
                    )
                }

                await banco.ocorrencias.put(ocorrencia)
                await banco.ocorrencias.add(proximaOcorrencia)
            },
        )
    },

    async encerrarRecorrencia(
        tarefa: Tarefa,
        ocorrencia: Ocorrencia,
    ): Promise<void> {
        await banco.transaction(
            'rw',
            banco.tarefas,
            banco.ocorrencias,
            async () => {
                const tarefaAtual = await banco.tarefas.get(tarefa.id)
                const ocorrenciaAtual = await banco.ocorrencias.get(ocorrencia.id)

                if (!tarefaAtual || !ocorrenciaAtual) {
                    throw new Error('Tarefa ou ocorrência não encontrada.')
                }

                if (tarefaAtual.dataEncerramento) {
                    throw new Error('Essa recorrência já foi encerrada.')
                }

                if (
                    ocorrenciaAtual.tarefaId !== tarefaAtual.id ||
                    ocorrencia.situacao !== 'cancelada' ||
                    ocorrenciaAtual.situacao !== 'pendente' ||
                    tarefa.dataEncerramento === undefined
                ) {
                    throw new Error('Dados de encerramento inválidos.')
                }

                const pendentes = await banco.ocorrencias
                    .where('tarefaId')
                    .equals(tarefaAtual.id)
                    .filter((item) => item.situacao === 'pendente')
                    .toArray()

                if (
                    pendentes.length !== 1 ||
                    pendentes[0].id !== ocorrenciaAtual.id
                ) {
                    throw new Error('A sequência possui ocorrências pendentes inválidas.')
                }

                await banco.ocorrencias.update(ocorrenciaAtual.id, {
                    situacao: 'cancelada',
                    dataAtualizacao: ocorrencia.dataAtualizacao,
                    dataResolucao: ocorrencia.dataResolucao,
                })

                await banco.tarefas.update(tarefaAtual.id, {
                    dataEncerramento: tarefa.dataEncerramento,
                })
            },
        )
    },
}