import { NavLink } from 'react-router-dom'
import { CheckCircle2, Circle, ChevronDown, X } from 'lucide-react'
import { useState } from 'react'
import { modules } from '../data/courseData'
import { useProgress } from '../context/ProgressContext'

function ModuleGroup({ mod, openSet, toggle }) {
  const { isComplete } = useProgress()
  const isOpen = openSet.has(mod.id)
  const doneInModule = mod.chapters.filter((c) => isComplete(c.id)).length

  return (
    <div className="mb-1">
      <button
        onClick={() => toggle(mod.id)}
        className="w-full flex items-center justify-between px-3 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-colors group"
      >
        <div className="flex items-center gap-2 min-w-0">
          <span className="flex items-center justify-center w-5 h-5 rounded-md bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-300 text-[10px] font-bold shrink-0">
            {mod.order}
          </span>
          <span className="text-sm font-semibold text-slate-700 dark:text-slate-200 truncate text-left">
            {mod.title}
          </span>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <span className="text-[10px] text-slate-400 dark:text-slate-500 tabular-nums">
            {doneInModule}/{mod.chapters.length}
          </span>
          <ChevronDown
            size={14}
            className={`text-slate-400 transition-transform ${isOpen ? 'rotate-180' : ''}`}
          />
        </div>
      </button>
      {isOpen && (
        <div className="mt-0.5 ml-3 pl-3 border-l border-slate-200 dark:border-slate-800 space-y-0.5 section-fade">
          {mod.chapters.map((ch) => (
            <NavLink
              key={ch.id}
              to={`/chapter/${ch.slug}`}
              className={({ isActive }) =>
                [
                  'flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-[13px] transition-colors group',
                  isActive
                    ? 'bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 font-medium'
                    : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/50 hover:text-slate-700 dark:hover:text-slate-200',
                ].join(' ')
              }
            >
              <ChapterCheckbox chapterId={ch.id} />
              <span className="flex-1 truncate">{ch.title}</span>
            </NavLink>
          ))}
        </div>
      )}
    </div>
  )
}

function ChapterCheckbox({ chapterId }) {
  const { isComplete, toggleChapter } = useProgress()
  const done = isComplete(chapterId)
  return (
    <span
      role="button"
      tabIndex={0}
      onClick={(e) => {
        e.preventDefault()
        e.stopPropagation()
        toggleChapter(chapterId)
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          e.stopPropagation()
          toggleChapter(chapterId)
        }
      }}
      className="shrink-0 cursor-pointer"
    >
      {done ? (
        <CheckCircle2 size={15} className="text-emerald-500" />
      ) : (
        <Circle size={15} className="text-slate-300 dark:text-slate-600" />
      )}
    </span>
  )
}

export default function Sidebar({ mobileOpen, onClose }) {
  const [openSet, setOpenSet] = useState(new Set(modules.map((m) => m.id)))

  const toggle = (id) => {
    setOpenSet((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const content = (
    <div className="h-full overflow-y-auto py-4 px-2">
      <div className="flex items-center justify-between px-3 mb-3 md:hidden">
        <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">Course Content</span>
        <button onClick={onClose} className="p-1 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800">
          <X size={16} />
        </button>
      </div>
      {modules.map((mod) => (
        <ModuleGroup key={mod.id} mod={mod} openSet={openSet} toggle={toggle} />
      ))}
    </div>
  )

  return (
    <>
      <aside className="hidden md:block w-72 shrink-0 h-[calc(100vh-56px)] sticky top-14 border-r border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-slate-950/40">
        {content}
      </aside>
      {mobileOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={onClose} />
          <aside className="absolute left-0 top-0 h-full w-80 bg-white dark:bg-slate-950 shadow-2xl">
            {content}
          </aside>
        </div>
      )}
    </>
  )
}
