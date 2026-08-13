import React from 'react'
import ReactDOM from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import App from './App.jsx'
import { ThemeModeProvider } from './context/ThemeContext.jsx'
import './index.css'

// HashRouter keeps every route on index.html (URLs look like /#/chapter/slug),
// so the site works unmodified on any static host (GitHub Pages, Vercel, Netlify,
// S3, etc.) without needing SPA rewrite rules.
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <HashRouter>
      <ThemeModeProvider>
        <App />
      </ThemeModeProvider>
    </HashRouter>
  </React.StrictMode>
)
