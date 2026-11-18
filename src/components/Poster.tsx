import { useState } from 'react'
import { secureUrl } from '../lib/format'

interface ImageProps {
  src: string | null | undefined
  alt: string
  /** Title shown on the fallback when there is no image. */
  label: string
  className?: string
  /** Hides the fallback title, for small thumbnails. */
  compact?: boolean
}

function Fallback({ label, small }: { label: string; small?: boolean }) {
  return (
    <div
      aria-hidden="true"
      className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-slate-800 via-slate-900 to-slate-950 p-2 text-center"
    >
      <svg viewBox="0 0 24 24" className={small ? 'h-5 w-5' : 'h-8 w-8'} fill="none" stroke="currentColor" strokeWidth="1.5">
        <rect x="3" y="5" width="18" height="12" rx="2" className="text-slate-500" />
        <path d="M8 21h8M12 17v4" className="text-slate-500" />
      </svg>
      {!small && <span className="line-clamp-3 text-xs font-medium text-slate-400">{label}</span>}
    </div>
  )
}

/** A show poster in its native 2:3 ratio, with a fallback for missing or broken images. */
export function Poster({ src, alt, label, className = '', compact = false }: ImageProps) {
  const url = secureUrl(src)
  const [failed, setFailed] = useState<string | null>(null)
  const broken = !url || failed === url

  return (
    <div className={`aspect-[2/3] overflow-hidden rounded-lg bg-slate-900 ring-1 ring-white/10 ${className}`}>
      {broken ? (
        <Fallback label={label} small={compact} />
      ) : (
        <img
          src={url}
          alt={alt}
          loading="lazy"
          decoding="async"
          onError={() => setFailed(url)}
          className="h-full w-full object-cover"
        />
      )}
    </div>
  )
}

/** An episode still in 16:9, with a fallback for missing or broken images. */
export function Still({ src, alt, label, className = '' }: ImageProps) {
  const url = secureUrl(src)
  const [failed, setFailed] = useState<string | null>(null)
  const broken = !url || failed === url

  return (
    <div className={`aspect-video overflow-hidden rounded-lg bg-slate-900 ring-1 ring-white/10 ${className}`}>
      {broken ? (
        <Fallback label={label} />
      ) : (
        <img
          src={url}
          alt={alt}
          loading="lazy"
          decoding="async"
          onError={() => setFailed(url)}
          className="h-full w-full object-cover"
        />
      )}
    </div>
  )
}
