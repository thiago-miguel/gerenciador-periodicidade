import Dexie, { type Table } from 'dexie'
import type { Tarefa, Execucao } from '../domain/tipos'

class BancoDados extends Dexie {
  tarefas!: Table<Tarefa, string>
  execucoes!: Table<Execucao, string>

  constructor() {
    super('GerenciadorPeriodicidade')

    this.version(1).stores({
      tarefas: 'id',
      execucoes: 'id, tarefaId',
    })
  }
}

export const banco = new BancoDados()