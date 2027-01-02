import {
  Boxes,
  ClipboardList,
  Gauge,
  LogOut,
  Menu,
  PackagePlus,
  ReceiptText,
  Search,
  Tags,
  Truck,
  Wrench,
  X,
} from 'lucide-react'
import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { DATA_STORE } from '../../data/store'
import { useAuthentication } from '../providers/authentication-provider'

const navigation = [
  { to: '/overview', label: 'Overview', icon: Gauge, end: true },
  { to: '/accounts', label: 'Accounts', icon: ReceiptText },
  { to: '/inventory', label: 'Inventory', icon: Boxes },
  { to: '/products', label: 'Product search', icon: Search },
  { to: '/collections', label: 'Collections', icon: Tags },
  { to: '/suppliers', label: 'Suppliers', icon: Truck },
  { to: '/sales', label: 'Sales', icon: ClipboardList },
  { to: '/restocks', label: 'Restocks', icon: PackagePlus },
]

function NavigationLinks({ onNavigate }: { onNavigate?: () => void }) {
  return navigation.map(({ to, label, icon: Icon, end }) => (
    <NavLink
      key={to}
      to={to}
      end={end}
      onClick={onNavigate}
      className={({ isActive }) =>
        `nav-link flex min-h-10 items-center gap-3 px-3 text-[13px] font-medium transition-colors ${isActive ? 'secondary-background accent-text nav-link-active' : 'secondary-text'}`
      }
    >
      <Icon size={17} strokeWidth={1.8} />
      {label}
    </NavLink>
  ))
}

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const [logoutError, setLogoutError] = useState('')
  const navigate = useNavigate()
  const { signOut } = useAuthentication()

  async function logout() {
    setLogoutError('')
    setIsLoggingOut(true)

    try {
      const { error } = await signOut()
      if (error) throw new Error(error.message)

      localStorage.removeItem(DATA_STORE)
      navigate('/')
    } catch (error) {
      setLogoutError(
        error instanceof Error ? `Could not log out: ${error.message}` : 'Could not log out.',
      )
    } finally {
      setIsLoggingOut(false)
    }
  }

  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-60 flex-col app-border-right secondary-background px-5 py-6 lg:flex">
        <Link to="/overview" className="flex items-center gap-3 px-2">
          <span className="flex h-9 w-9 items-center justify-center light-button dark-text">
            <Wrench size={19} strokeWidth={1.8} />
          </span>
          <span>
            <span className="block text-[15px] font-bold primary-text">Owenstore</span>
            <span className="mt-0.5 block text-[9px] font-semibold uppercase tracking-[0.15em] secondary-text">
              Motorcycle parts
            </span>
          </span>
        </Link>
        <p className="mb-2 mt-10 px-3 text-[9px] font-bold uppercase tracking-[0.15em] muted-text">
          Stockroom
        </p>
        <nav className="flex flex-col gap-1">
          <NavigationLinks />
        </nav>
        <div className="mt-auto app-border-top px-3 pt-4">
          <div className="flex items-center gap-2 text-[11px] font-medium secondary-text">
            <span className="h-2 w-2 rounded-full light-button" />
            Local inventory
          </div>
          <p className="mt-2 text-[10px] leading-5 muted-text">Changes save in this browser.</p>
          <button
            type="button"
            onClick={logout}
            disabled={isLoggingOut}
            className="mt-4 inline-flex h-10 w-full items-center gap-2 app-border px-3 text-[11px] font-semibold secondary-text transition-colors secondary-background-hover disabled:cursor-wait disabled:opacity-60"
          >
            <LogOut size={15} />
            {isLoggingOut ? 'Logging out...' : 'Log out'}
          </button>
        </div>
      </aside>
      <header className="sticky top-0 z-20 flex h-14 gap-4 items-center app-border-bottom secondary-background px-4 lg:hidden">
        <button
          aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
          className="flex h-10 w-10 items-center justify-center secondary-background rounded-sm"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X size={19} strokeWidth={1.8} /> : <Menu size={19} strokeWidth={1.8} />}
        </button>
        <Link to="/overview" className="flex items-center gap-2 text-[14px] font-bold primary-text">
          <Wrench size={18} className="accent-text" /> Owenstore
        </Link>
        {menuOpen && (
          <nav className="absolute left-0 right-0 top-full app-border-bottom secondary-background p-3 shadow-sm">
            <NavigationLinks onNavigate={() => setMenuOpen(false)} />
          </nav>
        )}
      </header>
      <button
        type="button"
        onClick={logout}
        disabled={isLoggingOut}
        aria-label={isLoggingOut ? 'Logging out' : 'Log out'}
        className="fixed right-4 top-2 z-30 inline-flex h-10 items-center gap-2 app-border secondary-background px-3 text-[11px] font-semibold secondary-text transition-colors secondary-background-hover disabled:cursor-wait disabled:opacity-60 lg:hidden"
      >
        <LogOut size={15} />
        <span className="hidden sm:inline">{isLoggingOut ? 'Logging out...' : 'Log out'}</span>
      </button>
      {logoutError && (
        <p
          role="alert"
          className="fixed right-4 top-14 z-30 max-w-sm secondary-background px-3 py-2 text-[11px] accent-text lg:right-6 lg:top-16"
        >
          {logoutError}
        </p>
      )}
    </>
  )
}
