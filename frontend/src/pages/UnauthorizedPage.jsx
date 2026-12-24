import { ShieldX } from 'lucide-react'
import { Link } from 'react-router-dom'
import Button from '../components/ui/Button'
import { useAuth } from '../auth/AuthContext'

function UnauthorizedPage() {
  const { user } = useAuth()
  const destination = user?.role ? `/${user.role.toLowerCase()}/dashboard` : '/login'

  return (
    <div className="-mx-4 -my-10 flex min-h-[70vh] items-center justify-center px-4 sm:-mx-6 lg:-mx-8">
      <section className="card max-w-lg p-8 text-center">
        <span className="mx-auto grid size-14 place-items-center rounded-full bg-red-50 text-red-600">
          <ShieldX size={28} aria-hidden="true" />
        </span>
        <h1 className="mt-5 text-2xl font-bold text-slate-950">Unauthorized</h1>
        <p className="mt-2 leading-6 text-slate-600">
          Your current role does not have permission to access this page.
        </p>
        <Link to={destination} className="mt-6 inline-block">
          <Button>Return to dashboard</Button>
        </Link>
      </section>
    </div>
  )
}

export default UnauthorizedPage
