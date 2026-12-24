import type {
  Execucao,
  Tarefa,
  Categoria,
  Equipamento,
  OcorrenciaIgnorada,
} from '../domain/tipos'

/**
 * As telas acessam os dados só por esta interface.
 * A primeira implementação usará IndexedDB (Dexie).
 */
export interface Repositorio {
  listarTarefas(): Promise<Tarefa[]>
  salvarTarefa(tarefa: Tarefa): Promise<void>

  listarExecucoes(tarefaId: string): Promise<Execucao[]>
  registrarExecucao(execucao: Execucao): Promise<void>

  listarCategorias(): Promise<Categoria[]>
  salvarCategoria(categoria: Categoria): Promise<void>

  listarEquipamentos(): Promise<Equipamento[]>
  salvarEquipamento(equipamento: Equipamento): Promise<void>

  salvarCadastroTarefa(dados: {
    tarefa: Tarefa
    categoria?: Categoria
    equipamento?: Equipamento
    execucao?: Execucao
  }): Promise<void>

  salvarEdicaoTarefa(dados: {
    tarefa: Tarefa
    categoria?: Categoria
    equipamento?: Equipamento
    execucaoInformada?: Execucao | null
  }): Promise<void>

  listarOcorrenciasIgnoradas(tarefaId: string): Promise<OcorrenciaIgnorada[]>

  pularOcorrencia(
    tarefa: Tarefa,
    ocorrencia: OcorrenciaIgnorada,
  ): Promise<void>
}