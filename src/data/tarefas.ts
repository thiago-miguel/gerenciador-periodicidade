import type { Tarefa, ExecucaoLegada, Categoria, Equipamento } from '../domain/tipos'

export const categorias: Categoria[] = [
  {
    id: 'trocas',
    nome: 'Trocas',
    cor: '#3b82f6',
  },
  {
    id: 'limpezas',
    nome: 'Limpezas',
    cor: '#16a34a',
  },
]

export const equipamentos: Equipamento[] = [
  {
    id: 'purificador',
    nome: 'Purificador de água',
  },
  {
    id: 'ar-condicionado',
    nome: 'Ar-condicionado',
  },
  {
    id: 'robo-aspirador',
    nome: 'Robô aspirador',
  },
]

export const tarefas: Tarefa[] = [
  {
    id: 'tarefa-1',
    item: 'Trocar filtro',
    equipamentoId: 'purificador',
    categoriaId: 'trocas',
    frequencia: { valor: 6, unidade: 'meses' },
    dataCriacao: '2026-01-10',
  },
  {
    id: 'tarefa-2',
    item: 'Limpar filtros',
    equipamentoId: 'ar-condicionado',
    categoriaId: 'limpezas',
    frequencia: { valor: 1, unidade: 'meses' },
    dataCriacao: '2026-11-10',
  },
  {
    id: 'tarefa-3',
    item: 'Trocar filtro HEPA',
    equipamentoId: 'robo-aspirador',
    categoriaId: 'trocas',
    frequencia: { valor: 3, unidade: 'meses' },
    dataCriacao: '2026-07-01',
  },
]

export const execucoes: ExecucaoLegada[] = [
  {
    id: 'execucao-1',
    tarefaId: 'tarefa-1',
    data: '2026-05-20',
    origem: 'informada',
  },
  {
    id: 'execucao-2',
    tarefaId: 'tarefa-2',
    data: '2026-12-10',
    origem: 'informada',
  },
  {
    id: 'execucao-3',
    tarefaId: 'tarefa-3',
    data: '2026-10-01',
    origem: 'informada',
  },
]