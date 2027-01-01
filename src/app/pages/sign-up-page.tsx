import { useState, type FormEvent } from 'react'
import { Wrench } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuthentication } from '../providers/authentication-provider'
import { FeedbackModal } from '../components/feedback-modal'
import type { AppFeedback } from '../types'

export function SignUpPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [notice, setNotice] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [feedback, setFeedback] = useState<AppFeedback | null>(null)
  const { signUp } = useAuthentication()

  async function submitSignUp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setNotice('')
    setIsSubmitting(true)

    try {
      const { error, needsEmailConfirmation } = await signUp(
        email,
        password
      )
      if (error) {
        setNotice(error.message)
        return
      }
      if (needsEmailConfirmation) {
        setFeedback({
          type: 'success',
          message: 'Check your email from Supabase for a confirmation link, then return to sign in.',
        })
        return
      }
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Unable to create your account.')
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
          Create your account
        </h1>
        <p className="mt-2 text-[13px] leading-6 muted-text">
          Set up your Owenstore workspace.
        </p>

        <form onSubmit={submitSignUp} className="mt-7">
          <label htmlFor="sign-up-email" className="mt-4 mb-1.5 block text-[10px] font-semibold secondary-text">
            Email
          </label>
          <input
            id="sign-up-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="h-11 w-full app-border secondary-background px-3 text-[13px] primary-text outline-none focus:border-[var(--light-button)]"
          />
          <label htmlFor="sign-up-password" className="mt-4 mb-1.5 block text-[10px] font-semibold secondary-text">
            Password
          </label>
          <input
            id="sign-up-password"
            name="password"
            type="password"
            autoComplete="new-password"
            minLength={6}
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="h-11 w-full app-border secondary-background px-3 text-[13px] primary-text outline-none focus:border-[var(--light-button)]"
          />
          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-4 h-11 w-full light-button text-[12px] font-semibold dark-text transition-colors "
          >
            {isSubmitting ? 'Creating account...' : 'Create account'}
          </button>
          {notice && (
            <p role="status" className="mt-3 text-[11px] accent-text">
              {notice}
            </p>
          )}
        </form>
        <p className="mt-5 text-[11px] muted-text">
          Already have an account?{' '}
          <Link to="/" className="font-semibold accent-text">
            Sign in
          </Link>
        </p>
      </section>
      <FeedbackModal feedback={feedback} onClose={() => setFeedback(null)} />
    </main>
  )
}
