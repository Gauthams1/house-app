export function focusRail(id: string): void {
  requestAnimationFrame(() => document.getElementById('house-rail-' + id)?.focus());
}
export function focusCanvas(): void {
  requestAnimationFrame(() => document.getElementById('house-drawing')?.focus());
}
