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
    <main className="flex min-h-screen items-center justify-center bg-[#f3f4ef] px-4 py-10">
      <section className="w-full max-w-md border border-[#e2e5dc] bg-[#fbfcf8] p-6 sm:p-9">
        <div className="flex h-11 w-11 items-center justify-center bg-[#344a35] text-[#e2efaa]">
          <Wrench size={20} strokeWidth={1.8} />
        </div>
        <p className="mt-7 text-[10px] font-bold uppercase tracking-[0.18em] text-[#75816f]">
          Owenstore · Motorcycle parts
        </p>
        <h1 className="mt-2 text-[28px] font-semibold tracking-tight text-[#26342b]">
          Create your account
        </h1>
        <p className="mt-2 text-[13px] leading-6 text-[#737a70]">
          Set up your Owenstore workspace.
        </p>

        <form onSubmit={submitSignUp} className="mt-7">
          <label htmlFor="sign-up-email" className="mt-4 mb-1.5 block text-[10px] font-semibold text-[#656e63]">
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
            className="h-11 w-full border border-[#dfe3da] bg-white px-3 text-[13px] text-[#29362d] outline-none focus:border-[#788c68]"
          />
          <label htmlFor="sign-up-password" className="mt-4 mb-1.5 block text-[10px] font-semibold text-[#656e63]">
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
            className="h-11 w-full border border-[#dfe3da] bg-white px-3 text-[13px] text-[#29362d] outline-none focus:border-[#788c68]"
          />
          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-4 h-11 w-full bg-[#344a35] text-[12px] font-semibold text-white transition-colors hover:bg-[#293c2b]"
          >
            {isSubmitting ? 'Creating account...' : 'Create account'}
          </button>
          {notice && (
            <p role="status" className="mt-3 text-[11px] text-[#975334]">
              {notice}
            </p>
          )}
        </form>
        <p className="mt-5 text-[11px] text-[#737a70]">
          Already have an account?{' '}
          <Link to="/" className="font-semibold text-[#344a35]">
            Sign in
          </Link>
        </p>
      </section>
      <FeedbackModal feedback={feedback} onClose={() => setFeedback(null)} />
    </main>
  )
}
