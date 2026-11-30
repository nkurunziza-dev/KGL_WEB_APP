import { useEffect, useState, type FormEvent } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Loader2, ShoppingCart } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Field, inputClass } from '@/components/ui/Field'
import { ErrorState } from '@/components/ui/Loading'
import { PageHeader } from '@/components/ui/PageHeader'
import { createSale, fetchCashProduce } from '@/lib/api'
import { formatMoney, nowTime, toNumber, todayIso } from '@/lib/format'
import { BRANCHES } from '@/lib/permissions'
import { useAuthStore } from '@/stores/authStore'
import type { ProduceLookup, SalePayload } from '@/types'

interface FormState {
  produceName: string
  tonnage: string
  buyerName: string
  salesAgent: string
  dateOfSale: string
  timePurchaseMade: string
  branch: string
}

export function SalesPage() {
  const queryClient = useQueryClient()
  const user = useAuthStore((state) => state.user)
  const [form, setForm] = useState<FormState>(() => ({
    produceName: '',
    tonnage: '',
    buyerName: '',
    salesAgent: user?.name ?? '',
    dateOfSale: todayIso(),
    timePurchaseMade: nowTime(),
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

    fetchCashProduce(form.branch, form.produceName)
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
  const amountPaid = tonnage * unitPrice
  const oversell = tonnage > availableStock

  const mutation = useMutation({
    mutationFn: (payload: SalePayload) => createSale(payload),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['stocks'] }),
        queryClient.invalidateQueries({ queryKey: ['sales'] }),
        queryClient.invalidateQueries({ queryKey: ['credit-sales'] }),
      ])
      toast.success('Sale completed!')
      setForm((current) => ({ ...current, produceName: '', tonnage: '', buyerName: '' }))
      setUnitPrice(0)
      setAvailableStock(0)
      setLookupError('')
    },
    onError: (error) => {
      toast.error(error.message || 'Unable to complete sale')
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

    const payload: SalePayload = {
      produceName: form.produceName.trim().toLowerCase(),
      tonnage,
      amountPaid,
      buyerName: form.buyerName,
      salesAgent: form.salesAgent,
      dateOfSale: form.dateOfSale,
      timePurchaseMade: form.timePurchaseMade,
      branch: form.branch.trim(),
    }

    mutation.mutate(payload)
  }

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader title="Record Sale" subtitle="Record a cash sale and update branch stock." />
      <Card title="Cash sale details" description="Select produce from your branch stock to load the current price.">
        {lookupError && (
          <div className="mb-5">
            <ErrorState message={lookupError} />
          </div>
        )}
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Produce name" htmlFor="produceName" hint="Prices and stock are loaded from your branch.">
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

            <Field label="Amount paid" htmlFor="amountPaid">
              <input id="amountPaid" type="number" className={inputClass} value={amountPaid} readOnly />
            </Field>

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

            <Field label="Sales agent" htmlFor="salesAgent">
              <input id="salesAgent" className={inputClass} value={form.salesAgent} readOnly />
            </Field>

            <Field label="Date of sale" htmlFor="dateOfSale">
              <input
                id="dateOfSale"
                type="date"
                className={inputClass}
                value={form.dateOfSale}
                onChange={(event) => update('dateOfSale', event.target.value)}
                required
              />
            </Field>

            <Field label="Time purchase made" htmlFor="timePurchaseMade">
              <input
                id="timePurchaseMade"
                type="time"
                className={inputClass}
                value={form.timePurchaseMade}
                onChange={(event) => update('timePurchaseMade', event.target.value)}
                required
              />
            </Field>
          </div>

          <div className="flex justify-end border-t border-slate-200 pt-5">
            <Button type="submit" disabled={mutation.isPending || oversell}>
              {mutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <ShoppingCart className="h-4 w-4" />
              )}
              {mutation.isPending ? 'Recording...' : 'Record Sale'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  )
}
