import type { ReactNode } from 'react'

interface StatusMessageProps {
  title: string
  children?: ReactNode
  tone?: 'neutral' | 'error'
  onRetry?: () => void
}

export function StatusMessage({ title, children, tone = 'neutral', onRetry }: StatusMessageProps) {
  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={`rounded-xl border px-5 py-6 text-center ${
        tone === 'error' ? 'border-rose-500/30 bg-rose-500/5' : 'border-white/10 bg-white/[0.02]'
      }`}
    >
      <p className={`font-semibold ${tone === 'error' ? 'text-rose-200' : 'text-slate-100'}`}>{title}</p>
      {children && <div className="mt-1.5 text-sm text-slate-400">{children}</div>}
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 rounded-lg bg-white/10 px-4 py-2 text-sm font-medium text-white transition hover:bg-white/15"
        >
          Try again
        </button>
      )}
    </div>
  )
}

export function Spinner({ label }: { label: string }) {
  return (
    <div role="status" className="flex items-center justify-center gap-3 py-10 text-sm text-slate-400">
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-slate-600 border-t-accent" aria-hidden="true" />
      {label}
    </div>
  )
}
