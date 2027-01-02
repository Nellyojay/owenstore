import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Session } from '@supabase/supabase-js'
import type { Store } from '../../data/types'
import { supabase } from '../../lib/supabase'
import { useAuthentication } from './authentication-provider'

const STORE_DATA_CACHE_KEY = 'owenstore_store_data'

const EMPTY_STORE: Store = {
  collections: [],
  products: [],
  suppliers: [],
  sales: [],
  purchases: [],
  stockMovements: [],
}

type CachedStoreData = {
  id: string
  data: Store
}

function readCachedStore(): CachedStoreData | null {
  const cached = localStorage.getItem(STORE_DATA_CACHE_KEY)
  if (!cached) return null

  const parsed: unknown = JSON.parse(cached)
  if (
    typeof parsed !== 'object' ||
    parsed === null ||
    !('id' in parsed) ||
    typeof parsed.id !== 'string' ||
    !('data' in parsed) ||
    typeof parsed.data !== 'object'
  ) {
    throw new Error('Cached store data is invalid.')
  }

  return parsed as CachedStoreData
}

function cacheStore(store: CachedStoreData) {
  localStorage.setItem(STORE_DATA_CACHE_KEY, JSON.stringify(store))
}

type StoreDataContextValue = {
  session: Session | null
  authId: string | null
  storeId: string | null
  storeData: Store | null
  isStoreDataLoading: boolean
  storeDataError: string | null
}

const StoreDataContext = createContext<StoreDataContextValue | null>(null)

export function StoreDataProvider({ children }: { children: ReactNode }) {
  const { session, authId } = useAuthentication()
  const [storeId, setStoreId] = useState<string | null>(null)
  const [storeData, setStoreData] = useState<Store | null>(null)
  const [isStoreDataLoading, setIsStoreDataLoading] = useState(false)
  const [storeDataError, setStoreDataError] = useState<string | null>(null)

  useEffect(() => {
    let isCurrent = true

    if (!session || !authId) {
      setStoreId(null)
      setStoreData(null)
      setIsStoreDataLoading(false)
      setStoreDataError(null)
      return
    }

    setIsStoreDataLoading(true)
    setStoreDataError(null)

    const loadStoreData = async () => {
      let cachedStore: CachedStoreData | null = null
      try {
        cachedStore = readCachedStore()
        if (cachedStore) {
          setStoreId(cachedStore.id)
          setStoreData(cachedStore.data)
          setIsStoreDataLoading(false)
        }
      } catch {
        cachedStore = null
      }

      if (!navigator.onLine) {
        if (cachedStore) {
          setStoreId(cachedStore.id)
          setStoreData(cachedStore.data)
          setStoreDataError(null)
        }
        setIsStoreDataLoading(false)
        return
      }

      try {
        const { data, error } = await supabase
          .from('stores')
          .select('id, created_at, data, user_name')
          .eq('auth_id', authId)
          .maybeSingle()

        if (error) {
          setStoreDataError(error.message)
          if (cachedStore) {
            setStoreId(cachedStore.id)
            setStoreData(cachedStore.data)
          } else {
            setStoreId(null)
            setStoreData(null)
          }
        } else if (data) {
          const loadedStore = { id: data.id, data: data.data as Store }
          cacheStore(loadedStore)
          setStoreId(loadedStore.id)
          setStoreData(loadedStore.data)
        } else {
          const { data: createdStore, error: createError } = await supabase
            .from('stores')
            .insert({
              auth_id: authId,
              user_name: `owenstore-${authId.replaceAll('-', '').slice(0, 8)}`,
              data: EMPTY_STORE,
            })
            .select('id, data')
            .single()

          if (!isCurrent) return

          if (createError) {
            setStoreDataError(createError.message)
            if (cachedStore) {
              setStoreId(cachedStore.id)
              setStoreData(cachedStore.data)
            } else {
              setStoreId(null)
              setStoreData(null)
            }
          } else {
            const loadedStore = { id: createdStore.id, data: createdStore.data as Store }
            cacheStore(loadedStore)
            setStoreId(loadedStore.id)
            setStoreData(loadedStore.data)
          }
        }
      } catch (error) {
        if (!isCurrent) return
        setStoreDataError(error instanceof Error ? error.message : 'Unable to load store data.')
        if (cachedStore) {
          setStoreId(cachedStore.id)
          setStoreData(cachedStore.data)
        } else {
          setStoreId(null)
          setStoreData(null)
        }
      } finally {
        if (isCurrent) setIsStoreDataLoading(false)
      }
    }

    void loadStoreData()

    return () => {
      isCurrent = false
    }
  }, [session, authId])

  const value = useMemo(
    () => ({
      session,
      authId,
      storeId,
      storeData,
      isStoreDataLoading,
      storeDataError,
    }),
    [session, authId, storeId, storeData, isStoreDataLoading, storeDataError],
  )

  return <StoreDataContext.Provider value={value}>{children}</StoreDataContext.Provider>
}

export function useStoreData() {
  const context = useContext(StoreDataContext)
  if (!context) {
    throw new Error('useStoreData must be used within StoreDataProvider.')
  }
  return context
}
