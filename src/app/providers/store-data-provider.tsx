import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Session } from '@supabase/supabase-js'
import type { Store } from '../../data/types'
import { supabase } from '../../lib/supabase'
import { useAuthentication } from './authentication-provider'

const EMPTY_STORE: Store = {
  collections: [],
  products: [],
  suppliers: [],
  sales: [],
  purchases: [],
  stockMovements: [],
}

function createStoreId(): string {
  return globalThis.crypto.randomUUID()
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

    void supabase
      .from('stores')
      .select('id, created_at, data, user_name')
      .maybeSingle()
      .then(({ data, error }) => {
        if (!isCurrent) return
        if (error) {
          setStoreDataError(error.message)
          setStoreId(null)
          setStoreData(null)
        } else if (data) {
          setStoreId(data.id)
          setStoreData(data.data as Store)
        } else {
          const storeId = createStoreId()
          void supabase
            .from('stores')
            .insert({
              id: storeId,
              user_name: `owenstore-${storeId.replace('-', '').slice(0, 6)}`,
              data: EMPTY_STORE,
            })
            .select('id, data')
            .single()
            .then(({ data: createdStore, error: createError }) => {
              if (!isCurrent) return
              if (createError) {
                setStoreDataError(createError.message)
                setStoreId(null)
                setStoreData(null)
              } else {
                setStoreId(createdStore.id)
                setStoreData(createdStore.data as Store)
              }
              setIsStoreDataLoading(false)
            })
          return
        }
        setIsStoreDataLoading(false)
      })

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
