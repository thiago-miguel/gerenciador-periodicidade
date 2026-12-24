import Dexie, { type Table } from 'dexie'
import type {
  Tarefa,
  Execucao,
  Categoria,
  Equipamento,
} from '../domain/tipos'

class BancoDados extends Dexie {
  tarefas!: Table<Tarefa, string>
  execucoes!: Table<Execucao, string>
  categorias!: Table<Categoria, string>
  equipamentos!: Table<Equipamento, string>

  constructor() {
    super('GerenciadorPeriodicidade')

    this.version(3).stores({
      tarefas: 'id',
      execucoes: 'id, tarefaId',
      categorias: 'id',
      equipamentos: 'id',
    })
  }
}

export const banco = new BancoDados()