import module1 from './module1.js'
import module2 from './module2.js'
import module3 from './module3.js'
import module4 from './module4.js'
import module5 from './module5.js'
import module6 from './module6.js'

const MODULE_META = [
  {
    id: 'module-1',
    order: 1,
    title: 'The React Foundation & Mental Model',
    description: 'Virtual DOM, JSX, components, props, and the useState hook — the bedrock of every React app.',
    chapters: module1,
  },
  {
    id: 'module-2',
    order: 2,
    title: 'Interactive UIs & Modern Styling Ecosystem',
    description: 'Events, forms, lists, conditional rendering, and styling with Tailwind CSS + Material UI.',
    chapters: module2,
  },
  {
    id: 'module-3',
    order: 3,
    title: 'Deep Dive into React Hooks & Side Effects',
    description: 'useEffect, useRef, useMemo/useCallback, custom hooks, and the React 19 hook landscape.',
    chapters: module3,
  },
  {
    id: 'module-4',
    order: 4,
    title: 'Global State Management & Redux Architecture',
    description: 'Context API, Redux Toolkit, RTK Query, and picking the right state tool for the job.',
    chapters: module4,
  },
  {
    id: 'module-5',
    order: 5,
    title: 'Navigation, Routing & Data Fetching',
    description: 'React Router v6+, data fetching patterns, loading states, and error boundaries.',
    chapters: module5,
  },
  {
    id: 'module-6',
    order: 6,
    title: 'Real-World Architecture, Tips & Deployment',
    description: 'Scalable folder structures, code splitting, and shipping your app to the world.',
    chapters: module6,
  },
]

export const modules = MODULE_META.map((mod) => ({
  ...mod,
  chapters: mod.chapters.map((ch) => ({ ...ch, moduleId: mod.id, moduleTitle: mod.title })),
}))

export function getAllChapters() {
  return modules.flatMap((mod) => mod.chapters)
}

export function getChapterBySlug(slug) {
  return getAllChapters().find((ch) => ch.slug === slug)
}

export function getAdjacentChapters(slug) {
  const all = getAllChapters()
  const index = all.findIndex((ch) => ch.slug === slug)
  if (index === -1) return { prev: null, next: null }
  return {
    prev: index > 0 ? all[index - 1] : null,
    next: index < all.length - 1 ? all[index + 1] : null,
  }
}
