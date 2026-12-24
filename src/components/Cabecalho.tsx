import { useState } from 'react'
import type { Categoria } from '../domain/tipos'

interface CabecalhoProps {
  onNovaTarefa: () => void
  categorias: Categoria[]
  categoriaFiltro: string | null
  onFiltrarCategoria: (categoriaId: string | null) => void
}

export default function Cabecalho({
  onNovaTarefa,
  categorias,
  categoriaFiltro,
  onFiltrarCategoria,
}: CabecalhoProps) {
  const [filtroAberto, setFiltroAberto] = useState(false)

  function selecionarCategoria(id: string | null) {
    onFiltrarCategoria(id)
    setFiltroAberto(false)
  }

  return (
    <header className="cabecalho">
      <h1>Tarefas</h1>

      <div className="acoes">
        <div className="filtro-container">
          <button
            type="button"
            aria-label="Filtrar por categoria"
            aria-expanded={filtroAberto}
            onClick={() => setFiltroAberto(!filtroAberto)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 6h16M7 12h10M10 18h4" />
            </svg>
          </button>

          {filtroAberto && (
            <div className="filtro-menu" role="menu">
              <button
                type="button"
                role="menuitem"
                className={categoriaFiltro === null ? 'selecionada' : ''}
                onClick={() => selecionarCategoria(null)}
              >
                Todas
              </button>

              {categorias.map((categoria) => (
                <button
                  key={categoria.id}
                  type="button"
                  role="menuitem"
                  className={
                    categoriaFiltro === categoria.id ? 'selecionada' : ''
                  }
                  onClick={() => selecionarCategoria(categoria.id)}
                >
                  {categoria.nome}
                </button>
              ))}
            </div>
          )}
        </div>

        <button
          type="button"
          aria-label="Nova tarefa"
          onClick={onNovaTarefa}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 5v14M5 12h14" />
          </svg>
        </button>
      </div>
    </header>
  )
}