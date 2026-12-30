/** A height as drawings write it: +3.45 m, 0.00 m, −3.30 m. */
export function elevationText(metres: number): string {
  const sign = metres > 0 ? '+' : metres < 0 ? '−' : '';
  return `${sign}${Math.abs(metres).toFixed(2)} m`;
}
