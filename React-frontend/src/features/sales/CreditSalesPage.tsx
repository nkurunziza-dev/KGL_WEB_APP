import { useEffect, useState, type FormEvent } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { CreditCard, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Field, inputClass } from '@/components/ui/Field'
import { ErrorState } from '@/components/ui/Loading'
import { PageHeader } from '@/components/ui/PageHeader'
import { createCreditSale, fetchCreditProduce } from '@/lib/api'
import { formatMoney, nowTime, toNumber, todayIso } from '@/lib/format'
import { BRANCHES } from '@/lib/permissions'
import { useAuthStore } from '@/stores/authStore'
import type { CreditSalePayload, ProduceLookup } from '@/types'

interface FormState {
  buyerName: string
  nationalId: string
  location: string
  contact: string
  produceName: string
  tonnage: string
  dispatchDate: string
  time: string
  dueDate: string
  salesAgent: string
  branch: string
}

export function CreditSalesPage() {
  const queryClient = useQueryClient()
  const user = useAuthStore((state) => state.user)
  const [form, setForm] = useState<FormState>(() => ({
    buyerName: '',
    nationalId: '',
    location: '',
    contact: '',
    produceName: '',
    tonnage: '',
    dispatchDate: todayIso(),
    time: nowTime(),
    dueDate: '',
    salesAgent: user?.name ?? '',
    branch: user?.branch ?? '',
  }))
  const [unitPrice, setUnitPrice] = useState(0)
  const [availableStock, setAvailableStock] = useState(0)
  const [lookupError, setLookupError] = useState('')

  useEffect(() => {
    if (!form.branch.trim() || !form.produceName.trim()) {
      setUnitPrice(0)
      setAvailableStock(0)
      setLookupError('')
      return
    }

    let active = true
    setLookupError('')

    fetchCreditProduce(form.branch, form.produceName)
      .then((produce: ProduceLookup) => {
        if (!active) return
        setUnitPrice(toNumber(produce.sellingPrice))
        setAvailableStock(toNumber(produce.tonnage))
      })
      .catch(() => {
        if (!active) return
        setUnitPrice(0)
        setAvailableStock(0)
        setLookupError('Produce not found in this branch')
      })

    return () => {
      active = false
    }
  }, [form.branch, form.produceName])

  const tonnage = toNumber(form.tonnage)
  const amountDue = tonnage * unitPrice
  const oversell = tonnage > availableStock

  const mutation = useMutation({
    mutationFn: (payload: CreditSalePayload) => createCreditSale(payload),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['stocks'] }),
        queryClient.invalidateQueries({ queryKey: ['credit-sales'] }),
      ])
      toast.success('Sale completed and stock updated!')
      setForm((current) => ({
        ...current,
        buyerName: '',
        nationalId: '',
        location: '',
        contact: '',
        produceName: '',
        tonnage: '',
        dueDate: '',
      }))
      setUnitPrice(0)
      setAvailableStock(0)
      setLookupError('')
    },
    onError: (error) => {
      toast.error(error.message || 'Unable to complete credit sale')
    },
  })

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }))
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (oversell) {
      toast.error(`Only ${availableStock}kg available!`)
      return
    }

    const payload: CreditSalePayload = {
      buyerName: form.buyerName,
      nationalId: form.nationalId,
      location: form.location,
      contact: form.contact,
      produceName: form.produceName,
      tonnage,
      dispatchDate: form.dispatchDate,
      time: form.time,
      amountDue,
      dueDate: form.dueDate,
      salesAgent: form.salesAgent,
      branch: form.branch.trim(),
    }

    mutation.mutate(payload)
  }

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader title="Record Credit Sale" subtitle="Dispatch produce now and record the amount due." />
      <Card title="Credit sale details" description="Buyer details and payment terms for this credit sale.">
        {lookupError && (
          <div className="mb-5">
            <ErrorState message={lookupError} />
          </div>
        )}
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Buyer name" htmlFor="buyerName">
              <input
                id="buyerName"
                className={inputClass}
                value={form.buyerName}
                onChange={(event) => update('buyerName', event.target.value)}
                placeholder="Buyer full name"
                required
              />
            </Field>

            <Field label="National ID" htmlFor="nationalId">
              <input
                id="nationalId"
                className={inputClass}
                value={form.nationalId}
                onChange={(event) => update('nationalId', event.target.value)}
                placeholder="National ID number"
                required
              />
            </Field>

            <Field label="Location" htmlFor="location">
              <input
                id="location"
                className={inputClass}
                value={form.location}
                onChange={(event) => update('location', event.target.value)}
                placeholder="Buyer location"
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

            <Field label="Produce name" htmlFor="produceName" hint="Stock is looked up using the exact name entered.">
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

            <Field
              label="Tonnage (kg)"
              htmlFor="tonnage"
              hint={
                <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span>
                    Unit price: <strong className="text-slate-800">{formatMoney(unitPrice)}</strong>
                  </span>
                  <span>
                    Available stock:{' '}
                    <strong className={oversell ? 'text-red-600' : 'text-slate-800'}>
                      {availableStock.toLocaleString()} kg
                    </strong>
                  </span>
                </span>
              }
            >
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

            <Field label="Amount due" htmlFor="amountDue">
              <input id="amountDue" type="number" className={inputClass} value={amountDue} readOnly />
            </Field>

            <Field label="Dispatch date" htmlFor="dispatchDate">
              <input
                id="dispatchDate"
                type="date"
                className={inputClass}
                value={form.dispatchDate}
                onChange={(event) => update('dispatchDate', event.target.value)}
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

            <Field label="Due date" htmlFor="dueDate">
              <input
                id="dueDate"
                type="date"
                className={inputClass}
                value={form.dueDate}
                onChange={(event) => update('dueDate', event.target.value)}
                required
              />
            </Field>

            <Field label="Sales agent" htmlFor="salesAgent">
              <input id="salesAgent" className={inputClass} value={form.salesAgent} readOnly />
            </Field>
          </div>

          <div className="flex justify-end border-t border-slate-200 pt-5">
            <Button type="submit" disabled={mutation.isPending || oversell}>
              {mutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <CreditCard className="h-4 w-4" />
              )}
              {mutation.isPending ? 'Recording...' : 'Record Credit Sale'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  )
}
