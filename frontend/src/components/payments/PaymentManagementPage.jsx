import { useEffect, useMemo, useState } from 'react'
import { useLocation } from 'react-router-dom'
import toast from 'react-hot-toast'
import { jsPDF } from 'jspdf'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Download, Eye, ShoppingBag } from 'lucide-react'
import Badge from '../ui/Badge'
import Button from '../ui/Button'
import Card from '../ui/Card'
import Modal from '../ui/Modal'
import Table from '../ui/Table'
import { formatCurrency } from '../../utils/formatCurrency'
import { useAuth } from '../../auth/AuthContext'
import { apiRequest } from '../../services/api'

function generateInvoice(transaction) {
  const pdf = new jsPDF()
  pdf.setFontSize(20)
  pdf.text('EduManage Payment Receipt', 20, 24)
  pdf.setFontSize(11)
  pdf.text(`Transaction ID: ${transaction.id}`, 20, 40)
  pdf.text(`UPI reference: ${transaction.utr || 'Not submitted'}`, 20, 50)
  pdf.text(`Course: ${transaction.course}`, 20, 60)
  pdf.text(`Student: ${transaction.student}`, 20, 70)
  pdf.text(`Amount: ${formatCurrency(transaction.amount)}`, 20, 80)
  pdf.text(`Status: ${transaction.status}`, 20, 90)
  pdf.text(`Date: ${transaction.date}`, 20, 100)
  pdf.text('Payment record verified by EduManage.', 20, 118)
  pdf.save(`${transaction.id}-receipt.pdf`)
  toast.success('Payment receipt downloaded.')
}

function displayPaymentStatus(status) {
  return ({
    pending_payment: 'Awaiting payment',
    pending_verification: 'Needs review',
    verified: 'Completed',
    rejected: 'Rejected',
    created: 'Awaiting payment',
    failed: 'Failed',
    cancelled: 'Cancelled',
    refunded: 'Refunded',
  })[status] || status
}

function PaymentManagementPage({ role }) {
  const { token } = useAuth()
  const location = useLocation()
  const segment = location.pathname.split('/').filter(Boolean).pop()
  const [realTransactions, setRealTransactions] = useState([])
  const [statusFilter, setStatusFilter] = useState('All')
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState(null)
  const [currentMonth] = useState(() => new Date())

  useEffect(() => {
    if (!token) return
    let active = true
    apiRequest('/payments', { token })
      .then(({ payments }) => {
        if (!active) return
        setRealTransactions(payments.map((payment) => ({
          paymentId: payment._id,
          id: payment.reference || payment._id,
          utr: payment.utr || '',
          course: payment.courseId?.title || 'Course',
          student: payment.studentId?.name || 'Student',
          email: payment.studentId?.email || '',
          amount: payment.amount / 100,
          status: displayPaymentStatus(payment.status),
          date: payment.createdAt?.slice(0, 10) || '',
          method: 'UPI',
          rejectionReason: payment.rejectionReason || '',
        })))
      })
      .catch((error) => console.error('Unable to load MongoDB payments:', error))
    return () => { active = false }
  }, [token])

  const visibleTransactions = useMemo(() => {
    return realTransactions.filter((transaction) => {
      const matchesStatus = statusFilter === 'All' || transaction.status === statusFilter
      const text = `${transaction.id} ${transaction.utr} ${transaction.course} ${transaction.student}`.toLowerCase()
      return matchesStatus && text.includes(search.toLowerCase())
    })
  }, [realTransactions, statusFilter, search])

  const studentTransactions = visibleTransactions

  const revenue = realTransactions
    .filter((transaction) => transaction.status === 'Completed')
    .reduce((sum, transaction) => sum + transaction.amount, 0)

  const chartData = useMemo(() => {
    const months = Array.from({ length: 5 }, (_, index) => {
      const date = new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 4 + index, 1)
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
      return { key, month: date.toLocaleString('en', { month: 'short' }), revenue: 0 }
    })
    const totals = new Map(months.map((item) => [item.key, item]))
    realTransactions.forEach((transaction) => {
      if (transaction.status !== 'Completed' || !transaction.date) return
      const month = totals.get(transaction.date.slice(0, 7))
      if (month) month.revenue += transaction.amount
    })
    return months
  }, [currentMonth, realTransactions])

  const purchasedCourses = studentTransactions.filter((transaction) => transaction.status === 'Completed')

  const reviewPayment = async (action) => {
    if (!selected?.paymentId) return
    try {
      await apiRequest(`/payments/${encodeURIComponent(selected.paymentId)}/review`, {
        token,
        method: 'POST',
        body: { action },
      })
      const status = action === 'approve' ? 'Completed' : 'Rejected'
      setRealTransactions((current) => current.map((item) => item.paymentId === selected.paymentId ? { ...item, status } : item))
      setSelected(null)
      toast.success(action === 'approve' ? 'Payment approved and course access granted.' : 'Payment rejected.')
    } catch (error) {
      toast.error(error.message || 'Unable to review this payment.')
    }
  }

  const studentView = (
    <div className="space-y-6">
      <header>
        <p className="text-sm font-bold text-brand-600">UPI billing</p>
        <h1 className="mt-1 text-2xl font-bold text-slate-950">Payments</h1>
      </header>

      <section className="grid gap-4 sm:grid-cols-3">
        <Card><p className="text-sm text-slate-500">Purchased courses</p><p className="mt-1 text-2xl font-extrabold text-slate-950">{purchasedCourses.length}</p></Card>
        <Card><p className="text-sm text-slate-500">Total paid</p><p className="mt-1 text-2xl font-extrabold text-slate-950">{formatCurrency(purchasedCourses.reduce((sum, item) => sum + item.amount, 0))}</p></Card>
        <Card><p className="text-sm text-slate-500">Transactions</p><p className="mt-1 text-2xl font-extrabold text-slate-950">{studentTransactions.length}</p></Card>
      </section>

      <Card>
        <h2 className="text-lg font-bold text-slate-900">Purchased courses</h2>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {purchasedCourses.map((transaction) => (
            <div key={transaction.id} className="flex items-center gap-3 rounded-xl border border-slate-200 p-4">
              <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-brand-50 text-brand-700">
                <ShoppingBag size={18} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-slate-900">{transaction.course}</p>
                <p className="mt-1 text-xs text-slate-500">{transaction.id}</p>
              </div>
              <Badge variant="success">Purchased</Badge>
            </div>
          ))}
        </div>
      </Card>

      <Table caption="Student payment history">
        <thead><tr><th>Reference</th><th>Course</th><th>Date</th><th>Amount</th><th>Status</th><th>Receipt</th></tr></thead>
        <tbody>
          {studentTransactions.length === 0 && <tr><td colSpan="6" className="py-8 text-center text-slate-500">No UPI payment requests yet.</td></tr>}
          {studentTransactions.map((transaction) => (
            <tr key={transaction.id}>
              <td><p className="font-bold text-slate-900">{transaction.id}</p>{transaction.utr && <p className="text-xs text-slate-500">UTR: {transaction.utr}</p>}</td>
              <td>{transaction.course}</td>
              <td>{transaction.date}</td>
              <td className="font-bold">{formatCurrency(transaction.amount)}</td>
              <td><Badge variant={transaction.status === 'Completed' ? 'success' : transaction.status === 'Refunded' ? 'danger' : 'warning'}>{transaction.status}</Badge></td>
              <td>{transaction.status === 'Completed' ? <Button variant="outline" size="sm" onClick={() => generateInvoice(transaction)}><Download size={15} /> Receipt</Button> : <span className="text-slate-400">Available after approval</span>}</td>
            </tr>
          ))}
        </tbody>
      </Table>
    </div>
  )

  const adminView = (
    <div className="space-y-6">
      <header>
        <p className="text-sm font-bold text-brand-600">Payment management</p>
        <h1 className="mt-1 text-2xl font-bold text-slate-950">{segment === 'orders' ? 'Orders' : segment === 'reports' ? 'Payment Reports' : 'Transactions'}</h1>
      </header>

      <section className="grid gap-4 sm:grid-cols-3">
        <Card><p className="text-sm text-slate-500">Verified revenue</p><p className="mt-1 text-2xl font-extrabold text-slate-950">{formatCurrency(revenue)}</p></Card>
        <Card><p className="text-sm text-slate-500">Payment records</p><p className="mt-1 text-2xl font-extrabold text-slate-950">{realTransactions.length}</p></Card>
        <Card><p className="text-sm text-slate-500">Completed payments</p><p className="mt-1 text-2xl font-extrabold text-slate-950">{realTransactions.filter((item) => item.status === 'Completed').length}</p></Card>
      </section>

      {segment === 'reports' && (
        <Card>
          <h2 className="text-lg font-bold text-slate-900">Revenue trend</h2>
          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs><linearGradient id="paymentRevenue" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#2563eb" stopOpacity={0.35} /><stop offset="95%" stopColor="#2563eb" stopOpacity={0.02} /></linearGradient></defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip formatter={(value) => [formatCurrency(value), 'Revenue']} contentStyle={{ borderRadius: 10, borderColor: '#e2e8f0' }} />
                <Area type="monotone" dataKey="revenue" stroke="#2563eb" strokeWidth={3} fill="url(#paymentRevenue)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        <input value={search} onChange={(event) => setSearch(event.target.value)} className="control" placeholder="Search reference, UTR, course or student" />
        <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="control">
          <option>All</option><option>Awaiting payment</option><option>Needs review</option><option>Completed</option><option>Rejected</option><option>Failed</option><option>Cancelled</option><option>Refunded</option>
        </select>
      </div>

      <Table caption="UPI payment submissions">
        <thead><tr><th>Reference</th><th>UPI UTR</th><th>{segment === 'orders' ? 'Customer' : 'Student'}</th><th>Course</th><th>Amount</th><th>Status</th><th>Date</th><th>Review</th></tr></thead>
        <tbody>
          {visibleTransactions.length === 0 && <tr><td colSpan="8" className="py-8 text-center text-slate-500">No UPI submissions found.</td></tr>}
          {visibleTransactions.map((transaction) => (
            <tr key={transaction.id}>
              <td><p className="font-bold text-slate-900">{transaction.id}</p></td>
              <td>{transaction.utr || '—'}</td>
              <td><p className="font-medium text-slate-900">{transaction.student}</p><p className="text-xs text-slate-500">{transaction.email}</p></td>
              <td>{transaction.course}</td>
              <td className="font-bold">{formatCurrency(transaction.amount)}</td>
              <td><Badge variant={transaction.status === 'Completed' ? 'success' : transaction.status === 'Refunded' ? 'danger' : 'warning'}>{transaction.status}</Badge></td>
              <td>{transaction.date}</td>
              <td><Button variant="ghost" size="sm" onClick={() => setSelected(transaction)} aria-label={`Review ${transaction.id}`}><Eye size={16} /></Button></td>
            </tr>
          ))}
        </tbody>
      </Table>

      <Modal open={Boolean(selected)} onClose={() => setSelected(null)} title="Payment details">
        {selected && (
          <div className="space-y-3 text-sm">
            <p><strong>Transaction:</strong> {selected.id}</p>
            <p><strong>UPI UTR:</strong> {selected.utr || 'Not submitted'}</p>
            <p><strong>Course:</strong> {selected.course}</p>
            <p><strong>Student:</strong> {selected.student}</p>
            <p><strong>Method:</strong> {selected.method}</p>
            <p><strong>Amount:</strong> {formatCurrency(selected.amount)}</p>
            <p><strong>Status:</strong> {selected.status}</p>
            {selected.status === 'Completed' && <Button variant="outline" className="w-full" onClick={() => generateInvoice(selected)}><Download size={16} /> Download receipt</Button>}
            {selected.status === 'Needs review' && <>
              <p className="rounded-lg bg-amber-50 p-3 text-xs leading-5 text-amber-900">Check this UTR in your bank or UPI app before approving. Approval immediately grants course access.</p>
              <div className="grid grid-cols-2 gap-2">
                <Button variant="danger" onClick={() => reviewPayment('reject')}>Reject</Button>
                <Button onClick={() => reviewPayment('approve')}>Approve payment</Button>
              </div>
            </>}
          </div>
        )}
      </Modal>
    </div>
  )

  return (
    <div className="-mx-4 -my-10 sm:-mx-6 lg:-mx-8">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        {role === 'Admin' ? adminView : studentView}
      </div>
    </div>
  )
}

export default PaymentManagementPage
