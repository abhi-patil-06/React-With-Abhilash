import { useState } from 'react'
import { Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import Sidebar from './components/Sidebar'
import RoadmapView from './components/RoadmapView'
import ChapterView from './components/ChapterView'
import { ProgressProvider } from './context/ProgressContext'
import { getAllChapters } from './data/courseData'

export default function App() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const totalChapters = getAllChapters().length

  return (
    <ProgressProvider totalChapters={totalChapters}>
      <div className="min-h-screen flex flex-col">
        <Navbar onMenuClick={() => setMobileOpen(true)} />
        <div className="flex flex-1">
          <Sidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />
          <main className="flex-1 min-w-0">
            <Routes>
              <Route path="/" element={<RoadmapView />} />
              <Route path="/chapter/:slug" element={<ChapterView />} />
              <Route path="*" element={<RoadmapView />} />
            </Routes>
          </main>
        </div>
      </div>
    </ProgressProvider>
  )
}
