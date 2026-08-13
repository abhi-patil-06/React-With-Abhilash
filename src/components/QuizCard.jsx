import { useState } from 'react'
import { HelpCircle, CheckCircle2, XCircle, RotateCcw } from 'lucide-react'

function Question({ q, index }) {
  const [selected, setSelected] = useState(null)
  const answered = selected !== null
  const isCorrect = selected === q.answerIndex

  return (
    <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-4 bg-white dark:bg-slate-900/50">
      <p className="text-sm font-medium text-slate-800 dark:text-slate-100 mb-3">
        <span className="text-indigo-500 mr-1.5">Q{index + 1}.</span>
        {q.question}
      </p>
      <div className="space-y-2">
        {q.options.map((opt, i) => {
          const isSelected = selected === i
          const showCorrect = answered && i === q.answerIndex
          const showWrong = answered && isSelected && i !== q.answerIndex
          return (
            <button
              key={i}
              disabled={answered}
              onClick={() => setSelected(i)}
              className={[
                'w-full text-left text-sm px-3 py-2 rounded-lg border transition-colors flex items-center justify-between gap-2',
                showCorrect
                  ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-950/30 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300'
                  : showWrong
                  ? 'border-red-300 bg-red-50 dark:bg-red-950/30 dark:border-red-800 text-red-600 dark:text-red-300'
                  : 'border-slate-200 dark:border-slate-700 hover:border-indigo-300 dark:hover:border-indigo-600 hover:bg-indigo-50/50 dark:hover:bg-indigo-950/20 text-slate-600 dark:text-slate-300',
                answered ? 'cursor-default' : 'cursor-pointer',
              ].join(' ')}
            >
              <span>{opt}</span>
              {showCorrect && <CheckCircle2 size={16} className="shrink-0" />}
              {showWrong && <XCircle size={16} className="shrink-0" />}
            </button>
          )
        })}
      </div>
      {answered && (
        <div className="mt-3 flex items-start justify-between gap-3">
          <p className="text-xs text-slate-500 dark:text-slate-400 flex-1">
            <span className={isCorrect ? 'text-emerald-600 dark:text-emerald-400 font-semibold' : 'text-red-500 font-semibold'}>
              {isCorrect ? 'Correct — ' : 'Not quite — '}
            </span>
            {q.explanation}
          </p>
          <button
            onClick={() => setSelected(null)}
            className="text-xs flex items-center gap-1 text-slate-400 hover:text-indigo-500 shrink-0"
          >
            <RotateCcw size={12} /> Retry
          </button>
        </div>
      )}
    </div>
  )
}

export default function QuizCard({ questions = [] }) {
  if (!questions.length) return null
  return (
    <div className="rounded-xl border border-purple-200/70 dark:border-purple-900/40 bg-gradient-to-br from-purple-50/60 via-white to-indigo-50/40 dark:from-purple-950/20 dark:via-slate-900 dark:to-indigo-950/10 p-4 my-4">
      <div className="flex items-center gap-2 mb-4">
        <div className="p-1.5 rounded-lg bg-purple-100 dark:bg-purple-900/40">
          <HelpCircle size={15} className="text-purple-600 dark:text-purple-400" />
        </div>
        <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
          Self-Assessment Quiz
        </h4>
      </div>
      <div className="space-y-3">
        {questions.map((q, i) => (
          <Question key={i} q={q} index={i} />
        ))}
      </div>
    </div>
  )
}
