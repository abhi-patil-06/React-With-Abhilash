# ReactWithAbhilash

> Part of the **LearnWithAbhilash** open-source educational series.

A modern, interactive, static documentation site for mastering **React.js** — from the Virtual DOM to Redux Toolkit, React Router, and React 19. Built with visual diagrams, mental models, "Good vs Bad" code comparisons, and self-assessment quizzes for every chapter.

**Live demo:** run locally with the steps below (or deploy — see Module 6, Chapter 3 inside the app for a full deployment guide).

## Tech Stack

- ⚡ [Vite](https://vitejs.dev/) — build tooling
- ⚛️ [React 18](https://react.dev/)
- 🎨 [Tailwind CSS](https://tailwindcss.com/) — utility-first styling, dark mode
- 🧩 [Material UI](https://mui.com/) — theming primitives (`ThemeProvider`, `CssBaseline`)
- 🖼️ [lucide-react](https://lucide.dev/) — icon set
- 🧭 [React Router v6](https://reactrouter.com/) — client-side routing

## Getting Started

```bash
npm install
npm run dev
```

Open the URL Vite prints (defaults to `http://localhost:5173`).

```bash
npm run build     # production build → dist/
npm run preview   # preview the production build locally
```

## Project Structure

```
src/
  components/     # Navbar, Sidebar, ChapterView, CodeBlock, DiagramCard,
                  # ComparisonTable, QuizCard, CodeComparison, RoadmapView, StatusTag
  context/        # ThemeContext (dark mode + MUI theme), ProgressContext (chapter tracking)
  data/           # courseData.js (index) + module1.js..module6.js (chapter content)
  App.jsx         # routes
  main.jsx        # entry point
```

## Course Roadmap

1. **The React Foundation & Mental Model** — Virtual DOM, JSX, components, props, `useState`
2. **Interactive UIs & Modern Styling Ecosystem** — events, forms, lists, Tailwind CSS, Material UI
3. **Deep Dive into React Hooks & Side Effects** — `useEffect`, `useRef`, `useMemo`/`useCallback`, custom hooks, React 19
4. **Global State Management & Redux Architecture** — Context API, Redux Toolkit, RTK Query
5. **Navigation, Routing & Data Fetching** — React Router v6+, data loading, error boundaries
6. **Real-World Architecture, Tips & Deployment** — folder structures, code splitting, deployment

Each chapter follows a consistent format: **Overview & Objectives → Visual Diagram → Core Concepts → Detailed Notes → Hands-on Examples → Comparison Tables → Pro Tips & Pitfalls → Self-Assessment Quiz.**

Progress is tracked locally in your browser (`localStorage`) — no backend required.

## Author

**Abhilash Patil** — LearnWithAbhilash series.

## License

MIT — free to use, fork, and adapt for your own learning or teaching.
