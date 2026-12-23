interface CabecalhoProps {
  onNovaTarefa: () => void
}

export default function Cabecalho({ onNovaTarefa }: CabecalhoProps) {
  return (
    <header className="cabecalho">
      <h1>Trocas</h1>
      <div className="acoes">
        <button type="button" aria-label="Filtrar por categoria">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 6h16M7 12h10M10 18h4" />
          </svg>
        </button>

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