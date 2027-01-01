import { useState, type FormEvent } from 'react'
import { Wrench } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuthentication } from '../providers/authentication-provider'

export function LoginPage() {
  const [notice, setNotice] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const navigate = useNavigate()
  const { signIn } = useAuthentication()

  async function submitLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!email || !password) {
      setNotice('Please enter your email and password.')
      return
    }

    setNotice('')
    setIsSubmitting(true)
    try {
      const { error } = await signIn(email, password)

      if (error) {
        setNotice(error.message)
        return
      }

      navigate('/overview')
    } catch (error) {
      setNotice(
        error instanceof Error ? error.message : 'Unable to sign in. Please try again.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center primary-background px-4 py-10">
      <section className="w-full max-w-md app-border secondary-background p-6 sm:p-9">
        <div className="flex h-11 w-11 items-center justify-center light-button dark-text">
          <Wrench size={20} strokeWidth={1.8} />
        </div>
        <p className="mt-7 text-[10px] font-bold uppercase tracking-[0.18em] secondary-text">
          Owenstore · Motorcycle parts
        </p>
        <h1 className="mt-2 text-[28px] font-semibold tracking-tight primary-text">
          Welcome to Owenstore
        </h1>
        <p className="mt-2 text-[13px] leading-6 muted-text">
          Your stockroom, sales, and parts—organized in one place.
        </p>
        <p className="mt-1 text-[13px] leading-6 muted-text">
          Enter your account details to continue.
        </p>

        <form onSubmit={submitLogin} className="mt-7">
          <label htmlFor="login-email" className="mb-1.5 block text-[10px] font-semibold secondary-text">
            Email
          </label>
          <input
            id="login-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => {
              setEmail(event.target.value)
              setNotice('')
            }}
            className="h-11 w-full app-border secondary-background px-3 text-[13px] primary-text outline-none focus:border-[var(--light-button)]"
          />
          <label htmlFor="login-password" className="mb-1.5 block text-[10px] font-semibold secondary-text">
            Password
          </label>
          <input
            id="login-password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => {
              setPassword(event.target.value)
              setNotice('')
            }}
            className="mt-1 h-11 w-full app-border secondary-background px-3 text-[13px] primary-text outline-none focus:border-[var(--light-button)]"
          />
          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-4 h-11 w-full light-button text-[12px] font-semibold dark-text transition-colors "
          >
            {isSubmitting ? 'Signing in...' : 'Sign in'}
          </button>
          {notice && (
            <p role="status" className="mt-3 text-[11px] accent-text">
              {notice}
            </p>
          )}
        </form>
        <p className="mt-5 text-[11px] muted-text">
          Need an account?{' '}
          <Link to="/sign-up" className="font-semibold accent-text">
            Create one
          </Link>
        </p>
      </section>
    </main>
  )
}
