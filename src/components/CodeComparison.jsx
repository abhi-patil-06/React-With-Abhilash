import CodeBlock from './CodeBlock'
import { ThumbsUp, ThumbsDown } from 'lucide-react'

export default function CodeComparison({ title, good, bad, explanation }) {
  return (
    <div className="my-4">
      {title && <h5 className="text-sm font-semibold text-slate-800 dark:text-slate-100 mb-2">{title}</h5>}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div>
          <div className="flex items-center gap-1.5 mb-1.5 text-emerald-600 dark:text-emerald-400 text-xs font-semibold uppercase tracking-wide">
            <ThumbsUp size={13} /> Good
          </div>
          <CodeBlock lang={good.lang || 'jsx'} code={good.code} />
        </div>
        <div>
          <div className="flex items-center gap-1.5 mb-1.5 text-red-500 dark:text-red-400 text-xs font-semibold uppercase tracking-wide">
            <ThumbsDown size={13} /> Bad
          </div>
          <CodeBlock lang={bad.lang || 'jsx'} code={bad.code} />
        </div>
      </div>
      {explanation && (
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 bg-slate-50 dark:bg-slate-800/40 rounded-lg px-3 py-2 border border-slate-200 dark:border-slate-800">
          {explanation}
        </p>
      )}
    </div>
  )
}
