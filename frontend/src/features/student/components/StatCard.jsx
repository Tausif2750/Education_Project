function StatCard({ title, value, icon: Icon, tone = 'bg-brand-50 text-brand-700', detail }) {
  return (
    <article className="card flex items-start gap-4 p-5">
      <span className={`grid size-11 shrink-0 place-items-center rounded-xl ${tone}`}>
        <Icon size={20} aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <p className="mt-1 text-2xl font-extrabold text-slate-950">{value}</p>
        {detail && <p className="mt-1 text-xs text-slate-400">{detail}</p>}
      </div>
    </article>
  )
}

export default StatCard
