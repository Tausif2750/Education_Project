import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link } from 'react-router-dom'
import AuthLayout from '../../components/auth/AuthLayout'
import Button from '../../components/ui/Button'
import { forgotPasswordSchema } from '../../auth/validation'

function ForgotPasswordPage() {
  const [sent, setSent] = useState(false)
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(forgotPasswordSchema),
  })

  return (
    <AuthLayout title="Forgot your password?" subtitle="Enter your email to request a demo reset link.">
      {sent ? (
        <div className="card p-5 text-sm text-emerald-700">
          If this account exists, reset instructions have been sent.
        </div>
      ) : (
        <form onSubmit={handleSubmit(() => setSent(true))} className="space-y-5" noValidate>
          <div className="space-y-1.5">
            <label htmlFor="email" className="block text-sm font-semibold text-slate-700">Email</label>
            <input id="email" type="email" className={`control ${errors.email ? 'control-error' : ''}`} placeholder="you@example.com" {...register('email')} />
            {errors.email && <p className="text-xs text-red-600">{errors.email.message}</p>}
          </div>
          <Button type="submit" size="lg" className="w-full">Send reset link</Button>
        </form>
      )}
      <Link to="/login" className="mt-6 block text-center text-sm font-bold text-brand-700">
        Back to login
      </Link>
    </AuthLayout>
  )
}

export default ForgotPasswordPage
