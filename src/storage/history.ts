import type { PageResult } from '../../shared/types'
import type { SiteFacts } from '../engine/rules'

export interface AuditRecord {
  id: string; date: string; url: string; partial: boolean; score: number | null
  counts: number[] // Critical, High, Medium, Low
  results: PageResult[]; facts: SiteFacts
}

function run<T>(mode: IDBTransactionMode, action: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open('checkshard', 1)
    open.onupgradeneeded = () => open.result.createObjectStore('audits', { keyPath: 'id' })
    open.onerror = () => reject(open.error)
    open.onsuccess = () => {
      const db = open.result
      const tx = db.transaction('audits', mode)
      const request = action(tx.objectStore('audits'))
      tx.oncomplete = () => { db.close(); resolve(request.result) }
      tx.onabort = () => { db.close(); reject(tx.error) }
    }
  })
}

export const saveAudit = (audit: AuditRecord) => run('readwrite', (s) => s.put(audit))
export const removeAudit = (id: string) => run('readwrite', (s) => s.delete(id))
export const clearAudits = () => run('readwrite', (s) => s.clear())
export const listAudits = async () => (await run<AuditRecord[]>('readonly', (s) => s.getAll())).sort((a, b) => b.date.localeCompare(a.date))
