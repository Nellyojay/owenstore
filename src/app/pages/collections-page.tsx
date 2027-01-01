import { ArrowRight, Boxes, Plus, Tags, X } from 'lucide-react'
import { useState } from 'react'
import { Link, useOutletContext } from 'react-router-dom'
import type { AppOutletContext } from '../types'
import { hasRequiredText } from '../../utils/inputGuards'

export function CollectionsPage() {
  const { inventory, collections, addCollection, showFeedback } =
    useOutletContext<AppOutletContext>()
  const [showForm, setShowForm] = useState(false)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')

  function submitCollection(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!hasRequiredText(name)) {
      showFeedback({ type: 'failure', message: 'Collection name is required.' })
      return
    }
    if (!addCollection({ name, description })) {
      showFeedback({ type: 'failure', message: 'Could not create the collection.' })
      return
    }
    setName('')
    setDescription('')
    setShowForm(false)
    showFeedback({ type: 'success', message: 'Collection created.' })
  }

  return (
    <main className="mx-auto max-w-360 px-4 py-7 sm:px-7 sm:py-9 lg:px-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] secondary-text">
            Organize parts
          </p>
          <h1 className="mt-1 text-[27px] font-semibold tracking-tight primary-text sm:text-[32px]">
            Collections
          </h1>
          <p className="mt-1 text-[13px] muted-text">
            Group related parts so stock is easier to scan.
          </p>
        </div>
        <button
          onClick={() => setShowForm((visible) => !visible)}
          className="inline-flex h-10 items-center gap-2 light-button px-4 text-[12px] font-semibold dark-text "
        >
          {showForm ? <X size={15} /> : <Plus size={15} />}
          {showForm ? 'Close form' : 'Create collection'}
        </button>
      </div>
      {showForm && (
        <form
          onSubmit={submitCollection}
          className="mt-5 grid gap-3 app-border secondary-background p-4 sm:grid-cols-[1fr_2fr_auto] sm:items-end sm:p-5"
        >
          <label>
            <span className="mb-1.5 block text-[10px] font-semibold secondary-text">
              Collection name
            </span>
            <input
              required
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="e.g. Suspension"
              className="h-10 w-full app-border secondary-background px-3 text-[12px] outline-none focus:border-[var(--light-button)]"
            />
          </label>
          <label>
            <span className="mb-1.5 block text-[10px] font-semibold secondary-text">
              Description
            </span>
            <input
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Optional notes about this group"
              className="h-10 w-full app-border secondary-background px-3 text-[12px] outline-none focus:border-[var(--light-button)]"
            />
          </label>
          <button
            type="submit"
            className="h-10 light-button px-5 text-[11px] font-semibold dark-text "
          >
            Save collection
          </button>
        </form>
      )}
      <section className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {collections.map((collection) => {
          const parts = inventory.filter((item) => item.collectionId === collection.id)
          const lowStock = parts.filter((item) => item.stock <= item.reorderPoint).length
          const units = parts.reduce((sum, item) => sum + item.stock, 0)
          return (
            <article
              key={collection.id}
              className="app-border secondary-background p-4 sm:p-5"
            >
              <div className="flex items-start justify-between">
                <span className="flex h-9 w-9 items-center justify-center secondary-background accent-text">
                  <Tags size={17} />
                </span>
                <span className="text-[10px] muted-text">
                  {parts.length} {parts.length === 1 ? 'part' : 'parts'}
                </span>
              </div>
              <div className="mt-4 flex items-center justify-between gap-3">
                <h2 className="text-[15px] font-semibold primary-text">{collection.name}</h2>
                <span className="shrink-0 font-mono text-[10px] font-semibold secondary-text">
                  {collection.abbreviation}
                </span>
              </div>
              <p className="mt-1 min-h-10 text-[11px] leading-5 muted-text">
                {collection.description || 'No description added.'}
              </p>
              <div className="mt-4 flex items-center gap-5 app-border-top pt-3 text-[10px] muted-text">
                <span className="inline-flex items-center gap-1.5">
                  <Boxes size={13} /> {units} units
                </span>
                <span className={lowStock ? 'font-semibold accent-text' : ''}>
                  {lowStock} low stock
                </span>
              </div>
              <Link
                to={`/inventory?collection=${encodeURIComponent(collection.id)}`}
                className="mt-4 flex items-center justify-between app-border-top pt-3 text-[10px] font-semibold accent-text accent-text-hover"
              >
                View inventory <ArrowRight size={14} />
              </Link>
            </article>
          )
        })}
      </section>
    </main>
  )
}
