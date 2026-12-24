import { banco } from './banco'
import { tarefas, execucoes, categorias, equipamentos } from './tarefas'

export async function inicializarBanco(): Promise<void> {
  await banco.transaction(
    'rw',
    banco.tarefas,
    banco.execucoes,
    banco.categorias,
    banco.equipamentos,
    async () => {
      const quantidadeTarefas = await banco.tarefas.count()
      const quantidadeCategorias = await banco.categorias.count()
      const quantidadeEquipamentos = await banco.equipamentos.count()

      if (quantidadeTarefas === 0) {
        await banco.tarefas.bulkPut(tarefas)
        await banco.execucoes.bulkPut(execucoes)
      }

      if (quantidadeCategorias === 0) {
        await banco.categorias.bulkPut(categorias)
      }

      if (quantidadeEquipamentos === 0) {
        await banco.equipamentos.bulkPut(equipamentos)
      }
    },
  )
}