import { Table2 } from 'lucide-react'

export default function ComparisonTable({ title, headers = [], rows = [] }) {
  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden my-4 bg-white dark:bg-slate-900/60">
      {title && (
        <div className="flex items-center gap-2 px-4 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50">
          <Table2 size={15} className="text-purple-500" />
          <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-100">{title}</h4>
        </div>
      )}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-slate-50/70 dark:bg-slate-800/30">
              {headers.map((h, i) => (
                <th
                  key={i}
                  className="text-left font-semibold text-slate-700 dark:text-slate-200 px-4 py-2.5 whitespace-nowrap border-b border-slate-200 dark:border-slate-800"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, ri) => (
              <tr
                key={ri}
                className="odd:bg-white even:bg-slate-50/50 dark:odd:bg-transparent dark:even:bg-slate-800/20 hover:bg-indigo-50/60 dark:hover:bg-indigo-950/20 transition-colors"
              >
                {row.map((cell, ci) => (
                  <td
                    key={ci}
                    className="px-4 py-2.5 text-slate-600 dark:text-slate-300 border-b border-slate-100 dark:border-slate-800/60 align-top"
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
