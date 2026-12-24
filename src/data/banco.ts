import Dexie, { type Table } from 'dexie'
import type {
  Tarefa,
  Execucao,
  Categoria,
  Equipamento,
  OcorrenciaIgnorada,
} from '../domain/tipos'

class BancoDados extends Dexie {
  tarefas!: Table<Tarefa, string>
  execucoes!: Table<Execucao, string>
  categorias!: Table<Categoria, string>
  equipamentos!: Table<Equipamento, string>
  ocorrenciasIgnoradas!: Table<OcorrenciaIgnorada, string>

  constructor() {
    super('GerenciadorPeriodicidade')

    this.version(4).stores({
        tarefas: 'id',
        execucoes: 'id, tarefaId',
        categorias: 'id',
        equipamentos: 'id',
        ocorrenciasIgnoradas: 'id, tarefaId, dataPrevista',
    })
  }
}

export const banco = new BancoDados()