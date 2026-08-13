import { useEffect } from 'react'
import { useParams, Link, Navigate } from 'react-router-dom'
import {
  Target,
  Map,
  Lightbulb,
  NotebookPen,
  Terminal,
  Table2,
  Sparkles,
  HelpCircle,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Circle,
  Clock,
  AlertTriangle,
} from 'lucide-react'
import { getChapterBySlug, getAdjacentChapters } from '../data/courseData'
import { useProgress } from '../context/ProgressContext'
import DiagramCard from './DiagramCard'
import CodeBlock from './CodeBlock'
import CodeComparison from './CodeComparison'
import ComparisonTable from './ComparisonTable'
import QuizCard from './QuizCard'

const ACCENTS = {
  indigo: { bg: 'bg-indigo-100 dark:bg-indigo-900/40', text: 'text-indigo-600 dark:text-indigo-400' },
  purple: { bg: 'bg-purple-100 dark:bg-purple-900/40', text: 'text-purple-600 dark:text-purple-400' },
  amber: { bg: 'bg-amber-100 dark:bg-amber-900/40', text: 'text-amber-600 dark:text-amber-400' },
  blue: { bg: 'bg-blue-100 dark:bg-blue-900/40', text: 'text-blue-600 dark:text-blue-400' },
  emerald: { bg: 'bg-emerald-100 dark:bg-emerald-900/40', text: 'text-emerald-600 dark:text-emerald-400' },
  pink: { bg: 'bg-pink-100 dark:bg-pink-900/40', text: 'text-pink-600 dark:text-pink-400' },
}

function SectionHeading({ icon: Icon, children, accent = 'indigo' }) {
  const a = ACCENTS[accent] || ACCENTS.indigo
  return (
    <h3 className="flex items-center gap-2 text-base font-bold text-slate-800 dark:text-slate-100 mt-8 mb-3 first:mt-0">
      <span className={`p-1.5 rounded-lg ${a.bg}`}>
        <Icon size={16} className={a.text} />
      </span>
      {children}
    </h3>
  )
}

export default function ChapterView() {
  const { slug } = useParams()
  const chapter = getChapterBySlug(slug)
  const { isComplete, toggleChapter } = useProgress()

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [slug])

  if (!chapter) return <Navigate to="/" replace />

  const { prev, next } = getAdjacentChapters(slug)
  const done = isComplete(chapter.id)

  return (
    <div className="max-w-3xl mx-auto px-4 md:px-8 py-8 section-fade">
      <div className="mb-2 flex items-center gap-2 text-xs text-slate-400 dark:text-slate-500">
        <span>{chapter.moduleTitle}</span>
        <span>/</span>
        <span className="text-slate-500 dark:text-slate-400">Chapter</span>
      </div>

      <div className="flex flex-wrap items-start justify-between gap-3 mb-1">
        <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          {chapter.title}
        </h1>
        <button
          onClick={() => toggleChapter(chapter.id)}
          className={[
            'flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full border transition-colors shrink-0',
            done
              ? 'bg-emerald-50 border-emerald-300 text-emerald-600 dark:bg-emerald-950/40 dark:border-emerald-800 dark:text-emerald-300'
              : 'border-slate-300 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:border-indigo-400 hover:text-indigo-500',
          ].join(' ')}
        >
          {done ? <CheckCircle2 size={14} /> : <Circle size={14} />}
          {done ? 'Completed' : 'Mark as complete'}
        </button>
      </div>

      {chapter.estMinutes && (
        <div className="flex items-center gap-3 mb-8">
          <span className="flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full bg-slate-100 text-slate-500 dark:bg-slate-800/70 dark:text-slate-400">
            <Clock size={12} /> {chapter.estMinutes} min read
          </span>
        </div>
      )}

      {/* a) Overview & Objectives */}
      <SectionHeading icon={Target}>Chapter Overview & Learning Objectives</SectionHeading>
      <div className="chapter-prose">
        <p>{chapter.overview?.summary}</p>
        {chapter.overview?.objectives?.length > 0 && (
          <ul>
            {chapter.overview.objectives.map((o, i) => (
              <li key={i}>{o}</li>
            ))}
          </ul>
        )}
      </div>

      {/* b) Visual Architecture / Flowchart */}
      {chapter.diagram && (
        <>
          <SectionHeading icon={Map} accent="purple">
            Visual Architecture / Flowchart
          </SectionHeading>
          <DiagramCard {...chapter.diagram} />
        </>
      )}

      {/* c) Core Concepts */}
      <SectionHeading icon={Lightbulb} accent="amber">
        Core Concepts & Introduction
      </SectionHeading>
      <div className="chapter-prose">
        {chapter.concepts?.analogy && (
          <div className="rounded-lg bg-amber-50 dark:bg-amber-950/20 border border-amber-200/70 dark:border-amber-900/40 px-4 py-3 mb-3">
            <p className="text-slate-700 dark:text-slate-200 text-sm mb-0">
              <strong>Mental Model:</strong> {chapter.concepts.analogy}
            </p>
          </div>
        )}
        {chapter.concepts?.points?.length > 0 && (
          <ul>
            {chapter.concepts.points.map((p, i) => (
              <li key={i}>{p}</li>
            ))}
          </ul>
        )}
      </div>

      {/* d) Detailed Notes */}
      <SectionHeading icon={NotebookPen} accent="blue">
        Detailed Chapter Notes
      </SectionHeading>
      <div className="chapter-prose">
        {chapter.notes?.sections?.map((s, i) => (
          <div key={i} className="mb-4">
            <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-100 mb-1.5">{s.heading}</h4>
            {s.body.split('\n\n').map((para, pi) => (
              <p key={pi}>{para}</p>
            ))}
          </div>
        ))}
        {chapter.notes?.comparisons?.map((c, i) => <CodeComparison key={i} {...c} />)}
      </div>

      {/* e) Hands-on Examples */}
      {chapter.examples?.length > 0 && (
        <>
          <SectionHeading icon={Terminal} accent="emerald">
            Hands-on Examples & Code Snippets
          </SectionHeading>
          {chapter.examples.map((ex, i) => (
            <div key={i}>
              {ex.description && (
                <p className="text-sm text-slate-600 dark:text-slate-300 mb-2">{ex.description}</p>
              )}
              <CodeBlock title={ex.title} lang={ex.lang} code={ex.code} />
            </div>
          ))}
        </>
      )}

      {/* f) Comparison Tables */}
      {chapter.comparisonTables?.length > 0 && (
        <>
          <SectionHeading icon={Table2} accent="pink">
            Comparison Tables
          </SectionHeading>
          {chapter.comparisonTables.map((t, i) => (
            <ComparisonTable key={i} {...t} />
          ))}
        </>
      )}

      {/* g) Pro Tips & Pitfalls */}
      {(chapter.tips?.proTips?.length > 0 || chapter.tips?.pitfalls?.length > 0) && (
        <>
          <SectionHeading icon={Sparkles} accent="indigo">
            Pro Tips, Pitfalls & Performance Gotchas
          </SectionHeading>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
            {chapter.tips?.proTips?.length > 0 && (
              <div className="rounded-xl border border-indigo-200/70 dark:border-indigo-900/40 bg-indigo-50/50 dark:bg-indigo-950/20 p-4">
                <h5 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-indigo-600 dark:text-indigo-400 mb-2">
                  <Sparkles size={13} /> Pro Tips
                </h5>
                <ul className="space-y-1.5 text-sm text-slate-600 dark:text-slate-300 list-disc pl-4">
                  {chapter.tips.proTips.map((t, i) => (
                    <li key={i}>{t}</li>
                  ))}
                </ul>
              </div>
            )}
            {chapter.tips?.pitfalls?.length > 0 && (
              <div className="rounded-xl border border-red-200/70 dark:border-red-900/40 bg-red-50/50 dark:bg-red-950/20 p-4">
                <h5 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-red-600 dark:text-red-400 mb-2">
                  <AlertTriangle size={13} /> Common Pitfalls
                </h5>
                <ul className="space-y-1.5 text-sm text-slate-600 dark:text-slate-300 list-disc pl-4">
                  {chapter.tips.pitfalls.map((t, i) => (
                    <li key={i}>{t}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </>
      )}

      {/* h) Quiz */}
      {chapter.quiz?.length > 0 && (
        <>
          <SectionHeading icon={HelpCircle} accent="purple">
            Self-Assessment Quiz
          </SectionHeading>
          <QuizCard questions={chapter.quiz} />
        </>
      )}

      <div className="flex items-center justify-between mt-10 pt-6 border-t border-slate-200 dark:border-slate-800">
        {prev ? (
          <Link
            to={`/chapter/${prev.slug}`}
            className="flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400 hover:text-indigo-500 max-w-[45%]"
          >
            <ChevronLeft size={16} className="shrink-0" />
            <span className="truncate">{prev.title}</span>
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link
            to={`/chapter/${next.slug}`}
            className="flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400 hover:text-indigo-500 max-w-[45%] text-right ml-auto"
          >
            <span className="truncate">{next.title}</span>
            <ChevronRight size={16} className="shrink-0" />
          </Link>
        ) : (
          <span />
        )}
      </div>
    </div>
  )
}
