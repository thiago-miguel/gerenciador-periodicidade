import type { Execucao, Tarefa } from '../domain/tipos'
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
    await banco.execucoes.add(execucao)
  },
}