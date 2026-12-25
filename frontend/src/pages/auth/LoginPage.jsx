import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, ShieldCheck } from 'lucide-react'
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
      navigate(`/${user.role.toLowerCase()}/dashboard`, { replace: true })
    } catch (error) {
      toast.error(error.message || 'Unable to sign in')
    }
  }

  return (
    <AuthLayout
      title={fixedRole + ' sign in'}
      subtitle="Sign in to continue to your EduManage account."
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
        <div className="space-y-1.5">
          <label htmlFor="email" className="block text-sm font-semibold text-slate-800">Email address</label>
          <input id="email" type="email" autoComplete="email" className={`control ${errors.email ? 'control-error' : ''}`} placeholder="you@example.com" aria-invalid={Boolean(errors.email)} {...register('email')} />
          {errors.email && <p className="text-xs text-red-600">{errors.email.message}</p>}
        </div>
        <PasswordField id="password" error={errors.password} register={register('password')} />

        <div className="flex items-center justify-between gap-3">
          <label className="flex items-center gap-2 text-sm text-slate-600">
            <input type="checkbox" className="size-4 rounded border-slate-300 accent-blue-700" {...register('remember')} />
            Remember me
          </label>
          <Link to="/forgot-password" className="text-sm font-semibold text-brand-700 hover:text-brand-800">
            Forgot password?
          </Link>
        </div>

        <Button type="submit" size="lg" className="mt-1 w-full rounded-xl bg-blue-700 shadow-lg shadow-blue-700/20 hover:bg-blue-800" disabled={isSubmitting}>
          {isSubmitting ? 'Signing in...' : <><span>Sign in to your account</span><ArrowRight size={18} aria-hidden="true" /></>}
        </Button>
      </form>

      {fixedRole === "Student" && <div className="mt-6 flex items-center justify-center gap-2 border-t border-slate-100 pt-5 text-center text-sm text-slate-500">
        <ShieldCheck size={16} className="text-emerald-600" aria-hidden="true" />
        <span>New to EduManage?</span>
        <Link to="/register" className="font-bold text-blue-700 hover:text-blue-900">
          Create an account
        </Link>
      </div>}
      <nav className="mt-5 flex justify-center gap-5 text-sm font-semibold text-blue-700">
        {fixedRole !== 'Student' && <Link to="/login">Student login</Link>}
        {fixedRole !== 'Teacher' && <Link to="/teacher/login">Teacher login</Link>}
        {fixedRole !== 'Admin' && <Link to="/admin/login">Admin login</Link>}
      </nav>
    </AuthLayout>
  )
}

export default LoginPage
