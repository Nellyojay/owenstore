import { Link } from 'react-router-dom'
import { Wrench } from 'lucide-react'

export function WelcomePage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f3f4ef] px-4 py-10">
      <section className="w-full max-w-md border border-[#e2e5dc] bg-[#fbfcf8] p-6 text-center sm:p-9">
        <div className="mx-auto flex h-11 w-11 items-center justify-center bg-[#344a35] text-[#e2efaa]">
          <Wrench size={20} strokeWidth={1.8} />
        </div>
        <p className="mt-7 text-[10px] font-bold uppercase tracking-[0.18em] text-[#75816f]">
          Owenstore · Motorcycle parts
        </p>
        <h1 className="mt-2 text-[28px] font-semibold tracking-tight text-[#26342b]">
          Welcome to Owenstore
        </h1>
        <p className="mt-3 text-[13px] leading-6 text-[#737a70]">
          Your account is ready. Continue to set up and manage your stockroom.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex h-11 w-full items-center justify-center bg-[#344a35] text-[12px] font-semibold text-white transition-colors hover:bg-[#293c2b]"
        >
          Get started
        </Link>
      </section>
    </main>
  )
}
