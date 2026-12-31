export function getLimit(): number {
  try { const n = Number(localStorage.getItem('pageLimit')); return [10, 20, 30, 50].includes(n) ? n : 20 } catch { return 20 }
}
export function setLimit(n: number) {
  try { localStorage.setItem('pageLimit', String(n)) } catch { /* storage blocked */ }
}
