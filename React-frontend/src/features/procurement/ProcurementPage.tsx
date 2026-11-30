import { useState, type FormEvent } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Loader2, PackagePlus } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Field, inputClass } from '@/components/ui/Field'
import { PageHeader } from '@/components/ui/PageHeader'
import { createProcurement } from '@/lib/api'
import { formatMoney, nowTime, toNumber, todayIso } from '@/lib/format'
import { BRANCHES, PRODUCE_TYPES } from '@/lib/permissions'
import { useAuthStore } from '@/stores/authStore'
import type { ProcurementPayload } from '@/types'

interface FormState {
  produceName: string
  produceType: string
  date: string
  time: string
  tonnage: string
  cost: string
  sellingPrice: string
  dealerName: string
  contact: string
  branch: string
}

export function ProcurementPage() {
  const queryClient = useQueryClient()
  const user = useAuthStore((state) => state.user)
  const [form, setForm] = useState<FormState>(() => ({
    produceName: '',
    produceType: '',
    date: todayIso(),
    time: nowTime(),
    tonnage: '',
    cost: '',
    sellingPrice: '',
    dealerName: '',
    contact: '',
    branch: user?.branch ?? '',
  }))

  const mutation = useMutation({
    mutationFn: (payload: ProcurementPayload) => createProcurement(payload),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['stocks'] }),
        queryClient.invalidateQueries({ queryKey: ['procurements'] }),
      ])
      toast.success('New Procurement Created Successful')
      setForm({
        produceName: '',
        produceType: '',
        date: '',
        time: '',
        tonnage: '',
        cost: '',
        sellingPrice: '',
        dealerName: '',
        contact: '',
        branch: '',
      })
    },
    onError: (error) => {
      toast.error(error.message || 'Unable to create procurement')
    },
  })

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }))
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const payload: ProcurementPayload = {
      produceName: form.produceName.trim(),
      produceType: form.produceType,
      date: form.date,
      time: form.time,
      tonnage: toNumber(form.tonnage),
      cost: toNumber(form.cost),
      sellingPrice: toNumber(form.sellingPrice),
      dealerName: form.dealerName,
      contact: form.contact,
      branch: form.branch.trim(),
    }

    mutation.mutate(payload)
  }

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader title="Record Procurement" subtitle="Add newly purchased produce to branch stock." />
      <Card title="Procurement details" description="Record the source, quantity, costs, and selling price.">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Produce name" htmlFor="produceName">
              <input
                id="produceName"
                className={inputClass}
                value={form.produceName}
                onChange={(event) => update('produceName', event.target.value)}
                placeholder="e.g. Maize"
                autoComplete="off"
                required
              />
            </Field>

            <Field label="Produce type" htmlFor="produceType">
              <select
                id="produceType"
                className={inputClass}
                value={form.produceType}
                onChange={(event) => update('produceType', event.target.value)}
                required
              >
                <option value="">Select produce type</option>
                {PRODUCE_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Date" htmlFor="date">
              <input
                id="date"
                type="date"
                className={inputClass}
                value={form.date}
                onChange={(event) => update('date', event.target.value)}
                required
              />
            </Field>

            <Field label="Time" htmlFor="time">
              <input
                id="time"
                type="time"
                className={inputClass}
                value={form.time}
                onChange={(event) => update('time', event.target.value)}
                required
              />
            </Field>

            <Field label="Tonnage (kg)" htmlFor="tonnage">
              <input
                id="tonnage"
                type="number"
                min="0"
                step="any"
                className={inputClass}
                value={form.tonnage}
                onChange={(event) => update('tonnage', event.target.value)}
                placeholder="0"
                required
              />
            </Field>

            <Field label="Branch" htmlFor="branch">
              <select id="branch" className={inputClass} value={form.branch} disabled>
                <option value="">Select branch</option>
                {BRANCHES.map((branch) => (
                  <option key={branch} value={branch}>
                    {branch}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Cost" htmlFor="cost">
              <input
                id="cost"
                type="number"
                min="0"
                step="any"
                className={inputClass}
                value={form.cost}
                onChange={(event) => update('cost', event.target.value)}
                placeholder="0"
                required
              />
            </Field>

            <Field
              label="Selling price"
              htmlFor="sellingPrice"
              hint={
                <span>
                  Cost: <strong className="text-slate-800">{formatMoney(toNumber(form.cost))}</strong>
                </span>
              }
            >
              <input
                id="sellingPrice"
                type="number"
                min="0"
                step="any"
                className={inputClass}
                value={form.sellingPrice}
                onChange={(event) => update('sellingPrice', event.target.value)}
                placeholder="0"
                required
              />
            </Field>

            <Field label="Dealer name" htmlFor="dealerName">
              <input
                id="dealerName"
                className={inputClass}
                value={form.dealerName}
                onChange={(event) => update('dealerName', event.target.value)}
                placeholder="Dealer full name"
                required
              />
            </Field>

            <Field label="Contact" htmlFor="contact">
              <input
                id="contact"
                className={inputClass}
                value={form.contact}
                onChange={(event) => update('contact', event.target.value)}
                placeholder="Phone number"
                required
              />
            </Field>
          </div>

          <div className="flex justify-end border-t border-slate-200 pt-5">
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <PackagePlus className="h-4 w-4" />
              )}
              {mutation.isPending ? 'Creating...' : 'Create Procurement'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  )
}
