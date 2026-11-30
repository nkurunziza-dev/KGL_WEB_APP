import type { ReactNode } from 'react'

type Tone = 'emerald' | 'success' | 'amber' | 'warning' | 'red' | 'danger' | 'dark' | 'slate'

interface BadgeProps {
  tone?: Tone
  children: ReactNode
}

const tones: Record<Tone, string> = {
  emerald: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  success: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  amber: 'bg-amber-50 text-amber-800 ring-amber-300',
  warning: 'bg-amber-50 text-amber-800 ring-amber-300',
  red: 'bg-red-50 text-red-700 ring-red-200',
  danger: 'bg-red-50 text-red-700 ring-red-200',
  dark: 'bg-slate-900 text-white ring-slate-900',
  slate: 'bg-slate-100 text-slate-600 ring-slate-200',
}

export function Badge({ tone = 'slate', children }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${tones[tone]}`}
    >
      {children}
    </span>
  )
}
