import { supabase } from '../lib/supabase'
import { collections } from './collections'
import { products } from './products'
import { purchases } from './purchases'
import { sales } from './sales'
import { stockMovements } from './stockMovements'
import { suppliers } from './suppliers'
import { generateId } from '../utils/generateId'
import type { Store } from './types'

export const store: Store = {
  collections,
  products,
  suppliers,
  sales,
  purchases,
  stockMovements,
}

const DATA_STORE = 'owenstore_data'
const PENDING_STORE = 'owenstore_data_pending'
export type StoreSyncStatus = 'synced' | 'pending' | 'offline'
let syncQueue: Promise<void> = Promise.resolve()
let storeRevision = 0

function isStore(value: unknown): value is Store {
  if (typeof value !== 'object' || value === null) return false
  const data = value as Record<string, unknown>
  return (
    Array.isArray(data.collections) &&
    Array.isArray(data.products) &&
    Array.isArray(data.suppliers) &&
    Array.isArray(data.sales) &&
    Array.isArray(data.purchases) &&
    Array.isArray(data.stockMovements)
  )
}

function replaceStore(data: Store) {
  store.collections.splice(0, store.collections.length, ...data.collections)
  store.products.splice(0, store.products.length, ...data.products)
  store.suppliers.splice(0, store.suppliers.length, ...data.suppliers)
  store.sales.splice(0, store.sales.length, ...data.sales)
  store.purchases.splice(0, store.purchases.length, ...data.purchases)
  store.stockMovements.splice(0, store.stockMovements.length, ...data.stockMovements)
}

function readLocalStore(): Store | null {
  const savedStore = localStorage.getItem(DATA_STORE)
  if (!savedStore) return null

  let data: unknown
  try {
    data = JSON.parse(savedStore)
  } catch {
    throw new Error('Saved local store data is not valid JSON.')
  }
  if (!isStore(data)) throw new Error('Saved local store data has an invalid format.')
  return data
}

async function readBackendStore(storeId: string): Promise<Store | null> {
  const { data, error } = await supabase
    .from('a_owenstore')
    .select('data')
    .eq('id', storeId)
    .maybeSingle()

  if (error) throw new Error(`Unable to fetch store data: ${error.message}`)
  if (!data?.data) return null
  if (!isStore(data.data)) throw new Error('Supabase store data has an invalid format.')
  return data.data
}

export function storeToLocalStorage(data: Store = store) {
  localStorage.setItem(DATA_STORE, JSON.stringify(data))
}

function markStorePending(data: Store) {
  storeRevision += 1
  localStorage.setItem(PENDING_STORE, generateId('sync'))
  storeToLocalStorage(data)
}

export async function storeToBackend(storeId: string, data: Store = store) {
  const { data: updatedRow, error } = await supabase
    .from('a_owenstore')
    .update({
      data,
    })
    .eq('id', storeId)
    .select('id')
    .maybeSingle()

  if (error) throw new Error(`Unable to save store data: ${error.message}`)
  if (!updatedRow) throw new Error('No Supabase store row matched the current session.')
}

async function uploadPendingStore(storeId: string): Promise<StoreSyncStatus> {
  while (true) {
    const revision = localStorage.getItem(PENDING_STORE)
    if (!revision) return 'synced'
    if (!navigator.onLine) return 'pending'

    const localStore = readLocalStore()
    if (!localStore) throw new Error('There is no local store data to sync.')
    await storeToBackend(storeId, localStore)

    const latestRevision = localStorage.getItem(PENDING_STORE)
    if (latestRevision !== revision) continue

    const refetchedLocalStore = readLocalStore()
    const backendStore = await readBackendStore(storeId)
    if (localStorage.getItem(PENDING_STORE) !== revision) continue
    if (!backendStore) throw new Error('Supabase returned no store data after saving.')

    if (refetchedLocalStore) replaceStore(refetchedLocalStore)
    replaceStore(backendStore)
    storeToLocalStorage()
    localStorage.removeItem(PENDING_STORE)
    return 'synced'
  }
}

function syncPendingStore(storeId: string): Promise<StoreSyncStatus> {
  const sync = syncQueue.then(() => uploadPendingStore(storeId))
  syncQueue = sync.then(
    () => undefined,
    () => undefined,
  )
  return sync
}

export function loadStoreFromLocalStorage() {
  const data = readLocalStore()
  if (data) replaceStore(data)
}

export function hasPendingStoreSync() {
  return Boolean(localStorage.getItem(PENDING_STORE))
}

export async function refetchStore(
  storeId: string,
  updateBackend = false,
): Promise<StoreSyncStatus> {
  await syncQueue
  const localStore = readLocalStore()
  if (localStore) replaceStore(localStore)
  if (localStorage.getItem(PENDING_STORE)) return syncPendingStore(storeId)
  if (!navigator.onLine) return 'offline'

  const revisionBeforeFetch = storeRevision
  const backendStore = await readBackendStore(storeId)
  if (
    storeRevision !== revisionBeforeFetch ||
    localStorage.getItem(PENDING_STORE)
  ) {
    return syncPendingStore(storeId)
  }
  if (backendStore) replaceStore(backendStore)

  storeToLocalStorage()
  if (updateBackend || !backendStore) {
    markStorePending(structuredClone(store))
    return syncPendingStore(storeId)
  }
  return 'synced'
}

export function persistStore(storeId?: string): Promise<StoreSyncStatus> {
  const snapshot = structuredClone(store)
  markStorePending(snapshot)
  if (!storeId || !navigator.onLine) return Promise.resolve('pending')
  return syncPendingStore(storeId)
}
