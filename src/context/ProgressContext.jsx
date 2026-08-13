import { createContext, useContext, useEffect, useMemo, useState } from 'react'

const ProgressContext = createContext(null)
const STORAGE_KEY = 'lwa-react-progress'

function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : {}
  } catch {
    return {}
  }
}

export function ProgressProvider({ children, totalChapters = 0 }) {
  const [completed, setCompleted] = useState(loadProgress)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(completed))
  }, [completed])

  const toggleChapter = (chapterId) => {
    setCompleted((prev) => ({ ...prev, [chapterId]: !prev[chapterId] }))
  }

  const isComplete = (chapterId) => Boolean(completed[chapterId])

  const completedCount = useMemo(
    () => Object.values(completed).filter(Boolean).length,
    [completed]
  )

  const percent = totalChapters > 0 ? Math.round((completedCount / totalChapters) * 100) : 0

  const resetProgress = () => setCompleted({})

  const value = useMemo(
    () => ({ completed, toggleChapter, isComplete, completedCount, percent, totalChapters, resetProgress }),
    [completed, completedCount, percent, totalChapters]
  )

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>
}

export function useProgress() {
  const ctx = useContext(ProgressContext)
  if (!ctx) throw new Error('useProgress must be used within ProgressProvider')
  return ctx
}
