import { useState, type FormEvent } from 'react'
import { Eye, EyeOff, Leaf, LoaderCircle, LockKeyhole, UserRound } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Button } from '@/components/ui/Button'
import { Field, inputClass } from '@/components/ui/Field'
import { loginRequest } from '@/lib/api'
import { homePathFor } from '@/lib/permissions'
import { useAuthStore } from '@/stores/authStore'

export function LoginPage() {
  const navigate = useNavigate()
  const setToken = useAuthStore((state) => state.setToken)
  const [userName, setUserName] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitting(true)
    try {
      const token = await loginRequest({ userName, password })
      const user = setToken(token)
      toast.success('Login successfully')
      navigate(homePathFor(user.role), { replace: true })
    } catch {
      toast.error('Invalid credentials')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="grid min-h-screen lg:grid-cols-2">
        <div className="flex items-center justify-center px-4 py-10 sm:px-8">
          <div className="w-full max-w-md">
            <div className="mb-8 flex items-center gap-3">
              <span className="rounded-xl bg-emerald-700 p-2.5 text-white">
                <Leaf className="h-5 w-5" />
              </span>
              <div>
                <p className="text-lg font-bold text-slate-900">KGL</p>
                <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Stock management</p>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">Welcome back</h1>
              <p className="mt-1 text-sm text-slate-500">Sign in to manage stock, sales, and credit.</p>

              <form className="mt-6 space-y-5" onSubmit={handleSubmit}>
                <Field label="User Name" htmlFor="userName">
                  <div className="relative">
                    <UserRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      id="userName"
                      name="userName"
                      type="text"
                      autoComplete="username"
                      className={`${inputClass} pl-9`}
                      value={userName}
                      onChange={(event) => setUserName(event.target.value)}
                      required
                    />
                  </div>
                </Field>

                <Field label="Password" htmlFor="password">
                  <div className="relative">
                    <LockKeyhole className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      id="password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      className={`${inputClass} pl-9 pr-11`}
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((current) => !current)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 focus:outline-none focus:ring-4 focus:ring-slate-400/20"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </Field>

                <Button type="submit" className="w-full" disabled={submitting}>
                  {submitting ? (
                    <>
                      <LoaderCircle className="h-4 w-4 animate-spin" />
                      Signing in...
                    </>
                  ) : (
                    'Sign in'
                  )}
                </Button>
              </form>
            </div>
          </div>
        </div>

        <div className="relative hidden overflow-hidden bg-emerald-900 lg:flex lg:items-center lg:justify-center">
          <div className="absolute -left-24 -top-24 h-72 w-72 rounded-full bg-emerald-700/40 blur-3xl" />
          <div className="absolute -bottom-32 -right-20 h-96 w-96 rounded-full bg-amber-400/20 blur-3xl" />
          <div className="relative z-10 max-w-lg px-12 text-center text-white">
            <div className="mx-auto mb-8 grid h-24 w-24 place-items-center rounded-3xl border border-white/20 bg-white/10 backdrop-blur">
              <Leaf className="h-12 w-12" />
            </div>
            <h2 className="text-3xl font-bold tracking-tight">Fresh produce. Clear decisions.</h2>
            <p className="mt-4 text-sm leading-6 text-emerald-100">
              Track stock across Maganjo and Matugga, record sales, and keep credit under control.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
