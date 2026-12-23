import { banco } from './banco'
import { tarefas, execucoes } from './tarefas'

export async function inicializarBanco(): Promise<void> {
  const quantidade = await banco.tarefas.count()

  if (quantidade === 0) {
    await banco.transaction(
      'rw',
      banco.tarefas,
      banco.execucoes,
      async () => {
        await banco.tarefas.bulkPut(tarefas)
        await banco.execucoes.bulkPut(execucoes)
      },
    )
  }
}