import { Map } from 'lucide-react'

export default function DiagramCard({ title, ascii, caption }) {
  return (
    <div className="rounded-xl border border-indigo-200/70 dark:border-indigo-900/50 bg-gradient-to-br from-indigo-50 via-white to-purple-50 dark:from-indigo-950/40 dark:via-slate-900 dark:to-purple-950/20 shadow-glass my-4 overflow-hidden">
      <div className="flex items-center gap-2 px-4 py-3 border-b border-indigo-200/60 dark:border-indigo-900/40">
        <div className="p-1.5 rounded-lg bg-indigo-100 dark:bg-indigo-900/50">
          <Map size={15} className="text-indigo-600 dark:text-indigo-400" />
        </div>
        <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-100">{title}</h4>
      </div>
      <div className="p-4 overflow-x-auto">
        <pre className="ascii-diagram">{ascii}</pre>
      </div>
      {caption && (
        <div className="px-4 pb-4 text-xs text-slate-500 dark:text-slate-400">{caption}</div>
      )}
    </div>
  )
}
