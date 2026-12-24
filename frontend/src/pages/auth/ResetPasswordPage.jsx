import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link } from 'react-router-dom'
import AuthLayout from '../../components/auth/AuthLayout'
import PasswordField from '../../components/auth/PasswordField'
import Button from '../../components/ui/Button'
import { resetPasswordSchema } from '../../auth/validation'

function ResetPasswordPage() {
  const [reset, setReset] = useState(false)
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(resetPasswordSchema),
  })

  return (
    <AuthLayout title="Reset password" subtitle="Choose a new password for your EduManage account.">
      {reset ? (
        <div className="space-y-5 text-center">
          <div className="card p-5 text-sm font-semibold text-emerald-700">
            Your demo password has been reset.
          </div>
          <Link to="/login"><Button size="lg" className="w-full">Return to login</Button></Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit(() => setReset(true))} className="space-y-5" noValidate>
          <PasswordField id="password" error={errors.password} register={register('password')} />
          <PasswordField
            id="confirmPassword"
            label="Confirm password"
            error={errors.confirmPassword}
            register={register('confirmPassword')}
          />
          <Button type="submit" size="lg" className="w-full">Reset password</Button>
        </form>
      )}
    </AuthLayout>
  )
}

export default ResetPasswordPage
