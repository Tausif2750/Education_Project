import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useNavigate } from 'react-router-dom'
import AuthLayout from '../../components/auth/AuthLayout'
import PasswordField from '../../components/auth/PasswordField'
import Button from '../../components/ui/Button'
import { studentRegistrationSchema } from '../../auth/validation'
import { useAuth } from '../../auth/AuthContext'
import toast from 'react-hot-toast'

function RegisterPage() {
  const navigate = useNavigate()
  const { registerStudent } = useAuth()
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(studentRegistrationSchema),
  })

  const onSubmit = async (values) => {
    try {
      await registerStudent(values)
      navigate('/student/dashboard')
    } catch (error) {
      toast.error(error.message || 'Unable to create the account')
    }
  }

  return (
    <AuthLayout title="Create student account" subtitle="Join EduManage and start building your future.">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        {[
          ['fullName', 'Full name', 'text', 'Alex Morgan'],
          ['email', 'Email', 'email', 'alex@example.com'],
          ['phone', 'Phone', 'tel', '+1 555 123 4567'],
        ].map(([name, label, type, placeholder]) => (
          <div key={name} className="space-y-1.5">
            <label htmlFor={name} className="block text-sm font-semibold text-slate-700">{label}</label>
            <input
              id={name}
              type={type}
              placeholder={placeholder}
              className={`control ${errors[name] ? 'control-error' : ''}`}
              {...register(name)}
            />
            {errors[name] && <p className="text-xs text-red-600">{errors[name].message}</p>}
          </div>
        ))}
        <PasswordField id="password" error={errors.password} register={register('password')} />
        <PasswordField
          id="confirmPassword"
          label="Confirm password"
          error={errors.confirmPassword}
          register={register('confirmPassword')}
        />
        <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? 'Creating account...' : 'Create account'}
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-slate-600">
        Already have an account?{' '}
        <Link to="/login" className="font-bold text-brand-700">Sign in</Link>
      </p>
    </AuthLayout>
  )
}

export default RegisterPage
