import { CheckCircle2, ChevronDown, Circle, Clock3, PlayCircle } from 'lucide-react'

function LessonSidebar({ chapters, activeLessonId, completedLessons, onSelectLesson }) {
  return (
    <aside className="border-b border-slate-200 bg-white lg:h-[calc(100vh-6rem)] lg:overflow-y-auto lg:border-b-0 lg:border-r">
      <div className="border-b border-slate-200 px-5 py-4">
        <p className="text-xs font-bold uppercase tracking-wider text-brand-600">Course content</p>
        <h2 className="mt-1 font-bold text-slate-900">Course chapters</h2>
      </div>
      <div className="divide-y divide-slate-100">
        {chapters.map((chapter) => (
          <details key={chapter.id} open={chapter.lessons.some((lesson) => lesson.id === activeLessonId)}>
            <summary className="flex cursor-pointer list-none items-center gap-2 px-5 py-4 font-bold text-slate-800">
              <ChevronDown size={16} className="text-slate-400" aria-hidden="true" />
              <span className="flex-1">{chapter.title}</span>
              <span className="text-xs font-medium text-slate-400">{chapter.lessons.length} lessons</span>
            </summary>
            <div className="pb-2">
              {chapter.lessons.map((lesson) => {
                const active = lesson.id === activeLessonId
                const complete = completedLessons.includes(lesson.id)
                return (
                  <button
                    key={lesson.id}
                    type="button"
                    onClick={() => onSelectLesson(lesson)}
                    className={`flex w-full items-start gap-3 px-5 py-3 text-left transition-colors ${
                      active ? 'bg-brand-50 text-brand-800' : 'text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {complete ? (
                      <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-emerald-500" aria-hidden="true" />
                    ) : active ? (
                      <PlayCircle size={17} className="mt-0.5 shrink-0 text-brand-600" aria-hidden="true" />
                    ) : (
                      <Circle size={17} className="mt-0.5 shrink-0 text-slate-300" aria-hidden="true" />
                    )}
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold">{lesson.title}</span>
                      <span className="mt-1 flex items-center gap-1 text-xs text-slate-400">
                        <Clock3 size={12} aria-hidden="true" />
                        {lesson.duration}
                      </span>
                    </span>
                  </button>
                )
              })}
            </div>
          </details>
        ))}
      </div>
    </aside>
  )
}

export default LessonSidebar
