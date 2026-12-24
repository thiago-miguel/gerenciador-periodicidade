import type { DataISO, Frequencia } from './tipos'

/**
 * Calcula a próxima data a partir da última execução.
 * Se o dia não existe no mês de destino, usa o último dia do mês.
 */
export function proximaData(ultima: DataISO, { valor, unidade }: Frequencia): DataISO {
  const [ano, mes, dia] = ultima.split('-').map(Number)

  if (unidade === 'meses' || unidade === 'anos') {
    const mesesAdicionais = unidade === 'anos' ? valor * 12 : valor

    // Identifica o último dia do mês de destino.
    const ultimoDia = new Date(
      Date.UTC(ano, mes + mesesAdicionais, 0),
    ).getUTCDate()

    return formatar(
      new Date(
        Date.UTC(
          ano,
          mes - 1 + mesesAdicionais,
          Math.min(dia, ultimoDia),
        ),
      ),
    )
  }

  const dias = unidade === 'semanas' ? valor * 7 : valor
  return formatar(new Date(Date.UTC(ano, mes - 1, dia + dias)))
}

function formatar(data: Date): DataISO {
  return data.toISOString().slice(0, 10)
}
