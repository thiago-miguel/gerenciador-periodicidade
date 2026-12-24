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
}

/** Cada vez que uma tarefa é feita. O histórico nunca é apagado. */
export interface Execucao {
  id: string
  tarefaId: string
  data: DataISO
  origem: 'informada' | 'aplicativo'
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
