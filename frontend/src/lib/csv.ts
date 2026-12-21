export type CsvCell = string | number

// A leading =, +, -, @ makes spreadsheet apps run the cell as a formula.
const FORMULA_PREFIX = /^[=+\-@\t\r]/

function escapeCell(cell: CsvCell): string {
  if (typeof cell === 'number') return String(cell)
  const safe = FORMULA_PREFIX.test(cell) ? `'${cell}` : cell
  return /[",\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe
}

export function toCsv(rows: readonly (readonly CsvCell[])[]): string {
  return rows.map((row) => row.map(escapeCell).join(',')).join('\r\n')
}

/** Saves text as a file through the browser's download prompt. */
export function downloadTextFile(filename: string, content: string, mimeType = 'text/csv'): void {
  const url = URL.createObjectURL(new Blob([content], { type: `${mimeType};charset=utf-8` }))
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}
