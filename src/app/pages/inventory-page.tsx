import { ArrowDownToLine, ArrowUpRight, Plus, Search, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, useOutletContext, useSearchParams } from 'react-router-dom'
import { formatAmount, formatDate } from '../constants/format'
import type { AppOutletContext, InventoryInput } from '../types'
import { normalizeNumberInput } from '../../utils/normalizeNumberInput'
import { hasRequiredText, normalizeName, normalizeSearchQuery } from '../../utils/inputGuards'
import { Table } from '../components/table'

const fieldClass =
  'h-10 w-full app-border secondary-background px-3 text-[12px] primary-text outline-none focus:border-[var(--light-button)]'
const labelClass = 'mb-1.5 block text-[10px] font-semibold secondary-text'

type InventoryDraft = Omit<InventoryInput, 'stock' | 'reorderPoint' | 'unitCost' | 'salePrice'> & {
  stock: string
  reorderPoint: string
  unitCost: string
  salePrice: string
}

const NEW_COLLECTION = '__new_collection__'
const NEW_SUPPLIER = '__new_supplier__'

export function InventoryPage() {
  const { inventory, collections, suppliers, addItem, addCollection, addSupplier, showFeedback } =
    useOutletContext<AppOutletContext>()
  const [searchParams] = useSearchParams()
  const requestedCollectionId = searchParams.get('collection')
  const collectionFromLink = collections.find(
    (collection) => collection.id === requestedCollectionId,
  )?.id
  const defaultCollectionId = collectionFromLink ?? collections[0]?.id ?? ''
  const [search, setSearch] = useState('')
  const [collectionFilter, setCollectionFilter] = useState(() => collectionFromLink ?? 'all')
  const [showForm, setShowForm] = useState(false)
  const [modelsText, setModelsText] = useState('')
  const [newCollectionName, setNewCollectionName] = useState('')
  const [newSupplierName, setNewSupplierName] = useState('')
  const [draft, setDraft] = useState<InventoryDraft>({
    name: '',
    collectionId: defaultCollectionId || NEW_COLLECTION,
    supplierId: suppliers[0]?.id ?? NEW_SUPPLIER,
    stock: '',
    reorderPoint: '',
    unitCost: '',
    salePrice: '',
  })

  const visibleItems = useMemo(
    () =>
      inventory.filter((item) => {
        const query = normalizeSearchQuery(search)
        const matchesSearch =
          !query || normalizeSearchQuery(`${item.name} ${item.sku} ${item.supplier}`).includes(query)
        return (
          matchesSearch && (collectionFilter === 'all' || item.collectionId === collectionFilter)
        )
      }),
    [inventory, search, collectionFilter],
  )

  function submitItem(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!hasRequiredText(draft.name)) {
      showFeedback({ type: 'failure', message: 'Part name is required.' })
      return
    }

    const collectionName = normalizeName(newCollectionName)
    const supplierName = normalizeName(newSupplierName)
    if (draft.collectionId === NEW_COLLECTION && !hasRequiredText(collectionName)) {
      showFeedback({ type: 'failure', message: 'Collection name is required.' })
      return
    }
    if (draft.supplierId === NEW_SUPPLIER && !hasRequiredText(supplierName)) {
      showFeedback({ type: 'failure', message: 'Supplier name is required.' })
      return
    }

    let collectionId = draft.collectionId
    if (collectionId === NEW_COLLECTION) {
      const existingCollection = collections.find(
        (collection) =>
          normalizeSearchQuery(collection.name) === normalizeSearchQuery(collectionName),
      )
      if (existingCollection) {
        collectionId = existingCollection.id
      } else {
        if (!addCollection({ name: collectionName, description: '' })) {
          showFeedback({ type: 'failure', message: 'Could not create the collection.' })
          return
        }
        collectionId =
          collections.find(
            (collection) =>
              normalizeSearchQuery(collection.name) === normalizeSearchQuery(collectionName),
          )?.id ?? ''
      }
    }

    let supplierId = draft.supplierId
    if (supplierId === NEW_SUPPLIER) {
      const existingSupplier = suppliers.find(
        (supplier) => normalizeSearchQuery(supplier.name) === normalizeSearchQuery(supplierName),
      )
      if (existingSupplier) {
        supplierId = existingSupplier.id
      } else if (addSupplier({ name: supplierName, phone: '', email: '' })) {
        supplierId =
          suppliers.find(
            (supplier) =>
              normalizeSearchQuery(supplier.name) === normalizeSearchQuery(supplierName),
          )?.id ?? ''
      } else {
        showFeedback({ type: 'failure', message: 'Could not create the supplier.' })
        return
      }
    }

    if (!collectionId || !supplierId) {
      showFeedback({
        type: 'failure',
        message: 'Could not find the selected collection or supplier. Please try again.',
      })
      return
    }

    const added = addItem({
      ...draft,
      collectionId,
      supplierId,
      stock: Number(draft.stock),
      reorderPoint: Number(draft.reorderPoint),
      unitCost: Number(draft.unitCost),
      salePrice: Number(draft.salePrice),
      name: draft.name,
      compatibleMotorcycleModels: modelsText
        .split(',')
        .map(normalizeName)
        .filter(Boolean),
    })
    if (!added) {
      showFeedback({ type: 'failure', message: 'Could not add the part to inventory.' })
      return
    }
    setDraft({
      name: '',
      collectionId: defaultCollectionId || collectionId,
      supplierId: suppliers[0]?.id ?? supplierId,
      stock: '',
      reorderPoint: '',
      unitCost: '',
      salePrice: '',
    })
    setModelsText('')
    setNewCollectionName('')
    setNewSupplierName('')
    setShowForm(false)
    showFeedback({ type: 'success', message: 'Part added to inventory.' })
  }

  return (
    <main className="mx-auto max-w-360 px-4 py-7 sm:px-7 sm:py-9 lg:px-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] secondary-text">
            Parts and quantities
          </p>
          <h1 className="mt-1 text-[27px] font-semibold tracking-tight primary-text sm:text-[32px]">
            Inventory
          </h1>
          <p className="mt-1 text-[13px] muted-text">
            {inventory.length} parts · {inventory.reduce((sum, item) => sum + item.stock, 0)} units
            on hand
          </p>
        </div>
        <button
          onClick={() => {
            setShowForm((visible) => !visible)
          }}
          className="inline-flex h-10 items-center gap-2 light-button px-4 text-[12px] font-semibold dark-text "
        >
          {showForm ? <X size={15} /> : <Plus size={15} />}
          {showForm ? 'Close form' : 'Add part'}
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={submitItem}
          className="mt-5 app-border secondary-background p-4 sm:p-5"
        >
          <div className="mb-4">
            <h2 className="text-[14px] font-semibold primary-text">New part</h2>
            <p className="mt-1 text-[11px] muted-text">
              Add the part, supplier and current stock details.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <label>
              <span className={labelClass}>Part name</span>
              <input
                required
                value={draft.name}
                onChange={(event) => setDraft({ ...draft, name: event.target.value })}
                placeholder="e.g. Rear brake shoes"
                className={fieldClass}
              />
            </label>
            <label>
              <span className={labelClass}>Collection</span>
              <select
                required
                value={draft.collectionId}
                onChange={(event) => setDraft({ ...draft, collectionId: event.target.value })}
                className={fieldClass}
              >
                <option value={NEW_COLLECTION}>Add a new collection...</option>
                {collections.map((collection) => (
                  <option key={collection.id} value={collection.id}>
                    {collection.name}
                  </option>
                ))}
              </select>
              {draft.collectionId === NEW_COLLECTION && (
                <input
                  required
                  value={newCollectionName}
                  onChange={(event) => setNewCollectionName(event.target.value)}
                  placeholder="New collection name"
                  className={`${fieldClass} mt-2`}
                />
              )}
            </label>
            <label>
              <span className={labelClass}>Opening stock</span>
              <input
                required
                min="0"
                type="number"
                value={draft.stock}
                placeholder="0"
                onChange={(event) =>
                  setDraft({ ...draft, stock: normalizeNumberInput(event.target.value) })
                }
                className={fieldClass}
              />
            </label>
            <label>
              <span className={labelClass}>Reorder point</span>
              <input
                required
                min="0"
                type="number"
                value={draft.reorderPoint}
                placeholder="5"
                onChange={(event) =>
                  setDraft({ ...draft, reorderPoint: normalizeNumberInput(event.target.value) })
                }
                className={fieldClass}
              />
            </label>
            <label>
              <span className={labelClass}>Unit cost</span>
              <input
                required
                min="0"
                type="number"
                value={draft.unitCost}
                placeholder="0"
                onChange={(event) =>
                  setDraft({ ...draft, unitCost: normalizeNumberInput(event.target.value) })
                }
                className={fieldClass}
              />
            </label>
            <label>
              <span className={labelClass}>Selling price</span>
              <input
                required
                min="0"
                type="number"
                value={draft.salePrice}
                placeholder="0"
                onChange={(event) =>
                  setDraft({ ...draft, salePrice: normalizeNumberInput(event.target.value) })
                }
                className={fieldClass}
              />
            </label>
            <label className="sm:col-span-2">
              <span className={labelClass}>Supplier</span>
              <select
                required
                value={draft.supplierId}
                onChange={(event) => setDraft({ ...draft, supplierId: event.target.value })}
                className={fieldClass}
              >
                <option value={NEW_SUPPLIER}>Add a new supplier...</option>
                {suppliers.map((supplier) => (
                  <option key={supplier.id} value={supplier.id}>
                    {supplier.name}
                  </option>
                ))}
              </select>
              {draft.supplierId === NEW_SUPPLIER && (
                <input
                  required
                  value={newSupplierName}
                  onChange={(event) => setNewSupplierName(event.target.value)}
                  placeholder="New supplier name"
                  className={`${fieldClass} mt-2`}
                />
              )}
            </label>
            <label className="sm:col-span-2">
              <span className={labelClass}>Compatible motorcycle models</span>
              <input
                value={modelsText}
                onChange={(event) => setModelsText(event.target.value)}
                placeholder="e.g. Honda CG125, Yamaha YBR125"
                className={fieldClass}
              />
            </label>
          </div>
          <div className="mt-4 flex justify-end">
            <button
              type="submit"
              className="h-10 light-button px-5 text-[11px] font-semibold dark-text "
            >
              Save Item
            </button>
          </div>
        </form>
      )}

      <section className="mt-6 app-border secondary-background">
        <div className="flex flex-col gap-3 app-border-bottom p-3 sm:flex-row sm:items-center sm:justify-between sm:px-4">
          <label className="flex h-9 min-w-0 items-center gap-2 app-border secondary-background px-3 sm:w-80">
            <Search size={15} className="shrink-0 muted-text" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search parts, SKU or supplier"
              className="min-w-0 flex-1 bg-transparent text-[11px] outline-none placeholder:muted-text"
            />
          </label>
          <div className="flex items-center gap-3">
            <label htmlFor="collection-filter" className="text-[10px] font-medium muted-text">
              Collection
            </label>
            <select
              id="collection-filter"
              value={collectionFilter}
              onChange={(event) => setCollectionFilter(event.target.value)}
              className="h-9 app-border secondary-background px-2 text-[11px] secondary-text"
            >
              <option value="all">All collections</option>
              {collections.map((collection) => (
                <option key={collection.id} value={collection.id}>
                  {collection.name}
                </option>
              ))}
            </select>
          </div>
        </div>
        <Table
          rows={visibleItems}
          getRowKey={(item) => item.id}
          minWidthClassName="min-w-230"
          emptyMessage="No parts match these filters."
          rowClassName="app-border-top secondary-background-hover"
          columns={[
            {
              key: 'part',
              label: 'Part',
              headerClassName: 'px-4',
              cellClassName: 'px-4',
              render: (item) => (
                <>
                  <p className="text-[12px] font-medium primary-text">{item.name}</p>
                  <p className="mt-1 text-[10px] muted-text">
                    Updated {formatDate(item.lastRestocked)}
                  </p>
                </>
              ),
            },
            {
              key: 'sku',
              label: 'SKU',
              render: (item) => item.sku,
              cellClassName: 'font-mono text-[10px] muted-text',
            },
            {
              key: 'collection',
              label: 'Collection',
              render: (item) =>
                collections.find((entry) => entry.id === item.collectionId)?.name ?? 'Unassigned',
              cellClassName: 'text-[10px] muted-text',
            },
            {
              key: 'on-hand',
              label: 'On hand',
              headerClassName: 'text-right',
              cellClassName: 'text-right',
              render: (item) => (
                <span
                  className={`text-[12px] font-semibold tabular-nums ${item.stock <= item.reorderPoint ? 'accent-text' : 'primary-text'}`}
                >
                  {item.stock}
                </span>
              ),
            },
            {
              key: 'reorder',
              label: 'Reorder at',
              headerClassName: 'text-right',
              render: (item) => item.reorderPoint,
              cellClassName: 'text-right text-[11px] tabular-nums muted-text',
            },
            {
              key: 'unit-cost',
              label: 'Unit cost',
              headerClassName: 'text-right',
              render: (item) => formatAmount(item.unitCost),
              cellClassName: 'text-right text-[11px] tabular-nums muted-text',
            },
            {
              key: 'sale-price',
              label: 'Sale price',
              headerClassName: 'text-right',
              render: (item) => formatAmount(item.salePrice),
              cellClassName: 'text-right text-[11px] tabular-nums muted-text',
            },
            {
              key: 'supplier',
              label: 'Supplier',
              headerClassName: 'px-4',
              render: (item) => item.supplier,
              cellClassName: 'px-4 text-[10px] muted-text',
            },
            {
              key: 'actions',
              label: '',
              headerClassName: 'px-4',
              cellClassName: 'px-4 text-right',
              render: (item) => (
                <Link
                  aria-label={`Restock ${item.name}`}
                  to={`/restocks?item=${item.id}`}
                  className="inline-flex h-8 items-center gap-1 text-[10px] font-semibold accent-text hover:underline"
                >
                  <ArrowUpRight size={13} /> Restock
                </Link>
              ),
            },
          ]}
        />
        <div className="flex items-center justify-between app-border-top px-4 py-3 text-[10px] muted-text">
          <span>
            Showing {visibleItems.length} of {inventory.length} parts
          </span>
          <span className="inline-flex items-center gap-1">
            <ArrowDownToLine size={13} /> Local records
          </span>
        </div>
      </section>
    </main>
  )
}
