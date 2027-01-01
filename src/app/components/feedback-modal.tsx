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
      className="fixed inset-0 z-50 grid place-items-center primary-background/45 p-4"
      onClick={onClose}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="feedback-title"
        className="w-full max-w-sm app-border secondary-background p-6 shadow-xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between">
          <span
            className={`flex h-11 w-11 items-center justify-center ${isSuccess ? 'secondary-background accent-text' : 'secondary-background accent-text'}`}
          >
            {isSuccess ? <CheckCircle2 size={22} /> : <CircleX size={22} />}
          </span>
          <button
            type="button"
            aria-label="Close dialog"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center muted-text secondary-background-hover"
          >
            <X size={17} />
          </button>
        </div>
        <h2 id="feedback-title" className="mt-5 text-[17px] font-semibold primary-text">
          {isSuccess ? 'Success' : 'Action failed'}
        </h2>
        <p className="mt-2 text-[12px] leading-5 muted-text">{feedback.message}</p>
        <button
          type="button"
          autoFocus
          onClick={onClose}
          className="mt-6 h-10 w-full light-button text-[11px] font-semibold dark-text "
        >
          Done
        </button>
      </section>
    </div>
  )
}
