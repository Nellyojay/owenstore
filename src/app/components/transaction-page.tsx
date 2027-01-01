import type { ReactNode } from 'react'

export { DataTable } from './table'
export type { DataTableColumn, DataTableProps } from './table'

type TransactionPageLayoutProps = {
  eyebrow: string
  title: string
  description: string
  formTitle: string
  formDescription: string
  formContent: ReactNode
  historyTitle: string
  historySummary: ReactNode
  historyIcon: ReactNode
  historyContent: ReactNode
}

export function TransactionPageLayout({
  eyebrow,
  title,
  description,
  formTitle,
  formDescription,
  formContent,
  historyTitle,
  historySummary,
  historyIcon,
  historyContent,
}: TransactionPageLayoutProps) {
  return (
    <main className="mx-auto max-w-360 px-4 py-7 sm:px-7 sm:py-9 lg:px-10">
      <div>
        <p className="text-[10px] font-bold uppercase tracking-[0.16em] secondary-text">
          {eyebrow}
        </p>
        <h1 className="mt-1 text-[27px] font-semibold tracking-tight primary-text sm:text-[32px]">
          {title}
        </h1>
        <p className="mt-1 text-[13px] muted-text">{description}</p>
      </div>

      <div className="mt-6 grid items-start gap-5 xl:grid-cols-[minmax(300px,0.78fr)_minmax(0,1.5fr)]">
        <section className="min-w-0 app-border secondary-background">
          <div className="app-border-bottom px-4 py-4">
            <h2 className="text-[14px] font-semibold primary-text">{formTitle}</h2>
            <p className="mt-1 text-[11px] muted-text">{formDescription}</p>
          </div>
          {formContent}
        </section>

        <section className="min-w-0 app-border secondary-background">
          <div className="flex items-center justify-between app-border-bottom px-4 py-4 sm:px-5">
            <div>
              <h2 className="text-[14px] font-semibold primary-text">{historyTitle}</h2>
              <p className="mt-1 text-[11px] muted-text">{historySummary}</p>
            </div>
            {historyIcon}
          </div>
          {historyContent}
        </section>
      </div>
    </main>
  )
}
