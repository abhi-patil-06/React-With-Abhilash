import { useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, useScroll, useSpring, useTransform } from 'framer-motion'
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Circle,
  Clock,
  Code2,
  Cpu,
  Database,
  Github,
  Layers,
  Route,
  Rocket,
} from 'lucide-react'
import { modules } from '../data/courseData'
import { useProgress } from '../context/ProgressContext'

const NODE_ICONS = [Code2, Layers, Cpu, Database, Route, Rocket]

const ACCENTS = [
  {
    grad: 'from-indigo-500 to-blue-500',
    text: 'text-indigo-600 dark:text-indigo-400',
    glow: 'shadow-[0_0_28px_rgba(99,102,241,0.55)]',
    pill: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 border-indigo-500/20',
    ring: 'ring-indigo-400/50',
  },
  {
    grad: 'from-cyan-500 to-teal-500',
    text: 'text-cyan-600 dark:text-cyan-400',
    glow: 'shadow-[0_0_28px_rgba(6,182,212,0.55)]',
    pill: 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-300 border-cyan-500/20',
    ring: 'ring-cyan-400/50',
  },
  {
    grad: 'from-purple-500 to-fuchsia-500',
    text: 'text-purple-600 dark:text-purple-400',
    glow: 'shadow-[0_0_28px_rgba(168,85,247,0.55)]',
    pill: 'bg-purple-500/10 text-purple-600 dark:text-purple-300 border-purple-500/20',
    ring: 'ring-purple-400/50',
  },
  {
    grad: 'from-amber-500 to-orange-500',
    text: 'text-amber-600 dark:text-amber-400',
    glow: 'shadow-[0_0_28px_rgba(245,158,11,0.55)]',
    pill: 'bg-amber-500/10 text-amber-600 dark:text-amber-300 border-amber-500/20',
    ring: 'ring-amber-400/50',
  },
  {
    grad: 'from-emerald-500 to-teal-500',
    text: 'text-emerald-600 dark:text-emerald-400',
    glow: 'shadow-[0_0_28px_rgba(16,185,129,0.55)]',
    pill: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-300 border-emerald-500/20',
    ring: 'ring-emerald-400/50',
  },
  {
    grad: 'from-pink-500 to-rose-500',
    text: 'text-pink-600 dark:text-pink-400',
    glow: 'shadow-[0_0_28px_rgba(236,72,153,0.55)]',
    pill: 'bg-pink-500/10 text-pink-600 dark:text-pink-300 border-pink-500/20',
    ring: 'ring-pink-400/50',
  },
]

function ProgressRing({ percent, size = 52, strokeWidth = 5 }) {
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (percent / 100) * circumference
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={strokeWidth}
          className="fill-none stroke-slate-200 dark:stroke-slate-800"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="fill-none stroke-indigo-500 transition-[stroke-dashoffset] duration-700 ease-out"
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-[11px] font-bold text-slate-700 dark:text-slate-200 tabular-nums">
        {percent}%
      </span>
    </div>
  )
}

function StatsBar({ modules, modulesCompleted, percent, completedCount, totalChapters }) {
  return (
    <div className="sticky top-14 z-30 mb-10">
      <div className="glass-panel rounded-2xl px-4 md:px-6 py-3.5 flex flex-wrap items-center gap-4 md:gap-6 shadow-glass">
        <div className="flex items-center gap-3">
          <ProgressRing percent={percent} />
          <div className="leading-tight">
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">Course Progress</p>
            <p className="text-[11px] text-slate-400 dark:text-slate-500 tabular-nums">
              {completedCount}/{totalChapters} chapters
            </p>
          </div>
        </div>

        <div className="hidden sm:block w-px h-9 bg-slate-200 dark:bg-slate-800" />

        <div className="leading-tight">
          <p className="text-xs font-semibold text-slate-700 dark:text-slate-200 tabular-nums">
            {modulesCompleted}/{modules.length} modules
          </p>
          <p className="text-[11px] text-slate-400 dark:text-slate-500">completed</p>
        </div>

        <div className="ml-auto relative">
          <select
            defaultValue=""
            onChange={(e) => {
              const el = document.getElementById(e.target.value)
              if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
              e.target.value = ''
            }}
            className="appearance-none text-xs font-semibold pl-3 pr-8 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-900/70 text-slate-600 dark:text-slate-300 hover:border-indigo-300 dark:hover:border-indigo-700 cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-400/40"
          >
            <option value="" disabled>
              Jump to module…
            </option>
            {modules.map((m) => (
              <option key={m.id} value={m.id}>
                {m.order}. {m.title}
              </option>
            ))}
          </select>
          <ChevronDown
            size={13}
            className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400"
          />
        </div>
      </div>
    </div>
  )
}

function ModuleCard({ mod, side, accent, Icon, isComplete, expanded, onToggleExpand }) {
  const doneCount = mod.chapters.filter((c) => isComplete(c.id)).length
  const totalMinutes = mod.chapters.reduce((sum, c) => sum + (c.estMinutes || 0), 0)
  const pct = mod.chapters.length > 0 ? Math.round((doneCount / mod.chapters.length) * 100) : 0
  const previewChapters = mod.chapters.slice(0, 4)
  const extraCount = mod.chapters.length - previewChapters.length

  return (
    <motion.div
      initial={{ opacity: 0, x: side === 'left' ? -48 : 48, y: 12 }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.55, ease: 'easeOut' }}
      whileHover={{ y: -3, rotate: side === 'left' ? -0.4 : 0.4 }}
      className={`glass-panel relative rounded-2xl p-5 md:p-6 shadow-glass hover:shadow-xl border-t-2 transition-shadow ${accent.text} border-current/40`}
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <div>
          <p className={`text-[11px] font-bold uppercase tracking-wide ${accent.text}`}>Module {mod.order}</p>
          <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 leading-snug">{mod.title}</h3>
        </div>
        <span
          className={`flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-br ${accent.grad} text-white shrink-0 shadow-md`}
        >
          <Icon size={16} />
        </span>
      </div>

      <p className="text-sm text-slate-500 dark:text-slate-400 mb-4 leading-relaxed">{mod.description}</p>

      <div className="flex flex-wrap gap-1.5 mb-4">
        {previewChapters.map((ch) => (
          <span
            key={ch.id}
            className={`text-[11px] font-medium px-2.5 py-1 rounded-full border ${accent.pill} truncate max-w-[180px]`}
          >
            {ch.title}
          </span>
        ))}
        {extraCount > 0 && (
          <span className="text-[11px] font-medium px-2.5 py-1 rounded-full border border-slate-200 dark:border-slate-700 text-slate-400 dark:text-slate-500">
            +{extraCount} more
          </span>
        )}
      </div>

      <div className="h-1.5 rounded-full bg-slate-200/70 dark:bg-slate-800 overflow-hidden mb-4">
        <div
          className={`h-full rounded-full bg-gradient-to-r ${accent.grad} transition-all duration-500`}
          style={{ width: `${pct}%` }}
        />
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-400 dark:text-slate-500 mb-4">
        <span className="flex items-center gap-1">
          <Clock size={12} /> {totalMinutes} min
        </span>
        <span className="flex items-center gap-1">
          <BookOpen size={12} /> {mod.chapters.length} chapters
        </span>
        <span className="flex items-center gap-1 tabular-nums">
          <CheckCircle2 size={12} /> {doneCount}/{mod.chapters.length} done
        </span>
      </div>

      <div className="flex items-center gap-2.5">
        <Link
          to={`/chapter/${mod.chapters[0]?.slug}`}
          className={`inline-flex items-center gap-1.5 text-xs font-semibold text-white px-4 py-2 rounded-xl bg-gradient-to-r ${accent.grad} hover:opacity-90 transition-opacity shadow-md`}
        >
          Start Module <ArrowRight size={13} />
        </Link>
        <button
          onClick={onToggleExpand}
          className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 dark:text-slate-400 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-indigo-300 dark:hover:border-indigo-700 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
        >
          {expanded ? 'Hide chapters' : 'Preview chapters'}
          <ChevronDown size={13} className={`transition-transform ${expanded ? 'rotate-180' : ''}`} />
        </button>
      </div>

      {expanded && (
        <div className="mt-4 pt-4 border-t border-slate-200/70 dark:border-slate-800 space-y-1 section-fade">
          {mod.chapters.map((ch) => (
            <Link
              key={ch.id}
              to={`/chapter/${ch.slug}`}
              className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-slate-100/70 dark:hover:bg-slate-800/50 group"
            >
              {isComplete(ch.id) ? (
                <CheckCircle2 size={14} className="text-emerald-500 shrink-0" />
              ) : (
                <Circle size={14} className="text-slate-300 dark:text-slate-600 shrink-0" />
              )}
              <span className="flex-1 text-sm text-slate-600 dark:text-slate-300 truncate group-hover:text-indigo-600 dark:group-hover:text-indigo-400">
                {ch.title}
              </span>
              <ArrowRight
                size={12}
                className="text-slate-300 dark:text-slate-600 opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
              />
            </Link>
          ))}
        </div>
      )}
    </motion.div>
  )
}

function TimelineNode({ accent, Icon, complete }) {
  return (
    <motion.div
      initial={{ scale: 0.7, opacity: 0.5 }}
      whileInView={{ scale: 1, opacity: 1 }}
      viewport={{ once: false, amount: 0.7 }}
      whileHover={{ scale: 1.12 }}
      className={`absolute left-6 md:left-1/2 top-6 -translate-x-1/2 z-20 flex items-center justify-center w-11 h-11 rounded-full bg-gradient-to-br ${accent.grad} ring-4 ring-white dark:ring-slate-950 ${accent.glow}`}
    >
      <Icon size={17} className="text-white" />
      {complete && (
        <span className="absolute -top-1 -right-1 flex items-center justify-center w-4 h-4 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-slate-950">
          <CheckCircle2 size={10} className="text-white" />
        </span>
      )}
    </motion.div>
  )
}

function TimelineBackbone({ containerRef }) {
  const { scrollYProgress } = useScroll({ target: containerRef, offset: ['start center', 'end center'] })
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 90, damping: 25, mass: 0.4 })
  const fillHeight = useTransform(smoothProgress, [0, 1], ['0%', '100%'])

  return (
    <div className="absolute left-6 md:left-1/2 top-0 bottom-0 w-1 -translate-x-1/2 rounded-full bg-slate-200/70 dark:bg-slate-800 overflow-hidden">
      <motion.div
        style={{ height: fillHeight }}
        className="w-full bg-gradient-to-b from-indigo-500 via-purple-500 to-cyan-400 rounded-full"
      />
    </div>
  )
}

export default function RoadmapView() {
  const { isComplete, percent, completedCount, totalChapters } = useProgress()
  const [expandedIds, setExpandedIds] = useState(() => new Set())
  const timelineRef = useRef(null)

  const firstChapter = modules[0]?.chapters[0]

  const modulesCompleted = useMemo(
    () => modules.filter((mod) => mod.chapters.every((c) => isComplete(c.id))).length,
    [isComplete]
  )

  const toggleExpand = (id) => {
    setExpandedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  return (
    <div className="max-w-5xl mx-auto px-4 md:px-8 py-10 section-fade">
      <div className="relative overflow-hidden rounded-3xl border border-indigo-200/60 dark:border-indigo-900/40 bg-gradient-to-br from-indigo-600 via-indigo-600 to-purple-700 p-8 md:p-12 mb-10 shadow-glow">
        <div className="absolute -top-20 -right-20 w-64 h-64 bg-white/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-24 -left-10 w-72 h-72 bg-purple-400/20 rounded-full blur-3xl" />
        <div className="relative z-10">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-full bg-white/15 text-white mb-4">
            <Layers size={12} /> Learn With Abhilash Series
          </span>
          <h1 className="text-3xl md:text-4xl font-extrabold text-white tracking-tight mb-3">
            React With Abhilash
          </h1>
          <p className="text-indigo-100 max-w-xl mb-6 leading-relaxed">
            A comprehensive, visual, chapter-by-chapter guide to mastering React.js — from
            the Virtual DOM to Redux Toolkit, React Router, and React 19. Built with mental
            models, diagrams, and real code comparisons.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            {firstChapter && (
              <Link
                to={`/chapter/${firstChapter.slug}`}
                className="inline-flex items-center gap-2 bg-white text-indigo-700 font-semibold text-sm px-5 py-2.5 rounded-xl hover:bg-indigo-50 transition-colors shadow-lg"
              >
                <Rocket size={16} /> Start Learning
              </Link>
            )}
            <a
              href="https://github.com/abhi-patil-06/React-With-Abhilash"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 bg-white/10 text-white font-semibold text-sm px-5 py-2.5 rounded-xl hover:bg-white/20 transition-colors border border-white/20"
            >
              <Github size={16} /> Star on GitHub
            </a>
          </div>
        </div>
      </div>

      <StatsBar
        modules={modules}
        modulesCompleted={modulesCompleted}
        percent={percent}
        completedCount={completedCount}
        totalChapters={totalChapters}
      />

      <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-8">Course Roadmap</h2>

      <div ref={timelineRef} className="relative pl-0">
        <TimelineBackbone containerRef={timelineRef} />

        <div className="space-y-12 md:space-y-16">
          {modules.map((mod, index) => {
            const isLeft = index % 2 === 0
            const accent = ACCENTS[index % ACCENTS.length]
            const Icon = NODE_ICONS[index % NODE_ICONS.length]
            const moduleComplete = mod.chapters.every((c) => isComplete(c.id))
            const card = (
              <ModuleCard
                mod={mod}
                side={isLeft ? 'left' : 'right'}
                accent={accent}
                Icon={Icon}
                isComplete={isComplete}
                expanded={expandedIds.has(mod.id)}
                onToggleExpand={() => toggleExpand(mod.id)}
              />
            )
            return (
              <div key={mod.id} id={mod.id} className="relative scroll-mt-28 md:grid md:grid-cols-2 md:gap-x-10">
                <TimelineNode accent={accent} Icon={Icon} complete={moduleComplete} />
                {isLeft ? (
                  <>
                    <div className="pl-16 md:pl-0 md:pr-4">{card}</div>
                    <div className="hidden md:block" />
                  </>
                ) : (
                  <>
                    <div className="hidden md:block" />
                    <div className="pl-16 md:pl-4">{card}</div>
                  </>
                )}
              </div>
            )
          })}
        </div>
      </div>

      <footer className="mt-16 pt-6 border-t border-slate-200 dark:border-slate-800 text-center text-xs text-slate-400 dark:text-slate-500">
        Built with React, Vite, Tailwind CSS &amp; MUI by <strong>Abhilash Patil</strong> &middot;
        Part of the Learn With Abhilash open-source series.
      </footer>
    </div>
  )
}
