import {
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  Boxes,
  CircleAlert,
  PackagePlus,
  Plus,
  ReceiptText,
} from 'lucide-react'
import { Link, useOutletContext } from 'react-router-dom'
import { store } from '../../data/store'
import { calculateSaleProfit } from '../../utils/calculations'
import { formatAmount as formatCurrency } from '../constants/format'
import type { AppOutletContext } from '../types'

const formatAmount = (amount: number) =>
  new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(amount)
const formatDate = (date: string) =>
  new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric' }).format(
    new Date(`${date}T00:00:00`),
  )
const todayLabel = new Intl.DateTimeFormat('en', {
  weekday: 'long',
  month: 'long',
  day: 'numeric',
}).format(new Date())
const currentMonthLabel = new Intl.DateTimeFormat('en', {
  month: 'long',
  year: 'numeric',
}).format(new Date())
const previousMonth = (() => {
  const now = new Date()
  return new Date(now.getFullYear(), now.getMonth() - 1, 1)
})()
const previousMonthKey = `${previousMonth.getFullYear()}-${String(previousMonth.getMonth() + 1).padStart(2, '0')}`
const previousMonthLabel = new Intl.DateTimeFormat('en', {
  month: 'long',
  year: 'numeric',
}).format(previousMonth)

export function LandingPage() {
  const { inventory, restocks, sales } = useOutletContext<AppOutletContext>()
  const previousPurchases = store.purchases.filter((purchase) =>
    purchase.date.startsWith(previousMonthKey),
  )
  const previousSales = store.sales.filter(
    (sale) => sale.status === 'completed' && sale.date.startsWith(previousMonthKey),
  )
  const unitsBought = previousPurchases.reduce(
    (sum, purchase) => sum + purchase.items.reduce((itemSum, item) => itemSum + item.quantity, 0),
    0,
  )
  const amountSpent = previousPurchases.reduce((sum, purchase) => sum + purchase.total, 0)
  const unitsSold = previousSales.reduce(
    (sum, sale) => sum + sale.items.reduce((itemSum, item) => itemSum + item.quantity, 0),
    0,
  )
  const salesRevenue = previousSales.reduce((sum, sale) => sum + sale.total, 0)
  const previousMonthProfit = previousSales.reduce(
    (sum, sale) => sum + calculateSaleProfit(sale),
    0,
  )
  const lowStockItems = inventory.filter((item) => item.stock <= item.reorderPoint)
  const unitsOnHand = inventory.reduce((total, item) => total + item.stock, 0)
  const stockValue = inventory.reduce((total, item) => total + item.stock * item.unitCost, 0)
  const salesValue = sales.reduce((total, sale) => total + sale.totalPrice, 0)
  const recentActivity = [
    ...restocks.map((entry) => ({ ...entry, kind: 'restock' as const })),
    ...sales.map((entry) => ({ ...entry, kind: 'sale' as const })),
  ]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5)

  const metrics = [
    {
      label: 'Stock',
      value: inventory.length,
      note: `${unitsOnHand} units on hand`,
      icon: Boxes,
    },
    {
      label: 'Reorder needed',
      value: lowStockItems.length,
      note: 'At or below minimum',
      icon: CircleAlert,
      alert: lowStockItems.length > 0,
    },
    {
      label: 'Stock at cost',
      value: formatAmount(stockValue),
      note: 'Current inventory value',
      icon: ArrowDownLeft,
    },
    {
      label: 'Recorded sales',
      value: formatAmount(salesValue),
      note: `${sales.length} transactions`,
      icon: ArrowUpRight,
    },
  ]
  const previousMonthMetrics = [
    {
      label: 'Units bought',
      value: unitsBought.toLocaleString('en-US'),
      note: `${previousPurchases.length} purchase${previousPurchases.length === 1 ? '' : 's'}`,
      icon: PackagePlus,
    },
    {
      label: 'Amount spent',
      value: formatCurrency(amountSpent),
      note: 'Purchase costs',
      icon: ArrowDownLeft,
    },
    {
      label: 'Sales revenue',
      value: formatCurrency(salesRevenue),
      note: `${unitsSold.toLocaleString('en-US')} units sold`,
      icon: ArrowUpRight,
    },
    {
      label: 'Profit',
      value: formatCurrency(previousMonthProfit),
      note: 'After item costs',
      icon: ReceiptText,
    },
  ]

  return (
    <main className="mx-auto max-w-360 px-4 py-4 sm:px-7 sm:py-4 lg:px-10">
      <section className="flex min-h-full flex-col justify-center sm:min-h-[calc(100svh-8rem)] lg:min-h-0">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="text-[20px] font-bold uppercase tracking-[0.16em] secondary-text">
            Welcome to owenstore
          </p>
          <p className="text-[12px] font-medium muted-text">{todayLabel}</p>
        </div>

        <section
          aria-label="Shop summary"
          className="mt-5 secondary-background"
        >
          <div className="flex items-center justify-between app-border-bottom px-4 py-3 sm:px-5">
            <h2 className="text-[12px] font-semibold primary-text">Current month</h2>
            <span className="text-[10px] muted-text">{currentMonthLabel}</span>
          </div>
          <div
            className="grid grid-cols-2 xl:grid-cols-4"
          >
            {metrics.map(({ label, value, note, icon: Icon, alert }) => (
              <div
                key={label}
                className="flex min-h-24 items-start justify-between app-border-bottom p-3 sm:p-4"
              >
                <div>
                  <p className="text-[11px] font-medium muted-text">{label}</p>
                  <p
                    className={`mt-2 text-[16px] font-semibold tabular-nums tracking-[-0.03em] ${alert ? 'accent-text' : 'primary-text'}`}
                  >
                    {value}
                  </p>
                  <p className="mt-1 text-[10px] muted-text">{note}</p>
                </div>
                <Icon
                  size={17}
                  strokeWidth={1.7}
                  className={alert ? 'accent-text' : 'secondary-text'}
                />
              </div>
            ))}
          </div>

        </section>

        <section
          aria-label={`Previous month summary for ${previousMonthLabel}`}
          className="mt-5 secondary-background"
        >
          <div className="flex items-center justify-between app-border-bottom px-4 py-3 sm:px-5">
            <h2 className="text-[12px] font-semibold primary-text">Previous month</h2>
            <span className="text-[10px] muted-text">{previousMonthLabel}</span>
          </div>
          <div className="grid grid-cols-2 xl:grid-cols-4">
            {previousMonthMetrics.map(({ label, value, note, icon: Icon }) => (
              <div
                key={label}
                className={`flex min-h-23 items-start justify-between app-border-bottom p-3 sm:p-4`}
              >
                <div>
                  <p className="text-[10px] font-medium muted-text">{label}</p>
                  <p className="mt-2 text-[16px] font-semibold tabular-nums primary-text">
                    {value}
                  </p>
                  <p className="mt-1 text-[9px] muted-text">{note}</p>
                </div>
                <Icon size={15} strokeWidth={1.7} className="secondary-text" />
              </div>
            ))}
          </div>
        </section>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <Link
            to="/sales"
            className="inline-flex h-10 items-center gap-2 px-4 text-[12px] border font-semibold transition-colors light-button"
          >
            <Plus size={15} /> Make sale
          </Link>
          <Link
            to="/restocks"
            className="inline-flex h-10 items-center gap-2 border dark-button px-4 text-[12px] font-semibold transition-colors"
          >
            <PackagePlus size={15} /> Restock
          </Link>
        </div>
      </section>

      <div className="mt-7 grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <section className="min-w-0 app-border secondary-background">
          <div className="flex items-center justify-between app-border-bottom px-4 py-4 sm:px-5">
            <div>
              <h2 className="text-[14px] font-semibold primary-text">Needs attention</h2>
              <p className="mt-1 text-[11px] muted-text">
                Parts at or below their reorder point
              </p>
            </div>
            <Link
              to="/inventory"
              aria-label="View all inventory"
              className="flex h-8 w-8 items-center justify-center accent-text secondary-background-hover"
            >
              <ArrowRight size={16} />
            </Link>
          </div>
          {lowStockItems.length === 0 ? (
            <p className="px-5 py-8 text-[12px] muted-text">
              Every part is above its reorder point.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-135 text-left">
                <thead className="secondary-background text-[9px] font-semibold uppercase tracking-widest muted-text">
                  <tr>
                    <th className="px-5 py-3">Part</th>
                    <th className="px-4 py-3">SKU</th>
                    <th className="px-4 py-3">On hand</th>
                    <th className="px-4 py-3">Minimum</th>
                    <th className="px-5 py-3"></th>
                  </tr>
                </thead>
                <tbody>
                  {lowStockItems.slice(0, 5).map((item) => (
                    <tr key={item.id} className="app-border-top">
                      <td className="px-5 py-3 text-[12px] font-medium primary-text">
                        {item.name}
                      </td>
                      <td className="px-4 py-3 font-mono text-[10px] muted-text">{item.sku}</td>
                      <td className="px-4 py-3">
                        <span className="font-semibold tabular-nums accent-text">
                          {item.stock}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-[11px] tabular-nums muted-text">
                        {item.reorderPoint}
                      </td>
                      <td className="px-5 py-3 text-right">
                        <Link
                          to={`/restocks?item=${item.id}`}
                          className="text-[10px] font-semibold accent-text hover:underline"
                        >
                          Restock
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="min-w-0 app-border secondary-background">
          <div className="flex items-center justify-between app-border-bottom px-4 py-4 sm:px-5">
            <div>
              <h2 className="text-[14px] font-semibold primary-text">Recent activity</h2>
              <p className="mt-1 text-[11px] muted-text">Latest sales and supplier receipts</p>
            </div>
            <ReceiptText size={17} className="secondary-text" />
          </div>
          <div className="max-h-72 overflow-y-auto">
            {recentActivity.map((entry) => (
              <div
                key={`${entry.kind}-${entry.id}`}
                className="flex items-center gap-3 px-4 py-3.5 sm:px-5"
              >
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center ${entry.kind === 'sale' ? 'secondary-background accent-text' : 'secondary-background accent-text'}`}
                >
                  {entry.kind === 'sale' ? <ArrowUpRight size={15} /> : <ArrowDownLeft size={15} />}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[11px] font-medium secondary-text">
                    {entry.kind === 'sale' ? 'Sale' : 'Restock'} · {entry.itemName}
                  </p>
                  <p className="mt-1 text-[10px] muted-text">
                    {entry.quantity} units · {formatDate(entry.date)} · {entry.reference}
                  </p>
                </div>
                <span className="shrink-0 text-[11px] font-semibold tabular-nums secondary-text">
                  {formatAmount(entry.totalPrice)}
                </span>
              </div>
            ))}
            {recentActivity.length === 0 && (
              <p className="px-5 py-8 text-[12px] muted-text">No activity recorded yet.</p>
            )}
          </div>
          <div className="flex app-border-top">
            <Link
              to="/sales"
              className="flex flex-1 items-center justify-between px-5 py-3 text-[10px] font-semibold accent-text secondary-background-hover"
            >
              Sales history <ArrowRight size={14} />
            </Link>
            <Link
              to="/restocks"
              className="flex flex-1 items-center justify-between app-border-left px-5 py-3 text-[10px] font-semibold accent-text secondary-background-hover"
            >
              Restock history <ArrowRight size={14} />
            </Link>
          </div>
        </section>
      </div>
    </main>
  )
}
