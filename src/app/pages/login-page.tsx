import { useState, type FormEvent } from 'react'
import { Wrench } from 'lucide-react'

export function LoginPage() {
  const [notice, setNotice] = useState('')

  function submitLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setNotice('Password sign-in is not configured yet.')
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
          Welcome to Owenstore
        </h1>
        <p className="mt-2 text-[13px] leading-6 text-[#737a70]">
          Your stockroom, sales, and parts—organized in one place.
        </p>
        <p className="mt-1 text-[13px] leading-6 text-[#737a70]">
          Enter your password to continue.
        </p>

        <form onSubmit={submitLogin} className="mt-7">
          <label htmlFor="login-password" className="mb-1.5 block text-[10px] font-semibold text-[#656e63]">
            Password
          </label>
          <input
            id="login-password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            onChange={() => setNotice('')}
            className="h-11 w-full border border-[#dfe3da] bg-white px-3 text-[13px] text-[#29362d] outline-none focus:border-[#788c68]"
          />
          <button
            type="submit"
            className="mt-4 h-11 w-full bg-[#344a35] text-[12px] font-semibold text-white transition-colors hover:bg-[#293c2b]"
          >
            Sign in
          </button>
          {notice && (
            <p role="status" className="mt-3 text-[11px] text-[#975334]">
              {notice}
            </p>
          )}
        </form>
      </section>
    </main>
  )
}
