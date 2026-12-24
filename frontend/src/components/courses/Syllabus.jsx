import { ChevronDown, Clock3, PlayCircle } from 'lucide-react'

function Syllabus({ sections }) {
  return (
    <div className="space-y-3">
      {sections.map((section, index) => (
        <details key={section.title} className="group rounded-[var(--radius-control)] border border-slate-200 bg-white">
          <summary className="flex cursor-pointer list-none items-center gap-3 px-4 py-4 font-semibold text-slate-800">
            <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-brand-50 text-sm font-bold text-brand-700">
              {index + 1}
            </span>
            <span className="flex-1">{section.title}</span>
            <span className="hidden items-center gap-1 text-xs font-medium text-slate-500 sm:flex">
              <PlayCircle size={14} aria-hidden="true" />
              {section.lessons} lessons
            </span>
            <ChevronDown size={18} className="text-slate-400 transition-transform group-open:rotate-180" aria-hidden="true" />
          </summary>
          <div className="flex items-center gap-2 border-t border-slate-100 px-4 py-3 text-sm text-slate-500">
            <Clock3 size={15} aria-hidden="true" />
            Estimated section duration: {section.duration}
          </div>
        </details>
      ))}
    </div>
  )
}

export default Syllabus
