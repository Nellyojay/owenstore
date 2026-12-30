import { CheckCircle2, CircleX, X } from 'lucide-react'
import type { AppFeedback } from '../types'

type FeedbackModalProps = {
  feedback: AppFeedback | null
  onClose: () => void
}

export function FeedbackModal({ feedback, onClose }: FeedbackModalProps) {
  if (!feedback) return null

  const isSuccess = feedback.type === 'success'

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-[#17231b]/45 p-4"
      onClick={onClose}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="feedback-title"
        className="w-full max-w-sm border border-[#e2e5dc] bg-[#fbfcf8] p-6 shadow-xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between">
          <span
            className={`flex h-11 w-11 items-center justify-center ${isSuccess ? 'bg-[#edf3e8] text-[#526b45]' : 'bg-[#fbf0ea] text-[#a85c39]'}`}
          >
            {isSuccess ? <CheckCircle2 size={22} /> : <CircleX size={22} />}
          </span>
          <button
            type="button"
            aria-label="Close dialog"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center text-[#737a70] hover:bg-[#f0f1ec]"
          >
            <X size={17} />
          </button>
        </div>
        <h2 id="feedback-title" className="mt-5 text-[17px] font-semibold text-[#29362d]">
          {isSuccess ? 'Success' : 'Action failed'}
        </h2>
        <p className="mt-2 text-[12px] leading-5 text-[#737a70]">{feedback.message}</p>
        <button
          type="button"
          autoFocus
          onClick={onClose}
          className="mt-6 h-10 w-full bg-[#344a35] text-[11px] font-semibold text-white hover:bg-[#293c2b]"
        >
          Done
        </button>
      </section>
    </div>
  )
}
