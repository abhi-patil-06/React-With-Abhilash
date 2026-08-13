import { useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Search, Github, Sun, Moon, Menu, Atom, X } from 'lucide-react'
import { useThemeMode } from '../context/ThemeContext'
import { useProgress } from '../context/ProgressContext'
import { getAllChapters } from '../data/courseData'

const GITHUB_URL = 'https://github.com/'

export default function Navbar({ onMenuClick }) {
  const { mode, toggleMode } = useThemeMode()
  const { percent, completedCount, totalChapters } = useProgress()
  const [query, setQuery] = useState('')
  const [focused, setFocused] = useState(false)
  const navigate = useNavigate()
  const inputRef = useRef(null)

  const allChapters = useMemo(() => getAllChapters(), [])

  const results = useMemo(() => {
    if (!query.trim()) return []
    const q = query.toLowerCase()
    return allChapters
      .filter(
        (c) =>
          c.title.toLowerCase().includes(q) ||
          c.moduleTitle.toLowerCase().includes(q) ||
          c.status.toLowerCase().includes(q)
      )
      .slice(0, 8)
  }, [query, allChapters])

  const goTo = (slug) => {
    navigate(`/chapter/${slug}`)
    setQuery('')
    setFocused(false)
    inputRef.current?.blur()
  }

  return (
    <header className="sticky top-0 z-50 h-14 border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md">
      <div className="h-full flex items-center gap-3 px-3 md:px-5">
        <button
          onClick={onMenuClick}
          className="md:hidden p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <Menu size={18} />
        </button>

        <Link to="/" className="flex items-center gap-2 shrink-0">
          <span className="flex items-center justify-center w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 shadow-glow">
            <Atom size={17} className="text-white" />
          </span>
          <span className="hidden sm:flex items-center gap-2">
            <span className="text-sm font-bold text-slate-800 dark:text-slate-100 leading-none">
              Learn With Abhilash
            </span>
            <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-md bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-300">
              [ React.js Series ]
            </span>
          </span>
        </Link>

        <div className="relative flex-1 max-w-md ml-1 md:ml-4">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => setTimeout(() => setFocused(false), 120)}
            placeholder="Search chapters, topics..."
            className="w-full text-sm pl-9 pr-8 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800/70 border border-transparent focus:border-indigo-400 focus:bg-white dark:focus:bg-slate-900 outline-none transition-colors text-slate-700 dark:text-slate-200 placeholder:text-slate-400"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X size={14} />
            </button>
          )}
          {focused && results.length > 0 && (
            <div className="absolute top-full mt-1.5 left-0 right-0 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl overflow-hidden section-fade z-50">
              {results.map((r) => (
                <button
                  key={r.id}
                  onClick={() => goTo(r.slug)}
                  className="w-full text-left px-3.5 py-2.5 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 flex flex-col gap-0.5 border-b border-slate-100 dark:border-slate-800 last:border-0"
                >
                  <span className="text-sm text-slate-700 dark:text-slate-200">{r.title}</span>
                  <span className="text-[11px] text-slate-400">{r.moduleTitle}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800/70 min-w-[160px]">
          <div className="flex-1 h-1.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-500"
              style={{ width: `${percent}%` }}
            />
          </div>
          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
            {completedCount}/{totalChapters}
          </span>
        </div>

        <a
          href={GITHUB_URL}
          target="_blank"
          rel="noreferrer"
          className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 shrink-0"
          title="View on GitHub"
        >
          <Github size={18} />
        </a>

        <button
          onClick={toggleMode}
          className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 shrink-0"
          title="Toggle dark mode"
        >
          {mode === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>
      </div>
    </header>
  )
}
