import { useEffect, useState } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { Header } from './components/header'
import { FeedbackModal } from './components/feedback-modal'
import { useAuthentication } from './providers/authentication-provider'
import { useStoreData } from './providers/store-data-provider'
import {
  persistStore,
  store,
  storeToLocalStorage,
  hydrateStore,
  loadStoreFromLocalStorage,
  hasPendingStoreSync,
  type StoreSyncStatus,
} from '../data/store'
import type { Product, Purchase, Sale } from '../data/types'
import { addProduct } from '../services/productService'
import { createPurchase } from '../services/purchaseService'
import { createSale } from '../services/salesService'
import { calculateProfit } from '../utils/calculations'
import { generateId } from '../utils/generateId'
import {
  isValidEmail,
  normalizeDescription,
  normalizeEmail,
  normalizeName,
  normalizePhone,
  normalizeSearchQuery,
} from '../utils/inputGuards'
import type {
  AppOutletContext,
  AppFeedback,
  CollectionInput,
  InventoryInput,
  InventoryItem,
  RestockInput,
  RestockPurchase,
  SaleInput,
  SaleRecord,
  SupplierInput,
} from './types'
import { formatCollectionAbbreviation } from '../utils/formatCollectionAbbreviation'

function toInventoryItem(product: Product): InventoryItem {
  return {
    id: product.id,
    sku: product.sku,
    name: product.name,
    collectionId: product.collectionId,
    supplierId: product.supplierId,
    stock: product.quantity,
    reorderPoint: product.reorderPoint,
    unitCost: product.costPrice,
    salePrice: product.sellingPrice,
    supplier: product.supplier,
    lastRestocked: product.lastRestocked,
  }
}

function toRestockRecords(purchases: Purchase[]): RestockPurchase[] {
  return purchases.flatMap((purchase) =>
    purchase.items.map((item, index) => ({
      id: `${purchase.id}-${index}`,
      itemId: item.productId,
      itemName: item.productName,
      sku: item.sku,
      supplier: purchase.supplier,
      quantity: item.quantity,
      unitPrice: item.unitCost,
      totalPrice: item.quantity * item.unitCost,
      date: purchase.date,
      reference: purchase.reference,
    })),
  )
}

function toSaleRecords(sales: Sale[]): SaleRecord[] {
  return sales.flatMap((sale) =>
    sale.items.map((item, index) => ({
      id: `${sale.id}-${index}`,
      itemId: item.productId,
      itemName: item.productName,
      sku: item.sku,
      quantity: item.quantity,
      unitPrice: item.sellingPrice,
      unitCost: item.costPrice,
      totalPrice: item.quantity * item.sellingPrice,
      date: sale.date,
      reference: sale.reference,
    })),
  )
}

export function App() {
  const location = useLocation()
  const isProtectedPage =
    location.pathname !== '/' && location.pathname !== '/sign-up' && location.pathname !== '/welcome'
  const { isAuthenticated, isLoading: isAuthLoading } = useAuthentication()
  const { storeId, storeData, isStoreDataLoading, storeDataError } = useStoreData()
  const [, setStoreVersion] = useState(0)
  const [persistenceNotice, setPersistenceNotice] = useState('')
  const [feedback, setFeedback] = useState<AppFeedback | null>(null)
  const inventory = store.products.map(toInventoryItem)
  const collections = store.collections
  const restocks = toRestockRecords(store.purchases)
  const sales = toSaleRecords(store.sales)
  const profit = calculateProfit(store.sales)

  function showSyncStatus(status: StoreSyncStatus) {
    if (status === 'synced') {
      setPersistenceNotice('')
    } else if (status === 'pending') {
      setPersistenceNotice('Changes are saved locally and will sync when you are back online.')
    } else {
      setPersistenceNotice(
        hasPendingStoreSync()
          ? 'Offline. Local changes are waiting to sync.'
          : 'Offline. Showing locally saved data.',
      )
    }
  }

  async function refreshStore() {
    setStoreVersion((version) => version + 1)

    try {
      void persistStore(storeId ?? undefined)
        .then((status) => {
          setStoreVersion((version) => version + 1)
          if (!storeId && hasPendingStoreSync()) {
            setPersistenceNotice('Saved locally. Sign in to sync your changes.')
          } else {
            showSyncStatus(status)
          }
        })
        .catch((error) => {
          const message = error instanceof Error ? error.message : 'Unknown error.'
          setPersistenceNotice('Saved locally, but sync failed. It will retry when possible.')
          setFeedback({ type: 'failure', message: `Saved locally, but sync failed: ${message}` })
        })
    } catch (error) {
      try {
        storeToLocalStorage()
      } catch (storageError) {
        const message =
          storageError instanceof Error ? storageError.message : 'Unable to save local store data.'
        setPersistenceNotice(message)
        setFeedback({ type: 'failure', message })
        return
      }
      const message =
        error instanceof Error ? error.message : 'Unable to queue store data for syncing.'
      setPersistenceNotice(message)
      setFeedback({ type: 'failure', message })
    }
  }

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [location.pathname])

  useEffect(() => {
    if (!storeData) return
    if (hasPendingStoreSync()) {
      loadStoreFromLocalStorage()
    } else {
      hydrateStore(storeData)
    }
    setStoreVersion((version) => version + 1)
  }, [storeData])

  useEffect(() => {
    if (!isProtectedPage || isAuthLoading || isStoreDataLoading || !isAuthenticated || !storeId) {
      return
    }
    const activeStoreId = storeId

    function syncWhenOnline() {
      void persistStore(activeStoreId)
        .then((status) => {
          setStoreVersion((version) => version + 1)
          showSyncStatus(status)
        })
        .catch((error) => {
          const message = error instanceof Error ? error.message : 'Unknown error.'
          setPersistenceNotice('Could not sync store data.')
          setFeedback({ type: 'failure', message: `Could not sync store data: ${message}` })
        })
    }

    function showOfflineStatus() {
      showSyncStatus('offline')
    }

    window.addEventListener('online', syncWhenOnline)
    window.addEventListener('offline', showOfflineStatus)

    if (!navigator.onLine) showOfflineStatus()

    return () => {
      window.removeEventListener('online', syncWhenOnline)
      window.removeEventListener('offline', showOfflineStatus)
    }
  }, [isAuthenticated, isAuthLoading, isProtectedPage, isStoreDataLoading, storeId])

  if (isAuthLoading || (!isProtectedPage && isStoreDataLoading)) {
    return (
      <div className="flex min-h-screen items-center justify-center primary-background text-[13px] muted-text">
        Loading...
      </div>
    )
  }

  if (isProtectedPage && !isAuthenticated) {
    return <Navigate to="/" replace />
  }

  if ((location.pathname === '/' || location.pathname === '/sign-up') && isAuthenticated) {
    return <Navigate to="/overview" replace />
  }

  if (isProtectedPage && storeDataError && !storeData) {
    return (
      <div className="flex min-h-screen items-center justify-center primary-background px-4 text-[13px] accent-text">
        Unable to load store data: {storeDataError}
      </div>
    )
  }

  function addItem(item: InventoryInput) {
    const supplier = store.suppliers.find((entry) => entry.id === item.supplierId)
    if (!supplier || !normalizeName(item.name)) return false
    addProduct({
      name: normalizeName(item.name),
      collectionId: item.collectionId,
      quantity: item.stock,
      reorderPoint: item.reorderPoint,
      costPrice: item.unitCost,
      sellingPrice: item.salePrice,
      supplierId: supplier.id,
      supplier: supplier.name,
      compatibleMotorcycleModels: (item.compatibleMotorcycleModels ?? [])
        .map(normalizeName)
        .filter(Boolean),
      lastRestocked: new Date().toISOString().slice(0, 10),
    })
    refreshStore()
    return true
  }

  function addCollection(collection: CollectionInput) {
    const name = normalizeName(collection.name)
    if (!name) return false
    store.collections.unshift({
      name,
      description: normalizeDescription(collection.description),
      id: generateId('collection'),
      abbreviation: formatCollectionAbbreviation(name),
    })
    refreshStore()
    return true
  }

  function addSupplier(input: SupplierInput) {
    const name = normalizeName(input.name)
    const email = normalizeEmail(input.email)
    if (!name || !isValidEmail(email)) return false
    if (
      store.suppliers.some(
        (supplier) => normalizeSearchQuery(supplier.name) === normalizeSearchQuery(name),
      )
    ) {
      return false
    }
    store.suppliers.unshift({
      id: generateId('supplier'),
      name,
      phone: normalizePhone(input.phone),
      email,
    })
    refreshStore()
    return true
  }

  function receiveRestock(input: RestockInput) {
    const purchase = createPurchase({
      items: input.items.map((item) => ({
        productId: item.itemId,
        quantity: item.quantity,
        unitCost: item.unitPrice,
      })),
      date: input.date,
    })
    if (!purchase) return false
    refreshStore()
    return true
  }

  function recordSale(input: SaleInput) {
    const sale = createSale({
      items: input.items.map((item) => ({
        productId: item.itemId,
        quantity: item.quantity,
        sellingPrice: item.unitPrice,
      })),
      date: input.date,
    })
    if (!sale) return false
    refreshStore()
    return true
  }

  const outletContext: AppOutletContext = {
    inventory,
    collections,
    suppliers: store.suppliers,
    restocks,
    sales,
    profit,
    showFeedback: setFeedback,
    addItem,
    addCollection,
    addSupplier,
    receiveRestock,
    recordSale,
  }

  return (
    <div className="app-page">
      {isProtectedPage && <Header />}
      {persistenceNotice && (
        <p
          role="status"
          className="fixed bottom-4 right-4 z-40 max-w-md border app-border secondary-background px-4 py-3 text-[11px] accent-text"
        >
          {persistenceNotice}
        </p>
      )}
      <div className={isProtectedPage ? 'min-h-screen lg:pl-60' : 'min-h-screen'}>
        <Outlet context={outletContext} />
      </div>
      <FeedbackModal feedback={feedback} onClose={() => setFeedback(null)} />
    </div>
  )
}
