import { Plus, Truck, X } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { useOutletContext } from 'react-router-dom'
import type { AppOutletContext } from '../types'
import { hasRequiredText, isValidEmail, normalizeEmail } from '../../utils/inputGuards'

const fieldClass =
  'h-10 w-full app-border secondary-background px-3 text-[12px] primary-text outline-none focus:border-[var(--light-button)]'
const labelClass = 'mb-1.5 block text-[10px] font-semibold secondary-text'

export function SuppliersPage() {
  const { suppliers, inventory, addSupplier, showFeedback } =
    useOutletContext<AppOutletContext>()
  const [showForm, setShowForm] = useState(false)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  function submitSupplier(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const normalizedEmail = normalizeEmail(email)
    if (!hasRequiredText(name) || !isValidEmail(normalizedEmail)) {
      showFeedback({
        type: 'failure',
        message: 'Enter a supplier name and a valid email address.',
      })
      return
    }
    const added = addSupplier({ name, phone, email: normalizedEmail })
    if (!added) {
      showFeedback({ type: 'failure', message: 'A supplier with that name already exists.' })
      return
    }

    setName('')
    setPhone('')
    setEmail('')
    setShowForm(false)
    showFeedback({ type: 'success', message: 'Supplier created.' })
  }

  return (
    <main className="mx-auto max-w-360 px-4 py-7 sm:px-7 sm:py-9 lg:px-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] secondary-text">
            Purchasing contacts
          </p>
          <h1 className="mt-1 text-[27px] font-semibold tracking-tight primary-text sm:text-[32px]">
            Suppliers
          </h1>
          <p className="mt-1 text-[13px] muted-text">{suppliers.length} suppliers</p>
        </div>
        <button
          type="button"
          onClick={() => setShowForm((visible) => !visible)}
          className="inline-flex h-10 items-center gap-2 light-button px-4 text-[12px] font-semibold dark-text "
        >
          {showForm ? <X size={15} /> : <Plus size={15} />}
          {showForm ? 'Close form' : 'Add supplier'}
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={submitSupplier}
          className="mt-5 grid gap-3 app-border secondary-background p-4 sm:grid-cols-2 lg:grid-cols-[1.2fr_1fr_1.5fr_auto] lg:items-end sm:p-5"
        >
          <label>
            <span className={labelClass}>Supplier name</span>
            <input
              required
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="e.g. Northside Parts"
              className={fieldClass}
            />
          </label>
          <label>
            <span className={labelClass}>Phone</span>
            <input
              type="tel"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              placeholder="Optional"
              className={fieldClass}
            />
          </label>
          <label>
            <span className={labelClass}>Email</span>
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="Optional"
              className={fieldClass}
            />
          </label>
          <button
            type="submit"
            className="h-10 light-button px-5 text-[11px] font-semibold dark-text "
          >
            Save supplier
          </button>
        </form>
      )}

      <section className="mt-6 app-border secondary-background">
        <div className="flex items-center justify-between app-border-bottom px-4 py-3">
          <h2 className="text-[12px] font-semibold primary-text">Supplier directory</h2>
          <span className="text-[10px] muted-text">{suppliers.length} records</span>
        </div>
        {suppliers.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-120 text-left">
              <thead className="secondary-background text-[9px] font-semibold uppercase tracking-widest muted-text">
                <tr>
                  <th className="px-4 py-3">Supplier</th>
                  <th className="px-3 py-3">Phone</th>
                  <th className="px-3 py-3">Email</th>
                  <th className="px-4 py-3 text-right">Parts</th>
                </tr>
              </thead>
              <tbody>
                {suppliers.map((supplier) => {
                  const partCount = inventory.filter((item) => item.supplier === supplier.name).length
                  return (
                    <tr key={supplier.id} className="app-border-top">
                      <td className="px-4 py-3 text-[11px] font-medium primary-text">
                        <span className="inline-flex items-center gap-2">
                          <Truck size={14} className="secondary-text" /> {supplier.name}
                        </span>
                      </td>
                      <td className="px-3 py-3 text-[10px] muted-text">
                        {supplier.phone || '—'}
                      </td>
                      <td className="px-3 py-3 text-[10px] muted-text">
                        {supplier.email || '—'}
                      </td>
                      <td className="px-4 py-3 text-right text-[10px] tabular-nums muted-text">
                        {partCount}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="px-4 py-12 text-center">
            <Truck size={20} className="mx-auto muted-text" />
            <p className="mt-3 text-[12px] font-medium primary-text">No suppliers added</p>
          </div>
        )}
      </section>
    </main>
  )
}