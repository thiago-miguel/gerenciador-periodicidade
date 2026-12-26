import type {
  Execucao,
  ExecucaoLegada,
  Tarefa,
  Categoria,
  Equipamento,
  Ocorrencia,
  OcorrenciaIgnorada,
} from '../domain/tipos'

export interface CadastroTarefaComOcorrencias {
  tarefa: Tarefa
  categoria?: Categoria
  equipamento?: Equipamento
  ocorrenciaPendente: Ocorrencia
  ocorrenciaHistorica?: Ocorrencia
  execucaoInformada?: Execucao
}

/**
 * As telas acessam os dados só por esta interface.
 * A primeira implementação usará IndexedDB (Dexie).
 */
export interface Repositorio {
  listarTarefas(): Promise<Tarefa[]>
  salvarTarefa(tarefa: Tarefa): Promise<void>

  listarExecucoes(tarefaId: string): Promise<ExecucaoLegada[]>
  registrarExecucao(execucao: ExecucaoLegada): Promise<void>

  listarExecucoesPorOcorrencia(ocorrenciaId: string): Promise<Execucao[]>
  concluirOcorrencia(execucao: Execucao, proximaOcorrencia: Ocorrencia, ): Promise<void>

  listarCategorias(): Promise<Categoria[]>
  salvarCategoria(categoria: Categoria): Promise<void>

  listarEquipamentos(): Promise<Equipamento[]>
  salvarEquipamento(equipamento: Equipamento): Promise<void>

  listarOcorrencias(tarefaId: string): Promise<Ocorrencia[]>
  salvarOcorrencia(ocorrencia: Ocorrencia): Promise<void>

  salvarCadastroTarefa(dados: {
    tarefa: Tarefa
    categoria?: Categoria
    equipamento?: Equipamento
    execucao?: ExecucaoLegada
  }): Promise<void>

  salvarEdicaoTarefa(dados: {
    tarefa: Tarefa
    categoria?: Categoria
    equipamento?: Equipamento
    execucaoInformada?: ExecucaoLegada | null
  }): Promise<void>

  listarOcorrenciasIgnoradas(tarefaId: string): Promise<OcorrenciaIgnorada[]>

  pularOcorrencia(
    tarefa: Tarefa,
    ocorrencia: OcorrenciaIgnorada,
  ): Promise<void>

  salvarCadastroTarefaComOcorrencias(
    dados: CadastroTarefaComOcorrencias,
  ): Promise<void>

  ignorarOcorrencia(
    ocorrencia: Ocorrencia,
    proximaOcorrencia: Ocorrencia,
  ): Promise<void>

  adiarOcorrencia(ocorrencia: Ocorrencia): Promise<void>

  encerrarRecorrencia(
    tarefa: Tarefa,
    ocorrencia: Ocorrencia,
  ): Promise<void>
}