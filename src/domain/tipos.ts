/** Data sem horário nem fuso, no formato AAAA-MM-DD. */
export type DataISO = string

export interface Frequencia {
  valor: number
  unidade: 'dias' | 'semanas' | 'meses' | 'anos'
}

export interface Tarefa {
  id: string
  item: string
  equipamentoId?: string
  categoriaId: string
  frequencia: Frequencia
  dataCriacao: DataISO
  dataInicioContagem?: DataISO
  adiadaAte?: DataISO
  dataEncerramento?: DataISO
  tarefaAnteriorId?: string
}

/** Cada vez que uma tarefa é feita. O histórico nunca é apagado. */
/** Execução associada a uma ocorrência específica. */
export interface Execucao {
  id: string
  ocorrenciaId: string
  data: DataISO
  origem: 'informada' | 'aplicativo'
}

/** Modelo antigo, utilizado temporariamente durante a refatoração. */
export interface ExecucaoLegada {
  id: string
  tarefaId: string
  data: DataISO
  origem: 'informada' | 'aplicativo'
}

/** Os tipos de situação da Ocorrencia */
export type SituacaoOcorrencia =
  | 'pendente'
  | 'concluida'
  | 'ignorada'
  | 'cancelada'

/** Uma ocorrência representa um ciclo específico de uma tarefa recorrente. */
export interface Ocorrencia {
  id: string
  tarefaId: string

  // Características da tarefa no momento desta ocorrência.
  item: string
  categoriaId: string
  equipamentoId?: string

  // Datas do ciclo.
  dataPrevistaOriginal?: DataISO
  dataPrevista?: DataISO
  dataCriacao: DataISO
  dataAtualizacao?: DataISO
  dataResolucao?: DataISO

  situacao: SituacaoOcorrencia
}

/** Registro de uma ocorrência recorrente que foi pulada. */
export interface OcorrenciaIgnorada {
  id: string
  tarefaId: string
  dataPrevista: DataISO
  dataRegistro: DataISO
}

export interface Categoria {
  id: string
  nome: string
  cor: string
}

export interface Equipamento {
  id: string
  nome: string
}
