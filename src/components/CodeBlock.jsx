import { useState } from 'react'
import { Check, Copy, FileCode2 } from 'lucide-react'

const KEYWORD = /\b(const|let|var|function|return|import|export|from|default|if|else|for|while|new|class|extends|async|await|try|catch|of|in|typeof|null|undefined|true|false|this|switch|case|break|throw)\b/g
const STRING = /(".*?"|'.*?'|`.*?`)/g
const COMMENT = /(\/\/.*$)/gm
const TAG = /(<\/?[A-Za-z][A-Za-z0-9.]*)/g

function highlight(code) {
  let escaped = code
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')

  escaped = escaped.replace(COMMENT, '<span class="text-slate-400 dark:text-slate-500 italic">$1</span>')
  escaped = escaped.replace(STRING, '<span class="text-emerald-600 dark:text-emerald-400">$1</span>')
  escaped = escaped.replace(TAG, '<span class="text-pink-600 dark:text-pink-400">$1</span>')
  escaped = escaped.replace(KEYWORD, '<span class="text-indigo-600 dark:text-indigo-400 font-medium">$1</span>')
  return escaped
}

export default function CodeBlock({ title, lang = 'jsx', code = '', description }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    } catch {
      /* clipboard unavailable */
    }
  }

  const lines = code.replace(/\n$/, '').split('\n')

  return (
    <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 shadow-sm my-4">
      <div className="flex items-center justify-between px-4 py-2 bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-2 min-w-0">
          <FileCode2 size={14} className="text-indigo-500 shrink-0" />
          <span className="text-xs font-medium text-slate-600 dark:text-slate-300 truncate">
            {title || 'Example'}
          </span>
          <span className="text-[10px] uppercase tracking-wide text-slate-400 dark:text-slate-500 shrink-0">
            {lang}
          </span>
        </div>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1 text-xs px-2 py-1 rounded-md text-slate-500 dark:text-slate-400 hover:bg-slate-200/70 dark:hover:bg-slate-700/60 transition-colors shrink-0"
        >
          {copied ? <Check size={13} className="text-emerald-500" /> : <Copy size={13} />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <div className="overflow-x-auto">
        <pre className="text-[13px] leading-relaxed p-4 font-mono">
          <code>
            {lines.map((line, i) => (
              <div key={i} className="flex">
                <span className="inline-block w-6 text-right mr-3 text-slate-300 dark:text-slate-600 select-none shrink-0">
                  {i + 1}
                </span>
                <span dangerouslySetInnerHTML={{ __html: highlight(line) || '&nbsp;' }} />
              </div>
            ))}
          </code>
        </pre>
      </div>
      {description && (
        <div className="px-4 py-2.5 text-xs text-slate-500 dark:text-slate-400 border-t border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/30">
          {description}
        </div>
      )}
    </div>
  )
}
