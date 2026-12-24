import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useNavigate } from 'react-router-dom'
import AuthLayout from '../../components/auth/AuthLayout'
import PasswordField from '../../components/auth/PasswordField'
import Button from '../../components/ui/Button'
import { loginSchema } from '../../auth/validation'
import { useAuth } from '../../auth/AuthContext'
import toast from 'react-hot-toast'

function LoginPage({ fixedRole }) {
  const navigate = useNavigate()
  const { login } = useAuth()
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
      role: fixedRole || 'Student',
      remember: false,
    },
  })

  const onSubmit = async (values) => {
    try {
      const user = await login(values)
      navigate(`/${user.role.toLowerCase()}/dashboard`)
    } catch (error) {
      toast.error(error.message || 'Unable to sign in')
    }
  }

  return (
    <AuthLayout
      title={fixedRole ? 'Teacher Login' : 'Welcome back'}
      subtitle="Sign in to continue to your EduManage account."
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
        <div className="space-y-1.5">
          <label htmlFor="email" className="block text-sm font-semibold text-slate-700">Email</label>
          <input id="email" type="email" className={`control ${errors.email ? 'control-error' : ''}`} placeholder="you@example.com" {...register('email')} />
          {errors.email && <p className="text-xs text-red-600">{errors.email.message}</p>}
        </div>
        <PasswordField id="password" error={errors.password} register={register('password')} />

        {!fixedRole && (
          <div className="space-y-1.5">
            <label htmlFor="role" className="block text-sm font-semibold text-slate-700">Demo role</label>
            <select id="role" className="control" {...register('role')}>
              <option value="Student">Student</option>
              <option value="Teacher">Teacher</option>
              <option value="Admin">Admin</option>
            </select>
          </div>
        )}

        <div className="flex items-center justify-between gap-3">
          <label className="flex items-center gap-2 text-sm text-slate-600">
            <input type="checkbox" className="size-4 rounded border-slate-300 text-brand-600" {...register('remember')} />
            Remember me
          </label>
          <Link to="/forgot-password" className="text-sm font-semibold text-brand-700 hover:text-brand-800">
            Forgot password?
          </Link>
        </div>

        <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? 'Signing in...' : 'Sign in'}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-600">
        New to EduManage?{' '}
        <Link to="/register" className="font-bold text-brand-700 hover:text-brand-800">
          Create an account
        </Link>
      </p>
    </AuthLayout>
  )
}

export default LoginPage
