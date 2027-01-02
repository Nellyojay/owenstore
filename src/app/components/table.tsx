import type { ReactNode } from 'react'

export type TableColumn<Row> = {
  key: string
  label: ReactNode
  headerClassName?: string
  cellClassName?: string
  render: (row: Row, rowIndex: number) => ReactNode
}

export type TableProps<Row> = {
  rows: Row[]
  columns: TableColumn<Row>[]
  getRowKey: (row: Row, rowIndex: number) => string
  emptyMessage?: ReactNode
  wrapperClassName?: string
  tableClassName?: string
  headerClassName?: string
  rowClassName?: string | ((row: Row, rowIndex: number) => string)
  emptyRowClassName?: string
  minWidthClassName?: string
  ariaLabel?: string
}

export function Table<Row>({
  rows,
  columns,
  getRowKey,
  emptyMessage = 'No records found.',
  wrapperClassName = 'table-scroll overflow-x-auto',
  tableClassName = '',
  headerClassName = 'secondary-background text-[9px] font-semibold uppercase tracking-widest muted-text',
  rowClassName = 'app-border-top',
  emptyRowClassName = 'px-4 py-10 text-center text-[12px] secondary-text',
  minWidthClassName = '',
  ariaLabel,
}: TableProps<Row>) {
  return (
    <div className={wrapperClassName}>
      <table
        className={`w-full ${minWidthClassName} ${tableClassName} text-left`}
        aria-label={ariaLabel}
      >
        <thead className={headerClassName}>
          <tr>
            {columns.map((column) => (
              <th key={column.key} className={`px-3 py-3 ${column.headerClassName ?? ''}`}>
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIndex) => {
            const rowKey = getRowKey(row, rowIndex)
            return (
              <tr
                key={rowKey}
                className={typeof rowClassName === 'function' ? rowClassName(row, rowIndex) : rowClassName}
              >
                {columns.map((column) => (
                  <td
                    key={`${rowKey}-${column.key}`}
                    className={`px-3 py-3 ${column.cellClassName ?? ''}`}
                  >
                    {column.render(row, rowIndex)}
                  </td>
                ))}
              </tr>
            )
          })}
          {rows.length === 0 && (
            <tr>
              <td colSpan={columns.length} className={emptyRowClassName}>
                {emptyMessage}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}

export type DataTableColumn<Row> = TableColumn<Row>
export type DataTableProps<Row> = TableProps<Row>

export function DataTable<Row>(props: DataTableProps<Row>) {
  return <Table {...props} />
}