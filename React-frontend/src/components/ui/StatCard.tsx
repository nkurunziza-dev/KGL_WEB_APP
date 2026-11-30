import type { ReactNode } from 'react'

type Tone = 'emerald' | 'amber' | 'red' | 'slate'

interface StatCardProps {
  label: string
  value: string
  hint?: string
  tone?: Tone
  icon?: ReactNode
}

const tones: Record<Tone, string> = {
  emerald: 'border-emerald-600 text-emerald-700',
  amber: 'border-amber-500 text-amber-700',
  red: 'border-red-500 text-red-700',
  slate: 'border-slate-400 text-slate-700',
}

export function StatCard({ label, value, hint, tone = 'emerald', icon }: StatCardProps) {
  return (
    <div className={`rounded-xl border border-slate-200 border-l-4 bg-white p-5 ${tones[tone]}`}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p>
          <p className="mt-2 font-mono text-2xl font-bold tabular">{value}</p>
        </div>
        {icon && <div className="rounded-lg bg-slate-50 p-2 text-slate-500">{icon}</div>}
      </div>
      {hint && <p className="mt-2 text-xs text-slate-500">{hint}</p>}
    </div>
  )
}
