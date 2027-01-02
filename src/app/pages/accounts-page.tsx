import { useMemo, useState, type ReactNode } from 'react'
import { ArrowUpRight, Package, ShoppingCart, Warehouse } from 'lucide-react'
import { useOutletContext } from 'react-router-dom'
import { Table } from '../components/table'
import { formatAmount, todayISO } from '../constants/format'
import type { AppOutletContext } from '../types'

type AccountRow = {
  itemId: string
  itemName: string
  sku: string
  purchasedQuantity: number
  buyingAmount: number
  soldQuantity: number
  sellingAmount: number
  soldCostAmount: number
  profit: number
}

export function AccountsPage() {
  const { restocks, sales, inventory } = useOutletContext<AppOutletContext>()
  const [selectedMonth, setSelectedMonth] = useState(todayISO().slice(0, 7))

  const rows = useMemo<AccountRow[]>(() => {
    const accountRows = new Map<string, AccountRow>()
    const getRow = (itemId: string, itemName: string, sku: string) => {
      const existing = accountRows.get(itemId)
      if (existing) return existing

      const row: AccountRow = {
        itemId,
        itemName,
        sku,
        purchasedQuantity: 0,
        buyingAmount: 0,
        soldQuantity: 0,
        sellingAmount: 0,
        soldCostAmount: 0,
        profit: 0,
      }
      accountRows.set(itemId, row)
      return row
    }

    restocks
      .filter((purchase) => purchase.date.slice(0, 7) === selectedMonth)
      .forEach((purchase) => {
        const row = getRow(purchase.itemId, purchase.itemName, purchase.sku)
        row.purchasedQuantity += purchase.quantity
        row.buyingAmount += purchase.totalPrice
      })

    sales
      .filter((sale) => sale.date.slice(0, 7) === selectedMonth)
      .forEach((sale) => {
        const row = getRow(sale.itemId, sale.itemName, sale.sku)
        row.soldQuantity += sale.quantity
        row.sellingAmount += sale.totalPrice
        row.soldCostAmount += sale.quantity * sale.unitCost
      })

    return Array.from(accountRows.values()).map((row) => ({
      ...row,
      profit: row.sellingAmount - row.soldCostAmount,
    }))
  }, [restocks, sales, selectedMonth])

  const totals = rows.reduce(
    (summary, row) => {
      summary.purchasedQuantity += row.purchasedQuantity
      summary.buyingAmount += row.buyingAmount
      summary.soldQuantity += row.soldQuantity
      summary.sellingAmount += row.sellingAmount
      summary.soldCostAmount += row.soldCostAmount
      summary.profit += row.profit
      return summary
    },
    {
      partsInStock: 0,
      purchasedQuantity: 0,
      buyingAmount: 0,
      soldQuantity: 0,
      sellingAmount: 0,
      soldCostAmount: 0,
      profit: 0,
    },
  )
  const stockValue = inventory.reduce((total, item) => total + item.stock * item.unitCost, 0)

  return (
    <main className="mx-auto max-w-4xl px-4 py-7 sm:px-7 sm:py-9 lg:px-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] secondary-text">
            Accounts
          </p>
          <h1 className="mt-1 text-[27px] font-semibold tracking-tight primary-text sm:text-[32px]">
            Statistical summary
          </h1>
        </div>
        <label className="flex items-center gap-3 text-[10px] font-semibold secondary-text">
          Month
          <input
            type="month"
            value={selectedMonth}
            onChange={(event) => setSelectedMonth(event.target.value)}
            className="h-10 app-border secondary-background px-3 text-[12px] primary-text outline-none"
          />
        </label>
      </div>

      <section className="mt-6 app-border secondary-background p-4 sm:p-6">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-[17px] font-semibold primary-text sm:text-[20px]">
            Business overview
          </h2>
          <span className="text-[10px] font-semibold accent-text">Live summary</span>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-4">
          <OverviewCard
            icon={<Package size={22} />}
            label="Purchases"
            value={formatAmount(totals.buyingAmount)}
            detail="Total purchase cost"
          />
          <OverviewCard
            icon={<ShoppingCart size={22} />}
            label="Sales"
            value={formatAmount(totals.sellingAmount)}
            detail="Revenue generated"
          />
          <OverviewCard
            icon={<Warehouse size={22} />}
            label="Stock value"
            value={formatAmount(stockValue)}
            detail="Current inventory cost"
            secondaryDetail="Items in stock"
          />
          <OverviewCard
            icon={<ArrowUpRight size={22} />}
            label="Gross profit"
            value={formatAmount(totals.profit)}
            detail="Sales less cost of goods sold"
            emphasized
          />
        </div>
      </section>

      <section className="mt-6 app-border secondary-background">
        <div className="app-border-bottom px-4 py-4">
          <h2 className="text-[14px] font-semibold primary-text">Monthly inflows and outflows</h2>
          <p className="mt-1 text-[11px] muted-text">
            Purchases and sales for the selected month
          </p>
        </div>
        <Table
          rows={rows}
          getRowKey={(row) => row.itemId}
          minWidthClassName="min-w-230"
          emptyMessage="No purchases or sales for this month."
          columns={[
            {
              key: 'part',
              label: 'Part',
              headerClassName: 'px-4',
              cellClassName: 'px-4',
              render: (row) => (
                <>
                  <p className="text-[12px] font-medium primary-text">{row.itemName}</p>
                  <p className="mt-1 text-[10px] muted-text">{row.sku}</p>
                </>
              ),
            },
            {
              key: 'purchased',
              label: 'Parts purchased',
              headerClassName: 'text-right',
              cellClassName: 'text-right text-[11px] tabular-nums primary-text',
              render: (row) => row.purchasedQuantity,
            },
            {
              key: 'buying',
              label: 'Buying amount',
              headerClassName: 'text-right',
              cellClassName: 'text-right text-[11px] tabular-nums muted-text',
              render: (row) => formatAmount(row.buyingAmount),
            },
            {
              key: 'sold',
              label: 'Parts sold',
              headerClassName: 'text-right',
              cellClassName: 'text-right text-[11px] tabular-nums primary-text',
              render: (row) => row.soldQuantity,
            },
            {
              key: 'selling',
              label: 'Selling amount',
              headerClassName: 'px-4 text-right',
              cellClassName: 'px-4 text-right text-[11px] tabular-nums muted-text',
              render: (row) => formatAmount(row.sellingAmount),
            },
            {
              key: 'profit',
              label: 'Profit',
              headerClassName: 'px-4 text-right',
              cellClassName: 'px-4 text-right text-[11px] font-semibold tabular-nums accent-text',
              render: (row) => formatAmount(row.profit),
            },
          ]}
        />
      </section>
    </main>
  )
}

function OverviewCard({
  icon,
  label,
  value,
  detail,
  secondaryDetail,
  emphasized = false,
}: {
  icon: ReactNode
  label: string
  value: string
  detail: string
  secondaryDetail?: string
  emphasized?: boolean
}) {
  return (
    <div className="app-border secondary-background p-4 sm:p-5">
      <div className="flex items-start justify-between gap-2">
        <span className="muted-text">{icon}</span>
        <p className="text-right text-[11px] font-medium secondary-text sm:text-[13px]">{label}</p>
      </div>
      <p className={`mt-4 text-[22px] font-semibold tracking-tight tabular-nums sm:text-[28px] ${emphasized ? 'accent-text' : 'primary-text'}`}>
        {value}
      </p>
      <p className="mt-3 text-[11px] muted-text">{detail}</p>
      {secondaryDetail && <p className="mt-1 text-[11px] muted-text">{secondaryDetail}</p>}
    </div>
  )
}
