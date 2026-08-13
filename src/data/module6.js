export default [
  {
    id: 'm6-ch1',
    slug: 'feature-vs-layer-folder-structure',
    title: 'File & Folder Structures for Scalable Enterprise Apps',
    estMinutes: 22,
    overview: {
      summary:
        'As a React codebase grows past a handful of screens, the way you organize files matters more than any single component pattern. This chapter compares feature-based and layer-based (type-based) folder structures, explains when each wins, and walks through a concrete folder tree for a mid-size enterprise app.',
      objectives: [
        'Distinguish feature-based structure from layer-based (type-based) structure',
        'Recognize the scalability and coupling problems layer-based structure creates as an app grows',
        'Design a feature-first folder tree for a mid-size app with shared/common code',
        'Decide when a hybrid approach is appropriate',
        'Apply naming and co-location conventions that reduce onboarding time for new engineers',
        'Avoid common folder-structure pitfalls that cause painful refactors later',
      ],
    },
    diagram: {
      title: 'Feature-based folder tree for a mid-size app',
      ascii: `src/
├── app/                 (root App, providers, router)
│   ├── App.jsx
│   ├── router.jsx
│   └── providers.jsx
├── features/
│   ├── auth/
│   │   ├── components/  (LoginForm, SignupForm)
│   │   ├── hooks/       (useAuth, useSession)
│   │   ├── api/         (authApi.js)
│   │   ├── store/       (authSlice.js)
│   │   └── index.js     (public exports only)
│   ├── orders/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── api/
│   │   └── index.js
│   └── dashboard/
│       ├── components/
│       ├── hooks/
│       └── index.js
├── shared/
│   ├── components/      (Button, Modal, DataTable)
│   ├── hooks/           (useDebounce, useLocalStorage)
│   ├── utils/           (formatDate, currency)
│   └── constants/
└── main.jsx`,
      caption:
        'Each feature is a vertical slice owning its own components, hooks, API calls and state; shared/ holds only truly cross-feature code.',
    },
    concepts: {
      analogy:
        'Think of a hospital. A layer-based structure is like grouping every doctor in one wing, every nurse in another, and every piece of equipment in a third — so treating one patient means walking through the entire building. A feature-based structure is like organizing by department (cardiology, pediatrics, radiology), where each department has its own doctors, nurses and equipment close together. When a patient needs cardiology, everything relevant lives in one place.',
      points: [
        'Layer-based structure groups files by technical type: components/, hooks/, services/, reducers/',
        'Feature-based structure groups files by business capability: auth/, orders/, dashboard/',
        'Layer-based structure feels fine for small apps but forces "shotgun surgery" across folders as features grow',
        'Feature-based structure keeps related code physically close, so a change to "orders" mostly touches the orders/ folder',
        'A shared/ (or common/) folder still exists for genuinely reusable, feature-agnostic building blocks',
        'Large enterprise codebases often add a thin app/ or core/ layer for routing, providers and global config',
      ],
    },
    notes: {
      sections: [
        {
          heading: 'Why layer-based structure breaks down at scale',
          body:
            'In a layer-based structure, all components live in one components/ folder, all hooks in one hooks/ folder, and so on. For a 5-screen app this is perfectly fine — there is not enough code yet for the downsides to matter.\n\nOnce the app reaches 30, 50 or 100+ components, the components/ folder becomes a flat (or deeply nested-by-guessing) list where nothing indicates which files belong together. Adding a feature like "invoices" means touching components/, hooks/, api/, and store/ — four unrelated folders for one logical change. New engineers cannot tell what "invoices" even consists of without grep-ing the whole tree.',
        },
        {
          heading: 'How feature-based structure fixes coupling and onboarding',
          body:
            'In a feature-based (also called "vertical slice" or "module") structure, everything needed to understand and change the "orders" feature lives inside features/orders/. A new hire assigned to fix an orders bug opens one folder, not four.\n\nEach feature folder exposes a small public surface (typically an index.js that re-exports only what other features are allowed to import), which keeps internal components, hooks and API helpers private to the feature. This naturally discourages tight coupling between features, because reaching into another feature\'s internals requires an explicit, visible import path.',
        },
        {
          heading: 'What still belongs in a shared layer',
          body:
            'Feature-based does not mean "no shared code." Truly generic UI (Button, Modal, DataTable), generic hooks (useDebounce, useLocalStorage) and generic utilities (formatDate, currency formatting) belong in shared/ or common/ because multiple unrelated features need them and they carry no business logic of their own.\n\nThe test is simple: if a piece of code encodes a business rule specific to one domain (e.g. "an order is refundable within 30 days"), it belongs inside that feature. If it is a pure, domain-agnostic building block, it belongs in shared/.',
        },
        {
          heading: 'When a hybrid structure makes sense',
          body:
            'Very large enterprise apps sometimes combine both ideas: feature-based at the top level, with a light layer-based split inside each feature (components/, hooks/, api/, store/) for consistency across features. This is the tree shown in the diagram above — it gives predictability (every feature has the same internal shape) while still keeping business boundaries intact at the top level.\n\nSmall apps and simple marketing sites, on the other hand, may never need feature-based structure at all — a flat components/ and pages/ split is enough, and introducing "features" prematurely just adds ceremony.',
        },
      ],
      comparisons: [
        {
          title: 'Adding a new "invoices" capability',
          good: {
            lang: 'jsx',
            code: `// Feature-based: one new folder, self-contained
src/features/invoices/
  components/InvoiceList.jsx
  hooks/useInvoices.js
  api/invoicesApi.js
  index.js

// Other code imports only the public surface
import { InvoiceList, useInvoices } from '@/features/invoices';`,
          },
          bad: {
            lang: 'jsx',
            code: `// Layer-based: the same feature is scattered across
// four unrelated top-level folders
src/components/InvoiceList.jsx
src/hooks/useInvoices.js
src/services/invoicesApi.js
src/store/invoicesSlice.js

// Nothing in the tree signals these four files
// belong to the same feature`,
          },
          explanation:
            'Co-locating everything an invoices feature needs makes the change easy to review, easy to delete, and easy to hand to a new engineer. Scattering it across type-based folders hides the relationship and multiplies the number of places a reviewer must check.',
        },
      ],
    },
    examples: [
      {
        title: 'Feature module public surface (index.js)',
        lang: 'jsx',
        code: `// src/features/orders/index.js
// Only export what other features/pages are allowed to use.
export { OrderList } from './components/OrderList';
export { OrderDetails } from './components/OrderDetails';
export { useOrders } from './hooks/useOrders';

// Internals like ./api/ordersApi.js and ./store/ordersSlice.js
// stay private to this feature and are never imported directly
// from outside features/orders.`,
        description:
          'A single entry point keeps the feature\'s internal file layout free to change without breaking other features.',
      },
      {
        title: 'Shared vs feature-specific hook',
        lang: 'jsx',
        code: `// shared/hooks/useDebounce.js — generic, no business logic
export function useDebounce(value, delayMs = 300) {
  const [debounced, setDebounced] = React.useState(value);
  React.useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(id);
  }, [value, delayMs]);
  return debounced;
}

// features/orders/hooks/useOrders.js — encodes business rules
export function useOrders(customerId) {
  return useQuery(['orders', customerId], () =>
    ordersApi.fetchOrdersForCustomer(customerId)
  );
}`,
        description:
          'useDebounce has zero knowledge of orders or customers, so it belongs in shared/; useOrders is domain-specific and belongs inside the feature.',
      },
    ],
    comparisonTables: [
      {
        title: 'Feature-based vs layer-based folder structure',
        headers: ['Aspect', 'Feature-based', 'Layer-based (type-based)'],
        rows: [
          [
            'Scalability',
            'Scales well past 50+ components — each feature stays self-contained',
            'Degrades quickly; shared folders become huge, unnavigable dumping grounds',
          ],
          [
            'Onboarding ease',
            'New engineers open one folder to see everything about a feature',
            'New engineers must jump across components/, hooks/, services/, store/ to piece a feature together',
          ],
          [
            'Coupling',
            'Encourages loose coupling; features expose a small public surface',
            'Encourages accidental coupling; anything can import anything from a flat folder',
          ],
          [
            'Refactor friction',
            'Low — deleting or moving a feature usually means deleting one folder',
            'High — removing a feature means hunting across every type-based folder',
          ],
          [
            'Best fit',
            'Mid-size to large enterprise apps with distinct business domains',
            'Small apps, prototypes, or teams of 1-2 where the overhead of feature folders is not justified',
          ],
        ],
      },
    ],
    tips: {
      proTips: [
        'Give every feature an index.js that acts as its public API — never import a feature\'s internal file directly from outside it',
        'Keep shared/ intentionally small; if a "shared" file is only used by one feature, move it back into that feature',
        'Use the same internal folder shape (components/, hooks/, api/) across all features so the structure is predictable',
        'Name folders after business capabilities (orders, billing, onboarding), not technical patterns (containers, wrappers)',
        'Revisit structure at natural milestones (10, 30, 50 components) rather than trying to design the perfect tree upfront',
      ],
      pitfalls: [
        'Introducing feature-based structure on day one of a tiny app, adding ceremony with no payoff yet',
        'Letting features import each other\'s internal files directly, recreating the same coupling layer-based structure had',
        'Turning shared/ into a second layer-based dump for anything you did not know where to put',
        'Mixing both structures inconsistently across the codebase, so no one can predict where a file lives',
        'Over-nesting folders (components/common/ui/buttons/PrimaryButton/index.jsx) when a flatter tree would be just as clear',
      ],
    },
    quiz: [
      {
        question:
          'What is the main problem with a layer-based (type-based) folder structure as an app grows?',
        options: [
          'It makes the initial setup slower',
          'Files belonging to the same feature end up scattered across unrelated top-level folders',
          'It cannot be used with TypeScript',
          'It requires more npm dependencies',
        ],
        answerIndex: 1,
        explanation:
          'Layer-based structure groups by technical type, so a single feature\'s components, hooks and API calls live in different folders, forcing changes to touch many unrelated places.',
      },
      {
        question:
          'In a feature-based structure, what is the purpose of a feature\'s index.js file?',
        options: [
          'To list every file in the feature for documentation purposes',
          'To define the feature\'s routes only',
          'To expose a small, intentional public surface while keeping internals private',
          'To store the feature\'s CSS variables',
        ],
        answerIndex: 2,
        explanation:
          'The index.js re-exports only what other parts of the app should use, discouraging other features from reaching into internal files and reducing coupling.',
      },
      {
        question:
          'Which piece of code belongs in a shared/ folder rather than inside a specific feature?',
        options: [
          'A hook that fetches orders for a specific customer',
          'A component that encodes the 30-day refund business rule',
          'A generic useDebounce hook with no domain knowledge',
          'The orders feature\'s Redux slice',
        ],
        answerIndex: 2,
        explanation:
          'shared/ should only hold domain-agnostic building blocks; anything encoding business rules belongs inside the owning feature.',
      },
      {
        question:
          'According to the comparison, which scenario is the best fit for layer-based structure?',
        options: [
          'A large enterprise app with many distinct business domains',
          'A small app or prototype built by one or two engineers',
          'A monorepo with 10+ teams',
          'An app expected to reach 100+ components',
        ],
        answerIndex: 1,
        explanation:
          'For small apps and prototypes, the overhead of feature folders is not justified, so a simpler layer-based split is often good enough.',
      },
    ],
  },
  {
    id: 'm6-ch2',
    slug: 'code-splitting-and-lazy-loading',
    title: 'Code Splitting & Lazy Loading',
    estMinutes: 20,
    overview: {
      summary:
        'Shipping every screen of your app in a single JavaScript bundle means users pay the download cost of features they may never visit. This chapter covers React.lazy and Suspense, route-based code splitting, how to think about bundle analysis, and — just as importantly — when splitting hurts more than it helps.',
      objectives: [
        'Explain what code splitting is and why it improves initial load performance',
        'Use React.lazy and Suspense to lazily load a component',
        'Implement route-based code splitting so each route ships its own chunk',
        'Read a bundle analyzer output to find splitting opportunities',
        'Recognize situations where splitting adds overhead without real benefit',
        'Avoid common mistakes like forgetting Suspense fallbacks or over-splitting small components',
      ],
    },
    diagram: {
      title: 'Route-based code splitting request flow',
      ascii: `Without splitting:
  Browser ──► main.bundle.js (2.4 MB) ──► parse+run everything
             (Home, Dashboard, Admin, Reports all included)

With route-based splitting:
  Browser ──► main.bundle.js (180 KB: shell + router)
                 │
                 ▼ user visits "/dashboard"
             dashboard.chunk.js (90 KB) ──► fetched on demand
                 │
                 ▼ user visits "/admin" (rare)
             admin.chunk.js (60 KB) ──► fetched only if visited

  Suspense fallback (spinner) shown while each chunk downloads`,
      caption:
        'Only the shell and the current route\'s chunk are downloaded up front; other routes load on demand.',
    },
    concepts: {
      analogy:
        'Imagine a streaming service that made you download an entire season of a show before watching episode one. Most viewers only watch episode one. Code splitting is like streaming episode by episode: you download the shell (the player UI) immediately, and each episode (route) downloads only when the viewer actually clicks it.',
      points: [
        'A bundler (Vite/Rollup) can split code into separate chunks instead of one giant file',
        'React.lazy() turns a normal import into a lazy one that returns a chunk only when rendered',
        'Suspense provides the fallback UI to show while a lazy chunk is still downloading',
        'Route-based splitting is the highest-value place to split, since users rarely visit every route in one session',
        'Not every component benefits from splitting — tiny components can cost more in extra network requests than they save',
        'A bundle analyzer visualizes chunk sizes so you can target the biggest wins first',
      ],
    },
    notes: {
      sections: [
        {
          heading: 'React.lazy and Suspense fundamentals',
          body:
            'React.lazy(() => import(\'./Component\')) tells the bundler to put Component in its own chunk instead of the main bundle. The import happens only when that lazy component is first rendered, at which point the browser fetches the chunk over the network.\n\nBecause fetching takes time, React needs something to render while it waits — that is the job of <Suspense fallback={...}>. Any lazy component rendered inside a Suspense boundary will show the fallback (typically a spinner or skeleton) until its chunk resolves, then swap in the real component.',
        },
        {
          heading: 'Route-based splitting: the highest-leverage pattern',
          body:
            'Most React apps get the majority of their code-splitting benefit from splitting at the route level, not the component level. A typical enterprise app might have a Dashboard, an Admin panel, a Reports section and a Settings page — a user logging in to check their dashboard should not have to download the Admin panel\'s code.\n\nWrapping each route\'s lazy import in React.lazy and rendering the router inside a single top-level Suspense (or one per route) means the initial bundle only contains the app shell, the router, and whichever route the user lands on first.',
        },
        {
          heading: 'Reading a bundle analyzer',
          body:
            'Tools like rollup-plugin-visualizer (for Vite/Rollup) or webpack-bundle-analyzer render your production build as a treemap: bigger boxes mean bigger chunks. The workflow is to build for production, open the visualizer, and look for two things — a single chunk that is disproportionately large, and duplicate copies of the same library pulled into multiple chunks.\n\nA disproportionately large chunk usually means a route or feature that should be split further, or a heavy dependency (a charting library, a rich text editor, a PDF generator) that should be lazy-loaded only where it is actually used rather than imported at the top of a shared file.',
        },
        {
          heading: 'When NOT to split',
          body:
            'Code splitting is not free — each split point becomes a separate network request, and on a slow connection several small requests can be slower than one slightly larger bundle already in the cache. Splitting a component that is used on almost every page (like a header or a primary button) usually hurts, because it will be fetched immediately anyway, just with extra request overhead.\n\nAs a rule of thumb: split at natural navigation boundaries (routes, modals that are rarely opened, admin-only sections) and around genuinely heavy, rarely-used dependencies. Do not split components purely because they "feel big" in source code — source size and shipped bundle impact are not the same thing.',
        },
      ],
      comparisons: [
        {
          title: 'Lazy-loading a rarely used, heavy feature',
          good: {
            lang: 'jsx',
            code: `// Only loaded when the user opens the report export modal
const ReportExportModal = React.lazy(() =>
  import('./features/reports/ReportExportModal')
);

function ReportsPage() {
  const [open, setOpen] = React.useState(false);
  return (
    <>
      <button onClick={() => setOpen(true)}>Export report</button>
      {open && (
        <Suspense fallback={<Spinner />}>
          <ReportExportModal onClose={() => setOpen(false)} />
        </Suspense>
      )}
    </>
  );
}`,
          },
          bad: {
            lang: 'jsx',
            code: `// Heavy PDF-generation library imported eagerly,
// even though most visitors never open the export modal
import ReportExportModal from './features/reports/ReportExportModal';
import 'pdf-generation-lib'; // ships to every visitor's main bundle

function ReportsPage() {
  const [open, setOpen] = React.useState(false);
  return (
    <>
      <button onClick={() => setOpen(true)}>Export report</button>
      {open && <ReportExportModal onClose={() => setOpen(false)} />}
    </>
  );
}`,
          },
          explanation:
            'The heavy PDF export feature is only needed by a fraction of visitors, so lazily loading it keeps the initial bundle small; importing it eagerly forces every visitor to download code they may never use.',
        },
      ],
    },
    examples: [
      {
        title: 'Route-based splitting with React Router',
        lang: 'jsx',
        code: `import { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';

const Dashboard = lazy(() => import('./pages/Dashboard'));
const AdminPanel = lazy(() => import('./pages/AdminPanel'));
const Reports = lazy(() => import('./pages/Reports'));

function App() {
  return (
    <Suspense fallback={<div className="page-spinner">Loading...</div>}>
      <Routes>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/admin" element={<AdminPanel />} />
        <Route path="/reports" element={<Reports />} />
      </Routes>
    </Suspense>
  );
}`,
        description:
          'Each page component becomes its own chunk; visiting /dashboard never downloads the AdminPanel or Reports code.',
      },
      {
        title: 'Analyzing the production bundle with Vite',
        lang: 'bash',
        code: `# Install the visualizer plugin
npm install --save-dev rollup-plugin-visualizer

# vite.config.js
# import { visualizer } from 'rollup-plugin-visualizer';
# plugins: [react(), visualizer({ open: true, gzipSize: true })]

# Build for production; the analyzer opens an interactive treemap
npm run build`,
        description:
          'Building with the visualizer plugin generates a treemap of every chunk\'s gzip size, making oversized chunks easy to spot.',
      },
    ],
    comparisonTables: [
      {
        title: 'When to split vs when to keep bundled',
        headers: ['Scenario', 'Split it (React.lazy)', 'Keep it bundled'],
        rows: [
          [
            'Route only some users visit (Admin, Reports)',
            'Yes — most visitors never pay for it',
            '—',
          ],
          [
            'Header, footer, primary nav',
            'No — used on every page anyway',
            'Yes — bundle it in the main chunk',
          ],
          [
            'Heavy rarely-used modal (PDF export, rich text editor)',
            'Yes — load only when opened',
            '—',
          ],
          [
            'Tiny presentational component (Badge, Tag)',
            'No — request overhead outweighs the savings',
            'Yes — bundle it',
          ],
        ],
      },
    ],
    tips: {
      proTips: [
        'Always wrap React.lazy components in a Suspense boundary with a meaningful fallback, not a blank screen',
        'Split at route boundaries first — it is the lowest-effort, highest-impact place to start',
        'Lazy-load heavy third-party libraries (charts, PDF, rich text) at the point of use, not at the top of a shared file',
        'Run a bundle analyzer after every significant feature addition to catch regressions early',
        'Prefetch a likely-next chunk (e.g. on hover of a nav link) to hide the network delay for common navigation paths',
      ],
      pitfalls: [
        'Forgetting a Suspense fallback, causing the whole tree to throw or show nothing while a chunk loads',
        'Splitting components that render on nearly every page, adding network overhead for no real benefit',
        'Not measuring before splitting, so effort goes into chunks that were never big problems',
        'Wrapping every single lazy component in its own Suspense boundary, causing multiple staggered spinners on one page',
        'Assuming code splitting fixes a slow app when the real bottleneck is unnecessary re-renders or a slow API',
      ],
    },
    quiz: [
      {
        question: 'What does React.lazy(() => import(\'./Component\')) actually do?',
        options: [
          'It deletes the component from the bundle entirely',
          'It tells the bundler to place the component in its own chunk, fetched only when rendered',
          'It converts the component into a server component',
          'It disables the component\'s state',
        ],
        answerIndex: 1,
        explanation:
          'React.lazy wraps a dynamic import so the bundler creates a separate chunk that downloads on demand the first time the component renders.',
      },
      {
        question: 'What is the role of a Suspense boundary around a lazy component?',
        options: [
          'It caches the component permanently after first load',
          'It shows a fallback UI while the lazy chunk is downloading',
          'It converts the component to be server-side rendered',
          'It prevents the component from ever re-rendering',
        ],
        answerIndex: 1,
        explanation:
          'Suspense renders its fallback prop until the wrapped lazy component\'s chunk has finished downloading and resolving.',
      },
      {
        question: 'Which is generally the highest-leverage place to introduce code splitting?',
        options: [
          'Every small presentational component like a Badge or Tag',
          'Route-level boundaries, since users rarely visit every route in one session',
          'The main App shell component',
          'Global CSS files',
        ],
        answerIndex: 1,
        explanation:
          'Route-based splitting avoids shipping code for screens the user may never visit, giving the biggest reduction in initial bundle size for the least effort.',
      },
      {
        question: 'Why might splitting a tiny, frequently-used component hurt performance?',
        options: [
          'Tiny components cannot be split by bundlers at all',
          'The extra network request overhead can outweigh the small savings, especially since it loads immediately anyway',
          'It causes a memory leak in React',
          'It disables tree-shaking for the whole app',
        ],
        answerIndex: 1,
        explanation:
          'A component used on nearly every page will be fetched right away regardless, so splitting it just adds request overhead without meaningfully reducing what most users download.',
      },
    ],
  },
  {
    id: 'm6-ch3',
    slug: 'deployment-vercel-netlify-github-pages-repo-showcase',
    title: 'Deployment Guide: Vercel, Netlify, GitHub Pages & Repo Showcase Tips',
    estMinutes: 25,
    overview: {
      summary:
        'A great React app still needs to get in front of people. This chapter walks through deploying a Vite + React app on Vercel, Netlify, and GitHub Pages step by step, then covers how to polish the GitHub repository itself — badges, demo GIFs, pinned repos, and clean commit history — so recruiters and hiring managers take the project seriously.',
      objectives: [
        'Deploy a Vite + React app to Vercel using both the dashboard and the CLI',
        'Deploy the same app to Netlify, including the build command and publish directory',
        'Configure GitHub Pages deployment with the correct base path for a Vite app',
        'Compare the three hosting options across setup effort, custom domains, and build minutes',
        'Add recruiter-friendly polish to a GitHub repo: badges, README structure, demo media',
        'Curate pinned repositories and commit history to present a professional portfolio',
      ],
    },
    diagram: {
      title: 'CI/CD deploy pipeline for a static React app',
      ascii: `Developer
   │  git push origin main
   ▼
GitHub repository
   │  triggers hosted build (Vercel/Netlify)
   │  or a GitHub Actions workflow (Pages)
   ▼
Build step
   npm install
   npm run build   ──►  dist/ (static HTML/CSS/JS)
   ▼
Deploy step
   upload dist/ to hosting platform
   ▼
Global CDN
   ▼
https://your-app.vercel.app   (or netlify.app / github.io)
   │
   ▼
End user's browser`,
      caption:
        'Every push to the main branch triggers an automatic build-and-deploy pipeline that ends with static files served from a global CDN.',
    },
    concepts: {
      analogy:
        'Deploying a static site is like publishing a book: writing the manuscript (your code) is only half the job. You still need a printer (the build step that turns source into dist/), a distributor (the CDN that pushes copies close to every reader), and a storefront (your live URL). Vercel, Netlify and GitHub Pages are three different publishers offering slightly different printing and distribution deals — the manuscript barely changes, but the deal you pick affects speed, cost and control.',
      points: [
        'A Vite React app builds to a dist/ folder of plain static files — no server code required to host it',
        'Vercel and Netlify auto-detect the Vite build command and publish directory with almost no configuration',
        'GitHub Pages needs an explicit base path in vite.config.js matching the repository name',
        'All three platforms redeploy automatically on every push to the connected branch',
        'A polished README and repo presentation matter almost as much as the code for someone evaluating your work in 30 seconds',
        'Pinned repositories and commit history are often the first things a recruiter actually looks at on your GitHub profile',
      ],
    },
    notes: {
      sections: [
        {
          heading: 'Deploying to Vercel',
          body:
            'Vercel is built by the creators of Next.js and has first-class support for Vite out of the box. The fastest path is through the dashboard: import the GitHub repository, let Vercel auto-detect "Vite" as the framework preset (build command npm run build, output directory dist), and click Deploy. Every subsequent push to main triggers a new production deployment automatically, and every pull request gets its own preview URL.\n\nThe same result is achievable entirely from the terminal using the Vercel CLI, which is useful for scripting deploys or deploying without connecting GitHub at all.',
        },
        {
          heading: 'Deploying to Netlify',
          body:
            'Netlify\'s flow is nearly identical in spirit: connect the GitHub repository, specify the build command (npm run build) and publish directory (dist), and Netlify handles the rest. Netlify is also configurable through a netlify.toml file committed to the repo, which is the more reproducible option for teams since the build settings live in version control instead of only in the dashboard.\n\nNetlify also supports drag-and-drop deploys of an already-built dist/ folder for quick one-off demos, and the Netlify CLI mirrors Vercel\'s CLI workflow for scripted deploys.',
        },
        {
          heading: 'Deploying to GitHub Pages',
          body:
            'GitHub Pages is free and lives inside the same repository as the code, which makes it attractive for portfolio projects, but it requires one extra piece of configuration that trips up most beginners: Vite needs to know the app will be served from a subpath like https://username.github.io/repo-name/, not the domain root. That means setting base: \'/repo-name/\' in vite.config.js before building.\n\nThe most reliable way to automate this is a GitHub Actions workflow that builds the app and publishes dist/ to the gh-pages branch (or directly via the Pages deployment action) on every push to main, rather than manually running a deploy script from a local machine.',
        },
        {
          heading: 'Polishing the repository for recruiters',
          body:
            'A recruiter or hiring manager typically spends under a minute on a repo before deciding whether to look closer. A README with a one-line project description, a live demo link, a short GIF or screenshot of the app in action, a "Tech Stack" section, and badges (build status, license, deploy status) communicates professionalism instantly, before a single line of code is read.\n\nBeyond the README, curate the GitHub profile itself: pin the 4-6 strongest repositories (Settings > Customize your pins), write meaningful commit messages instead of "fix" or "update", and avoid force-pushing over history that shows real incremental progress. A profile with pinned, well-documented, deployed projects reads as someone who ships — which is exactly what is being evaluated.',
        },
      ],
      comparisons: [
        {
          title: 'Netlify build configuration: committed vs dashboard-only',
          good: {
            lang: 'jsx',
            code: `// netlify.toml (committed to the repo root)
[build]
  command = "npm run build"
  publish = "dist"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200`,
          },
          bad: {
            lang: 'jsx',
            code: `// No netlify.toml at all — build command and
// publish directory only exist inside the Netlify
// dashboard's UI settings, invisible to teammates
// reading the repo, and easy to lose if the site
// is ever recreated or transferred to another owner.`,
          },
          explanation:
            'Committing build settings as netlify.toml keeps them version-controlled and reproducible for any teammate or future maintainer, instead of hidden inside a dashboard only one person can see.',
        },
      ],
    },
    examples: [
      {
        title: 'Deploying to Vercel via the CLI',
        lang: 'bash',
        code: `# Install the Vercel CLI globally (one-time)
npm install -g vercel

# From the project root, log in and link the project
vercel login
vercel

# Ship subsequent changes straight to production
vercel --prod`,
        description:
          'The Vercel CLI builds and deploys the current directory, prompting for project settings on first run and reusing them afterwards.',
      },
      {
        title: 'Deploying to Netlify via the CLI',
        lang: 'bash',
        code: `# Install the Netlify CLI globally (one-time)
npm install -g netlify-cli

# Log in, then initialize (links to a new or existing site)
netlify login
netlify init

# Build locally, then deploy the dist/ folder to production
npm run build
netlify deploy --prod --dir=dist`,
        description:
          'netlify deploy uploads a pre-built dist/ folder, which is also handy for quick manual redeploys without a full CI run.',
      },
      {
        title: 'GitHub Pages base path configuration',
        lang: 'jsx',
        code: `// vite.config.js
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Must match the repository name exactly, with leading
  // and trailing slashes, e.g. https://user.github.io/react-with-abhilash/
  base: '/react-with-abhilash/',
});`,
        description:
          'Without a correct base path, a GitHub Pages build loads with broken asset URLs because the app assumes it is served from the domain root.',
      },
      {
        title: 'GitHub Actions workflow to deploy to GitHub Pages',
        lang: 'bash',
        code: `# .github/workflows/deploy.yml (conceptual outline, YAML)
# name: Deploy to GitHub Pages
# on:
#   push:
#     branches: [main]
# jobs:
#   build-and-deploy:
#     runs-on: ubuntu-latest
#     steps:
#       - uses: actions/checkout@v4
#       - uses: actions/setup-node@v4
#         with: { node-version: 20 }
#       - run: npm install
#       - run: npm run build
#       - uses: peaceiris/actions-gh-pages@v3
#         with:
#           github_token: \${{ secrets.GITHUB_TOKEN }}
#           publish_dir: ./dist`,
        description:
          'Every push to main automatically rebuilds the app and publishes the fresh dist/ folder to the gh-pages branch, no manual deploy step required.',
      },
    ],
    comparisonTables: [
      {
        title: 'Vercel vs Netlify vs GitHub Pages',
        headers: ['Aspect', 'Vercel', 'Netlify', 'GitHub Pages'],
        rows: [
          [
            'Ease of setup',
            'Very easy — auto-detects Vite, minimal config',
            'Very easy — auto-detects Vite, or use netlify.toml',
            'Moderate — requires manual base path and a workflow/action',
          ],
          [
            'Custom domains',
            'Free, straightforward DNS setup with automatic HTTPS',
            'Free, straightforward DNS setup with automatic HTTPS',
            'Free but more manual (CNAME file, DNS records) and fewer built-in checks',
          ],
          [
            'Build minutes / limits',
            'Generous free tier, usage-based limits on paid team plans',
            'Generous free tier, usage-based limits on paid team plans',
            'Free for public repos, limited by general GitHub Actions minutes',
          ],
          [
            'Best fit',
            'Portfolio and production apps wanting PR preview deploys',
            'Teams wanting build config committed to the repo (netlify.toml)',
            'Simple portfolio projects hosted directly from the code repo at no cost',
          ],
        ],
      },
    ],
    tips: {
      proTips: [
        'Add a live demo badge/link at the very top of the README so it is the first thing anyone sees',
        'Record a short (10-15 second) GIF of the app\'s core flow using a free tool and embed it in the README',
        'Pin your best 4-6 repos on your GitHub profile, prioritizing deployed, documented projects over half-finished ones',
        'Write commit messages that describe why a change was made, not just "update file"',
        'Add a status badge for CI/build (e.g. via GitHub Actions or the host\'s own badge) so the repo visibly shows a passing build',
      ],
      pitfalls: [
        'Forgetting to set the Vite base path for GitHub Pages, leaving the deployed site with broken CSS/JS asset links',
        'Leaving the README as the default Vite/CRA boilerplate text with no project-specific description or screenshots',
        'Committing environment secrets (API keys) directly into the repo instead of using the hosting platform\'s environment variable settings',
        'Force-pushing to rewrite history right before an interview, erasing the incremental commit trail that shows real progress',
        'Pinning outdated or broken projects on the GitHub profile instead of curating only the strongest, currently-working ones',
      ],
    },
    quiz: [
      {
        question:
          'What extra configuration step does a Vite app usually need for GitHub Pages that Vercel and Netlify do not require?',
        options: [
          'Installing a server-side rendering package',
          'Setting the base path in vite.config.js to match the repository name',
          'Switching the bundler from Vite to Webpack',
          'Disabling React Strict Mode',
        ],
        answerIndex: 1,
        explanation:
          'GitHub Pages serves the app from a subpath (username.github.io/repo-name/), so Vite\'s base option must be set accordingly, whereas Vercel and Netlify typically serve from the domain root.',
      },
      {
        question: 'What is the purpose of a committed netlify.toml file?',
        options: [
          'It stores the site\'s Google Analytics ID',
          'It version-controls the build command and publish directory instead of leaving them only in the dashboard',
          'It replaces the need for a package.json',
          'It is required for React to render on Netlify',
        ],
        answerIndex: 1,
        explanation:
          'Committing build settings to netlify.toml makes the configuration visible and reproducible for any teammate or future maintainer.',
      },
      {
        question:
          'According to the comparison table, which platform is generally free but requires the most manual setup for a static React app?',
        options: ['Vercel', 'Netlify', 'GitHub Pages', 'They all require identical setup'],
        answerIndex: 2,
        explanation:
          'GitHub Pages needs a manual base path configuration and typically a GitHub Actions workflow, unlike Vercel and Netlify which auto-detect Vite projects with minimal setup.',
      },
      {
        question:
          'Which practice most directly helps a recruiter evaluate a GitHub project within the first 30 seconds?',
        options: [
          'Using tabs instead of spaces in the source code',
          'A README with a live demo link, short GIF/screenshot, and clear tech stack section',
          'Having the maximum possible number of commits',
          'Renaming the default branch from main to master',
        ],
        answerIndex: 1,
        explanation:
          'A README that immediately shows what the project does and links to a working demo lets an evaluator judge the project quickly, without needing to clone and run the code themselves.',
      },
    ],
  },
];
