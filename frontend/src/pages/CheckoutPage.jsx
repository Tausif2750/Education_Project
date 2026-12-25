import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { BadgeCheck, ChevronLeft, Copy, ExternalLink, LockKeyhole, Smartphone } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '../auth/AuthContext'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import { apiRequest, getCourse } from '../services/api'
import { formatCurrency } from '../utils/formatCurrency'

function CheckoutPage() {
  const { courseId } = useParams()
  const { token } = useAuth()
  const [pageState, setPageState] = useState({ id: null, loading: true, course: null, enrolled: false })
  const [payment, setPayment] = useState(null)
  const [utr, setUtr] = useState('')
  const [processing, setProcessing] = useState(false)
  const [acceptedTerms, setAcceptedTerms] = useState(false)

  useEffect(() => {
    let active = true
    Promise.allSettled([
      getCourse(courseId, token),
      apiRequest(`/enrollments/${encodeURIComponent(courseId)}`, { token }),
      apiRequest('/payments', { token }),
    ]).then(([courseResponse, accessResponse, paymentsResponse]) => {
      if (!active) return
      const course = courseResponse.status === 'fulfilled' ? courseResponse.value : null
      const access = accessResponse.status === 'fulfilled' ? accessResponse.value : null
      if (paymentsResponse.status === 'fulfilled') {
        const currentPayment = paymentsResponse.value.payments.find((item) => {
          const id = item.courseId?._id || item.courseId
          return String(id) === String(courseId)
            && ['pending_payment', 'pending_verification', 'rejected'].includes(item.status)
        })
        if (currentPayment) setPayment(currentPayment)
      }
      setPageState({
        id: courseId,
        loading: false,
        course,
        enrolled: Boolean(access?.enrolled),
      })
    })
    return () => { active = false }
  }, [courseId, token])

  useEffect(() => {
    if (payment?.status !== 'pending_verification') return undefined
    let active = true
    const timer = window.setInterval(async () => {
      try {
        const access = await apiRequest(`/enrollments/${encodeURIComponent(courseId)}`, { token })
        if (active && access.enrolled) {
          setPageState((current) => ({ ...current, enrolled: true }))
        }
      } catch {
        // A later interval retries the access check if the API is temporarily unavailable.
      }
    }, 5000)
    return () => {
      active = false
      window.clearInterval(timer)
    }
  }, [courseId, payment?.status, token])

  const pageLoading = pageState.id !== courseId || pageState.loading
  const course = pageState.id === courseId ? pageState.course : null

  const createPaymentRequest = async () => {
    if (!acceptedTerms) {
      toast.error('Please accept the terms and conditions.')
      return
    }
    setProcessing(true)
    try {
      const result = await apiRequest('/payments/requests', {
        token,
        method: 'POST',
        body: { courseId: course.id },
      })
      setPayment(result.payment)
      setUtr('')
    } catch (error) {
      toast.error(error.message || 'Unable to prepare the UPI payment.')
    } finally {
      setProcessing(false)
    }
  }

  const submitUtr = async (event) => {
    event.preventDefault()
    if (!payment?.id) return
    setProcessing(true)
    try {
      await apiRequest(`/payments/${encodeURIComponent(payment.id)}/submit-utr`, {
        token,
        method: 'POST',
        body: { utr },
      })
      setPayment((current) => ({ ...current, utr: utr.trim().toUpperCase(), status: 'pending_verification' }))
      toast.success('UPI reference submitted for admin review.')
    } catch (error) {
      toast.error(error.message || 'Unable to submit the UPI reference.')
    } finally {
      setProcessing(false)
    }
  }

  const copyUpiId = async () => {
    try {
      await navigator.clipboard.writeText(payment.upiId)
      toast.success('UPI ID copied.')
    } catch {
      toast.error('Copy failed. Select and copy the UPI ID manually.')
    }
  }

  if (pageLoading) return <div className="card p-10 text-center text-slate-600">Loading checkout...</div>
  if (!course) return <div className="card p-10 text-center"><h1 className="text-xl font-bold">Course not found</h1><Link to="/courses" className="mt-4 inline-block text-brand-700">Browse courses</Link></div>

  if (pageState.enrolled) {
    return (
      <Card className="mx-auto max-w-xl py-12 text-center">
        <span className="mx-auto grid size-16 place-items-center rounded-full bg-emerald-100 text-emerald-700"><BadgeCheck size={34} aria-hidden="true" /></span>
        <h1 className="mt-5 text-3xl font-bold text-slate-950">Course access is ready</h1>
        <p className="mt-3 text-slate-600">{course.title} is available in your learning area.</p>
        <Link to={`/student/learn/${course.id}`} className="mt-6 inline-block"><Button>Start course</Button></Link>
        <Link className="mt-4 block font-bold text-blue-700" to="/student/dashboard">My dashboard</Link>
      </Card>
    )
  }

  return (
    <div className="-mx-4 -my-10 sm:-mx-6 lg:-mx-8">
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <Link to={`/courses/${course.id}`} className="flex items-center gap-2 text-sm font-bold text-slate-600 hover:text-brand-700"><ChevronLeft size={18} aria-hidden="true" /> Back to course</Link>
          <div className="flex items-center gap-2 text-xs font-bold text-emerald-700"><LockKeyhole size={15} aria-hidden="true" /> Manual UPI payment</div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
          <div className="space-y-6">
            <header>
              <p className="text-sm font-bold text-brand-600">Complete your enrollment</p>
              <h1 className="mt-1 text-3xl font-bold text-slate-950">Pay by UPI</h1>
              <p className="mt-2 text-sm text-slate-500">Pay the amount shown, submit the UPI transaction reference, and wait for an admin to confirm it.</p>
            </header>

            <Card className="p-4 sm:p-5">
              <div className="flex flex-col gap-4 sm:flex-row">
                <img src={course.image} alt="" className="h-40 w-full rounded-xl object-cover sm:h-28 sm:w-44" />
                <div className="min-w-0 flex-1">
                  <span className="text-xs font-bold uppercase tracking-wider text-brand-600">{course.category}</span>
                  <h2 className="mt-1 text-lg font-bold text-slate-900">{course.title}</h2>
                  <p className="mt-2 text-sm text-slate-500">Instructor: <span className="font-semibold text-slate-700">{course.instructor}</span></p>
                </div>
              </div>
            </Card>

            {payment?.status === 'pending_verification' ? (
              <Card className="border-amber-200 bg-amber-50">
                <h2 className="font-bold text-amber-950">Payment waiting for admin review</h2>
                <Link className="text-sm font-bold underline" to="/student/dashboard">Track enrollment on my dashboard</Link>
                <p className="mt-2 text-sm text-amber-900">We received UTR <strong>{payment.utr}</strong>. Access opens after the payment is checked and approved.</p>
                <p className="mt-2 text-xs text-amber-800">Reference: {payment.reference}</p>
              </Card>
            ) : payment?.status === 'pending_payment' && payment.upiUri ? (
              <Card>
                <div className="flex items-start gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-brand-50 text-brand-700"><Smartphone size={20} aria-hidden="true" /></span>
                  <div className="min-w-0 flex-1">
                    <h2 className="font-bold text-slate-900">Send UPI payment</h2>
                    <p className="mt-1 text-sm text-slate-600">Pay {formatCurrency(payment.amount / 100)} to {payment.payeeName}.</p>
                    <p className="mt-2 break-all font-semibold text-slate-900">{payment.upiId}</p>
                    <p className="mt-1 text-xs text-slate-500">Payment reference: {payment.reference}</p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      <Button type="button" variant="outline" onClick={copyUpiId}><Copy size={16} /> Copy UPI ID</Button>
                      <a href={payment.upiUri} className="inline-flex min-h-9 items-center justify-center gap-2 rounded-[var(--radius-control)] border border-brand-600 bg-brand-600 px-3 text-sm font-semibold text-white hover:bg-brand-700"><ExternalLink size={16} /> Open UPI app</a>
                    </div>
                  </div>
                </div>
                <form onSubmit={submitUtr} className="mt-6 border-t border-slate-100 pt-5">
                  <label htmlFor="upi-utr" className="text-sm font-bold text-slate-900">UPI transaction reference (UTR)</label>
                  <p className="mt-1 text-xs text-slate-500">Find it in your UPI app’s payment details after the transfer succeeds.</p>
                  <input id="upi-utr" value={utr} onChange={(event) => setUtr(event.target.value)} className="control mt-3" minLength={6} maxLength={40} autoComplete="off" required placeholder="Enter UTR / transaction ID" />
                  <Button type="submit" className="mt-3 w-full" disabled={processing}>{processing ? 'Submitting...' : 'I paid — submit for review'}</Button>
                </form>
              </Card>
            ) : (
              <Card className={payment?.status === 'rejected' ? 'border-red-200 bg-red-50' : ''}>
                <h2 className="font-bold text-slate-900">{payment?.status === 'rejected' ? 'Previous payment was not approved' : 'UPI payment'}</h2>
                {payment?.status === 'rejected' && <p className="mt-2 text-sm text-red-800">{payment.rejectionReason || 'Please check the payment details and submit a new UPI payment.'}</p>}
                <p className="mt-2 text-sm text-slate-600">Create a payment reference, pay to the displayed UPI ID, then enter the UTR from your UPI app.</p>
                <Button type="button" className="mt-4" onClick={createPaymentRequest} disabled={processing}>{processing ? 'Preparing...' : payment?.status === 'rejected' ? 'Start a new UPI payment' : 'Show UPI payment details'}</Button>
              </Card>
            )}

            <Card className="bg-slate-50">
              <p className="text-sm font-semibold text-slate-800">Access is not automatic.</p>
              <p className="mt-1 text-xs leading-5 text-slate-600">EduManage does not receive payment confirmation from your bank. An admin checks your UTR against the UPI transaction before enrollment is approved. Never share your UPI PIN.</p>
            </Card>
          </div>

          <aside className="lg:sticky lg:top-24 lg:self-start">
            <Card className="p-5">
              <h2 className="text-lg font-bold text-slate-900">Order summary</h2>
              <div className="mt-5 flex justify-between gap-4 border-b border-slate-100 pb-5 text-sm text-slate-600"><span>Course price</span><span className="font-semibold text-slate-800">{formatCurrency(course.price)}</span></div>
              <div className="flex items-end justify-between gap-4 pt-5"><span className="font-bold text-slate-900">Pay by UPI</span><span className="text-2xl font-extrabold text-brand-700">{formatCurrency(course.price)}</span></div>
              <label className="mt-5 flex items-start gap-2 text-xs leading-5 text-slate-600">
                <input type="checkbox" checked={acceptedTerms} onChange={(event) => setAcceptedTerms(event.target.checked)} className="mt-0.5 size-4 rounded border-slate-300 text-brand-600" />
                <span>I agree to the EduManage terms and conditions.</span>
              </label>
            </Card>
          </aside>
        </div>
      </div>
    </div>
  )
}

export default CheckoutPage
