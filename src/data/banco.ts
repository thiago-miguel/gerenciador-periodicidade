import Dexie, { type Table } from 'dexie'
import type {
  Tarefa,
  Execucao,
  ExecucaoLegada,
  Categoria,
  Equipamento,
  Ocorrencia,
  OcorrenciaIgnorada,
} from '../domain/tipos'

class BancoDados extends Dexie {
  tarefas!: Table<Tarefa, string>
  execucoes!: Table<ExecucaoLegada, string>
  execucoesPorOcorrencia!: Table<Execucao, string>
  categorias!: Table<Categoria, string>
  equipamentos!: Table<Equipamento, string>
  ocorrencias!: Table<Ocorrencia, string>
  ocorrenciasIgnoradas!: Table<OcorrenciaIgnorada, string>

  constructor() {
    super('GerenciadorPeriodicidade')

    this.version(6).stores({
        tarefas: 'id',
        execucoes: 'id, tarefaId',
        categorias: 'id',
        equipamentos: 'id',
        ocorrenciasIgnoradas: 'id, tarefaId, dataPrevista',
        ocorrencias: 'id, tarefaId, situacao, dataPrevista',
        execucoesPorOcorrencia: 'id, ocorrenciaId',
    })
  }
}

export const banco = new BancoDados()