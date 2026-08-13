export default [
  {
    id: 'm5-ch1',
    slug: 'spa-architecture-fundamentals',
    title: 'Single Page Applications (SPA) Architecture',
    estMinutes: 15,
    overview: {
      summary:
        'Single Page Applications load one HTML shell and then use JavaScript to swap content in and out as the user navigates, instead of asking the server for a brand new HTML page on every click. This chapter explains how that works under the hood using the browser History API, and why it feels so much faster than a traditional multi-page site.',
      objectives: [
        'Explain the difference between multi-page apps (MPA) and single-page apps (SPA)',
        'Describe what happens in the browser on a full page navigation versus a client-side navigation',
        'Understand the role of the History API (pushState, replaceState, popstate) in client-side routing',
        'Identify the trade-offs SPAs introduce for SEO, initial load time, and browser back/forward behavior',
        'Recognize why a router library like React Router exists instead of hand-rolling everything',
      ],
    },
    diagram: {
      title: 'MPA full reload vs SPA client-side navigation',
      ascii: `Traditional MPA (multi-page app)
User clicks link
      |
      v
Browser -> GET /about ---> Server
      |                       |
      | <--- full new HTML ---|
      v
Whole page unloads & reloads (white flash, JS re-initializes)

Single Page Application (SPA)
User clicks <Link to="/about">
      |
      v
Router intercepts click, calls history.pushState()
      |
      v
URL bar updates to /about  (no network request for HTML)
      |
      v
Router matches "/about" -> renders <About /> component
      |
      v
Only the changed part of the DOM updates (no white flash)`,
      caption:
        'An MPA asks the server for a whole new document per navigation; an SPA changes the URL and swaps components in place inside the page that already loaded.',
    },
    concepts: {
      analogy:
        'Think of a traditional multi-page site like visiting separate stores in a strip mall: every time you want something new, you walk outside, close one door, and open another. A single-page app is more like a big department store with one entrance: once you are inside, an internal directory (the router) walks you to Shoes or Electronics without you ever leaving the building. The building (the HTML shell and JS bundle) loads once, and only the "aisle" you are viewing changes.',
      points: [
        'The initial visit still downloads an HTML shell, a JS bundle, and CSS - that first load is the "cost of entry" into the building',
        'After that, navigating between routes is just JavaScript changing what is rendered, not a fresh document request',
        'The browser URL still changes (via the History API) so bookmarking, sharing links, and back/forward buttons keep working',
        'Because there is no full reload, in-memory state like a shopping cart or open modal can persist across "page" changes',
        'The router is the internal directory: it maps a URL path to the component that should be shown',
        'SPAs shift work from the server (rendering full pages) to the client (rendering components with JavaScript)',
      ],
    },
    notes: {
      sections: [
        {
          heading: 'What actually happens on a full page reload',
          body:
            'In a classic multi-page app, every link is a real HTTP GET request. The browser throws away the current document, tears down all JavaScript state (variables, timers, open WebSocket connections), requests a new HTML file from the server, parses it, downloads new CSS and JS, and re-runs everything from scratch. This is reliable and simple, but it is slow for anything that feels like an "app" rather than a document, and it loses all client-side state on every click.\n\nThis is also why, in an MPA, you often see a brief white flash and the whole page repaint - the browser is genuinely starting over.',
        },
        {
          heading: 'The History API: pushState, replaceState, popstate',
          body:
            'The browser exposes window.history with methods that let JavaScript change the URL shown in the address bar WITHOUT triggering a network request or a page reload. history.pushState(state, title, url) adds a new entry to the browser history stack and updates the URL bar. history.replaceState does the same but overwrites the current entry instead of adding a new one (useful for redirects). The popstate event fires when the user clicks the browser Back or Forward buttons, letting your app react and re-render the correct view.\n\nReact Router is built on top of these primitives. When you click a <Link>, React Router calls pushState internally, then looks at the new URL and decides which component tree to render - all without asking the server for HTML.',
        },
        {
          heading: 'Why you still need a router library',
          body:
            'You could technically listen to popstate and manually swap components yourself, but very quickly you would need to handle nested layouts, dynamic segments like an id in the URL, redirects, 404 fallback routes, scroll restoration, and code-splitting per route. React Router packages all of that into a declarative API (<Routes>, <Route>, createBrowserRouter) so you describe "what URL maps to what component" and the library handles the History API plumbing for you.',
        },
        {
          heading: 'SEO, first load, and trade-offs',
          body:
            'Because an SPA often ships a mostly-empty HTML shell and renders everything with JavaScript, search engines and users on slow connections may see a blank page until the JS bundle downloads and executes. This is why larger SPA projects add server-side rendering (SSR) or static pre-rendering for the pages that need to be indexed or need a fast first paint, while still getting SPA-style fast client-side navigation after that first load.',
        },
      ],
      comparisons: [
        {
          title: 'Navigating inside an SPA: plain anchor tag vs router Link',
          good: {
            lang: 'jsx',
            code: `import { Link } from 'react-router-dom';

function Nav() {
  return (
    <nav>
      <Link to="/dashboard">Dashboard</Link>
      <Link to="/settings">Settings</Link>
    </nav>
  );
}`,
          },
          bad: {
            lang: 'jsx',
            code: `function Nav() {
  return (
    <nav>
      {/* Looks the same, but this is a real HTTP navigation */}
      <a href="/dashboard">Dashboard</a>
      <a href="/settings">Settings</a>
    </nav>
  );
}`,
          },
          explanation:
            'A plain <a href> inside an SPA forces the browser to do a full document reload, throwing away all React state and re-downloading the JS bundle. <Link> intercepts the click, calls pushState, and lets the router swap components in place - keeping the app fast and state intact.',
        },
      ],
    },
    examples: [
      {
        title: 'Changing the URL without a network request',
        lang: 'jsx',
        code: `// A tiny manual demo of what a router does internally
function goToProfile(userId) {
  const url = '/users/' + userId;
  window.history.pushState({ userId }, '', url);
  // The URL bar now shows /users/42, but no request was sent.
  // A router would now look at window.location.pathname
  // and decide to render <UserProfile /> here.
}

window.addEventListener('popstate', (event) => {
  console.log('Back/forward pressed, state was:', event.state);
  // Re-render the view that matches the new URL
});`,
        description:
          'Shows the raw browser API that every client-side router (including React Router) is built on top of.',
      },
      {
        title: 'Minimal SPA routing setup with React Router',
        lang: 'jsx',
        code: `import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import App from './App';
import Home from './pages/Home';
import About from './pages/About';

const router = createBrowserRouter([
  {
    path: '/',
    element: <App />,
    children: [
      { index: true, element: <Home /> },
      { path: 'about', element: <About /> },
    ],
  },
]);

export default function Root() {
  return <RouterProvider router={router} />;
}`,
        description:
          'A full SPA with two "pages" that never triggers a server round trip after the first load - the router owns URL-to-component mapping.',
      },
    ],
    tips: {
      proTips: [
        'Use <Link> or navigate() for anything inside the app; reserve real <a href> tags for links leaving your app (external sites, mailto:, downloads)',
        'Remember the first load still matters - keep the initial JS bundle small so the "one page" loads fast',
        'Use the Network tab in devtools to prove to yourself that clicking a <Link> produces zero document requests',
        'If SEO matters for a page, consider static generation or SSR for that route rather than fighting client rendering',
      ],
      pitfalls: [
        'Mixing plain <a href="/path"> with client-side routes causes confusing full reloads that "lose" app state',
        'Forgetting that SPAs need a server fallback (serve index.html for unknown paths) or refreshing a deep link like /users/42 returns a 404',
        'Assuming browser Back button "just works" without testing popstate-driven re-renders',
        'Treating the SPA URL as decorative - screen readers, bookmarks, and analytics all depend on it being accurate',
      ],
    },
    quiz: [
      {
        question: 'What is the key difference between an MPA navigation and an SPA navigation?',
        options: [
          'MPA uses CSS transitions, SPA does not',
          'MPA requests a new HTML document from the server on every navigation; SPA updates the DOM with JavaScript and changes the URL via the History API',
          'SPA cannot change the browser URL at all',
          'MPA cannot use JavaScript',
        ],
        answerIndex: 1,
        explanation:
          'The defining trait of an SPA is that after the initial load, navigation is handled entirely client-side, and the URL is updated using pushState/replaceState instead of a fresh server request.',
      },
      {
        question: 'Which browser API lets JavaScript change the address bar URL without reloading the page?',
        options: ['fetch()', 'localStorage', 'The History API (pushState/replaceState)', 'document.write()'],
        answerIndex: 2,
        explanation:
          'history.pushState and history.replaceState update the URL and history stack without triggering a network request, which is the foundation client-side routers build on.',
      },
      {
        question: 'What event should an app listen for to react to the browser Back/Forward buttons in a manually-built router?',
        options: ['popstate', 'onbackpress', 'hashchange only', 'resize'],
        answerIndex: 0,
        explanation:
          'The popstate event fires when the active history entry changes due to Back/Forward navigation, letting the app re-render the view for the new URL.',
      },
      {
        question: 'Why might a plain <a href="/dashboard"> be a bug inside a React Router SPA?',
        options: [
          'Anchor tags are deprecated in HTML5',
          'It triggers a full page reload, discarding client-side state instead of doing a fast client-side transition',
          'It is slower to type than <Link>',
          'Anchor tags cannot have styling',
        ],
        answerIndex: 1,
        explanation:
          'Inside an SPA, a plain anchor tag causes the browser to perform a real navigation and reload the entire document, defeating the purpose of client-side routing.',
      },
    ],
  },

  {
    id: 'm5-ch2',
    slug: 'react-router-v6-nested-dynamic-routes',
    title: 'React Router v6+: Layouts, Dynamic Routes & Nested Routing',
    estMinutes: 25,
    overview: {
      summary:
        'React Router v6+ organizes an app as a tree of routes: layout routes that render shared UI plus an <Outlet /> for children, dynamic segments like :id for detail pages, and hooks like useNavigate and useParams to read and change the URL from inside components. This chapter walks through building a realistic nested routing configuration end to end.',
      objectives: [
        'Configure routes with createBrowserRouter, including nested children',
        'Build a layout route that renders shared UI plus an <Outlet /> for the active child route',
        'Read dynamic URL segments (e.g. /users/:id) with useParams',
        'Navigate programmatically with useNavigate, including passing state and replacing history entries',
        'Understand how nested routes compose so each URL segment can render its own layer of UI',
      ],
    },
    diagram: {
      title: 'URL match to nested rendering flow',
      ascii: `URL: /dashboard/users/42
        |
        v
  Router matches route tree
        |
        v
  Layout route  "/dashboard"  ---------------+
  <DashboardLayout>                          |
    <Sidebar />                              |
    <Outlet />  <-- placeholder for child ---+
  </DashboardLayout>
        |
        v
  Nested route  "users/:id"
  <UserDetail />
    - useParams() -> { id: "42" }
    - fetches / displays user 42
        |
        v
  Rendered DOM:
  +-------------------------------------+
  | Sidebar |  UserDetail for id=42     |
  +-------------------------------------+`,
      caption:
        'The layout route renders once and stays mounted; only the content inside its <Outlet /> swaps as the nested URL segment changes.',
    },
    concepts: {
      analogy:
        'Picture a shopping mall. The mall building itself (walls, roof, directory board, food court) is the layout route - it stays the same no matter which store you visit. Each store is a nested route rendered inside the mall\'s common "storefront slot" (the <Outlet />). A store with a number on the door, like "Store #42", is a dynamic route: the number is a variable segment (:id) that the store reads to know which inventory to display. Walking from Store #12 to Store #42 does not rebuild the mall - only the storefront slot content changes.',
      points: [
        'A layout route defines UI that many pages share: navbars, sidebars, footers',
        'An <Outlet /> inside a layout is literally the "insert child route here" placeholder',
        'A dynamic segment like :id in the path becomes an actual value you read with useParams()',
        'Nested routes let you compose UI layer by layer instead of duplicating the layout in every page',
        'useNavigate() gives you an imperative function to change routes from event handlers, effects, or after a form submits',
        'Route matching is nested too: "/dashboard/users/42" matches the layout AND the child route simultaneously',
      ],
    },
    notes: {
      sections: [
        {
          heading: 'Setting up createBrowserRouter and RouterProvider',
          body:
            'React Router v6.4+ introduced a data-router API centered on createBrowserRouter, which takes an array of route objects (each with a path, an element, and optionally children) and returns a router instance. You render it once at the root with <RouterProvider router={router} />. This object-based config is what unlocks loaders, actions, and errorElement, which the next chapters build on.\n\nEach route object can nest children, and children inherit the parent\'s path as a prefix unless the child path starts with "/".',
        },
        {
          heading: 'Layout routes and <Outlet />',
          body:
            'A layout route is just a route whose element renders shared chrome (header, sidebar, footer) plus an <Outlet /> somewhere in its JSX. React Router renders the matched child route\'s element into that <Outlet /> automatically. This means the layout component itself does NOT need to know which child is active - it just provides a slot, and the router fills it in based on the current URL.\n\nA route can also be a "pathless" layout (no path of its own, just children) when you want shared UI or a shared guard (like an auth check) without adding a URL segment.',
        },
        {
          heading: 'Dynamic segments and useParams',
          body:
            'Writing a path like "users/:id" tells the router that whatever text appears where :id is should be captured as a parameter named "id". Inside the matched component, calling useParams() returns an object like { id: "42" } (note: always a string, even if it looks numeric). This is how a single <UserDetail /> component can render any user without React Router needing a separate route per user.\n\nYou can have multiple dynamic segments in one path, e.g. "teams/:teamId/members/:memberId", and useParams() returns both.',
        },
        {
          heading: 'Programmatic navigation with useNavigate',
          path: undefined,
          body:
            'useNavigate() returns a function you call to change routes in response to something other than a click on a <Link> - for example, after a form successfully submits, after a timed redirect, or from inside an event handler. navigate("/orders/42") pushes a new history entry; navigate("/login", { replace: true }) replaces the current entry instead of adding one (useful so Back does not return to a page that should not be revisited, like a completed checkout). You can also pass navigate(-1) to go back, mirroring the browser Back button, and pass state through navigate(path, { state }) to hand data to the next route without putting it in the URL.',
        },
      ],
      comparisons: [
        {
          title: 'Redirecting after an action: useNavigate vs full page reload',
          good: {
            lang: 'jsx',
            code: `import { useNavigate } from 'react-router-dom';

function LoginForm() {
  const navigate = useNavigate();

  async function handleSubmit(event) {
    event.preventDefault();
    await loginUser();
    navigate('/dashboard', { replace: true });
  }

  return <form onSubmit={handleSubmit}>{/* fields */}</form>;
}`,
          },
          bad: {
            lang: 'jsx',
            code: `function LoginForm() {
  async function handleSubmit(event) {
    event.preventDefault();
    await loginUser();
    // Forces a full document reload, losing all app state
    window.location.href = '/dashboard';
  }

  return <form onSubmit={handleSubmit}>{/* fields */}</form>;
}`,
          },
          explanation:
            'window.location.href triggers a full browser navigation exactly like clicking a plain anchor tag, throwing away the SPA benefits. useNavigate stays inside React Router and can also mark the redirect as a history "replace" so Back does not return to the login form.',
        },
      ],
    },
    examples: [
      {
        title: 'Nested route configuration with a layout and dynamic route',
        lang: 'jsx',
        code: `import { createBrowserRouter, RouterProvider, Outlet, Link } from 'react-router-dom';

function DashboardLayout() {
  return (
    <div className="flex">
      <aside className="w-48">
        <Link to="users">All Users</Link>
      </aside>
      <main className="flex-1">
        <Outlet />
      </main>
    </div>
  );
}

function UserList() {
  return <p>Pick a user from the list</p>;
}

function UserDetail() {
  return <p>Loading a single user...</p>;
}

const router = createBrowserRouter([
  {
    path: 'dashboard',
    element: <DashboardLayout />,
    children: [
      { path: 'users', element: <UserList /> },
      { path: 'users/:id', element: <UserDetail /> },
    ],
  },
]);

export default function Root() {
  return <RouterProvider router={router} />;
}`,
        description:
          'A layout route (DashboardLayout) with two nested children; visiting /dashboard/users/42 renders the layout with UserDetail inside its <Outlet />.',
      },
      {
        title: 'Reading a dynamic segment with useParams',
        lang: 'jsx',
        code: `import { useParams } from 'react-router-dom';

function UserDetail() {
  const { id } = useParams();

  return (
    <div>
      <h2>Viewing user {id}</h2>
      {/* id is always a string, e.g. "42" */}
    </div>
  );
}`,
        description:
          'useParams() reads whatever value matched the :id segment of the current URL.',
      },
      {
        title: 'Programmatic navigation with useNavigate',
        lang: 'jsx',
        code: `import { useNavigate } from 'react-router-dom';

function UserRow({ user }) {
  const navigate = useNavigate();

  function openUser() {
    navigate('users/' + user.id, { state: { fromList: true } });
  }

  return <button onClick={openUser}>{user.name}</button>;
}`,
        description:
          'Navigates to a dynamic route and passes extra state that the destination route can read via useLocation().state, without putting it in the URL.',
      },
    ],
    tips: {
      proTips: [
        'Use pathless layout routes (no "path" property) to share a guard or provider without adding a URL segment',
        'Prefer relative paths for <Link> and navigate() inside nested routes so the layout can be reused under different parents',
        'Pass { replace: true } to navigate() for redirects that should not be revisited by pressing Back',
        'Co-locate a layout with its children in the router config so the nesting is easy to read at a glance',
      ],
      pitfalls: [
        'Forgetting the <Outlet /> in a layout component, so nested routes match but never actually render',
        'Assuming useParams() values are numbers - they are always strings and need explicit conversion',
        'Mixing absolute and relative paths inconsistently, causing links to resolve to unexpected URLs',
        'Calling useNavigate() outside of a component rendered under <RouterProvider>, which throws at runtime',
        'Using navigate() for every link instead of <Link>, which loses accessible semantics and right-click "open in new tab" behavior',
      ],
    },
    quiz: [
      {
        question: 'What is the purpose of <Outlet /> inside a layout route component?',
        options: [
          'It renders a loading spinner automatically',
          'It marks where the router should render the matched child route',
          'It is required for CSS styling to work',
          'It replaces the need for a router entirely',
        ],
        answerIndex: 1,
        explanation:
          '<Outlet /> is the placeholder a layout route uses to tell React Router where to render whichever nested/child route currently matches the URL.',
      },
      {
        question: 'Given the route path "teams/:teamId/members/:memberId", what does useParams() return when visiting "/teams/7/members/3"?',
        options: [
          '{ teamId: 7, memberId: 3 } as numbers',
          '{ teamId: "7", memberId: "3" } as strings',
          'An array ["7", "3"]',
          'undefined, because two dynamic segments are not allowed',
        ],
        answerIndex: 1,
        explanation:
          'React Router always returns URL parameters as strings, and a path can contain multiple dynamic segments captured together in the same params object.',
      },
      {
        question: 'Why would you call navigate("/dashboard", { replace: true }) instead of navigate("/dashboard")?',
        options: [
          'replace makes the navigation asynchronous',
          'replace swaps the current history entry instead of adding a new one, so pressing Back skips the previous page',
          'replace is required for dynamic routes',
          'There is no difference between the two',
        ],
        answerIndex: 1,
        explanation:
          '{ replace: true } overwrites the current history entry rather than pushing a new one, which is useful after actions like login or checkout where you do not want Back to return to that page.',
      },
      {
        question: 'What happens if a layout route component forgets to render <Outlet />?',
        options: [
          'The app crashes immediately',
          'The nested child route still matches internally, but its UI never appears on screen',
          'React Router automatically inserts one',
          'The parent route stops rendering entirely',
        ],
        answerIndex: 1,
        explanation:
          'The router still resolves and matches the nested route, but without an <Outlet /> in the parent element there is nowhere for that matched child to be rendered, so nothing shows up visually.',
      },
    ],
  },

  {
    id: 'm5-ch3',
    slug: 'data-fetching-patterns-useeffect-rtk-query-loaders',
    title: 'Data Fetching Patterns: useEffect vs RTK Query vs Router Loaders',
    estMinutes: 30,
    overview: {
      summary:
        'There are three common ways to get server data into a React Router app: fetch manually inside useEffect, let RTK Query manage fetching and caching for you, or use React Router\'s loader function so data is fetched before the route even renders. This chapter compares all three concretely so you can pick the right tool for a given screen.',
      objectives: [
        'Fetch data with useEffect and understand its race-condition and cleanup pitfalls',
        'Fetch and cache data declaratively with RTK Query hooks',
        'Fetch data before render using a React Router loader and useLoaderData',
        'Compare setup effort, caching behavior, race-condition safety, and code volume across all three',
        'Choose the right pattern based on the needs of a specific screen or app',
      ],
    },
    diagram: {
      title: 'Three data-fetching timelines compared',
      ascii: `1) useEffect fetching
   Render (no data) -> Effect runs -> fetch() -> setState -> Re-render (with data)
   [ blank / loading UI shown first, then data pops in ]

2) RTK Query
   Render -> useGetUserQuery(id) checks cache
      cache hit  -> data available immediately, no request
      cache miss -> request fires, isLoading true -> data arrives -> re-render
   [ cache shared across every component using the same query ]

3) React Router loader
   Navigation starts -> loader(params) runs BEFORE rendering the route
      |
      v
   Data resolved -> route element renders with useLoaderData() already filled
   [ no "loading flicker" inside the component itself ]`,
      caption:
        'Each pattern moves the "when do we fetch" moment earlier: useEffect fetches after render, RTK Query fetches on render but caches, loaders fetch before render.',
    },
    concepts: {
      analogy:
        'Imagine three ways to get dinner. useEffect fetching is cooking from scratch every time you sit at the table: you sit down empty-handed, then start chopping vegetables (the request), and everyone waits and watches the empty plate until food appears. RTK Query is a restaurant with a smart kitchen that remembers what you and other tables already ordered: if someone ordered the same dish five minutes ago, it is still warm and ready, no repeat cooking. A React Router loader is a private chef who starts cooking the moment you say you are heading to the table, so by the time you actually sit down, the plate is already there waiting.',
      points: [
        'useEffect fetching happens AFTER the component renders, so you always render an empty/loading state first',
        'RTK Query wraps fetching in a cache keyed by the query arguments, so repeat requests can be instant and deduplicated',
        'Router loaders run BEFORE the route renders, so the component can assume data already exists via useLoaderData()',
        'useEffect fetching needs manual cleanup (AbortController or an "ignore" flag) to avoid race conditions on fast navigation',
        'RTK Query and loaders both push fetching logic out of the component and into a dedicated, reusable layer',
        'The right choice depends on whether you need global caching (RTK Query), route-level "data ready before paint" (loaders), or a quick one-off fetch (useEffect)',
      ],
    },
    notes: {
      sections: [
        {
          heading: 'useEffect fetching: simple but manual',
          body:
            'The most direct pattern: call fetch or axios inside a useEffect that depends on some identifier, store the result in useState, and track loading/error state yourself. It requires no extra libraries and is easy to understand line by line, which makes it a fine choice for a small one-off screen.\n\nThe cost shows up as an app grows: every component duplicates loading/error state handling, there is no shared cache (navigating away and back re-fetches everything), and if the identifier changes quickly (e.g. typing in a search box or fast route switching), an in-flight request from an earlier value can resolve AFTER a newer one and overwrite fresher data with stale data - a race condition. Fixing this properly requires an AbortController or an "is this render still current" guard in the cleanup function.',
        },
        {
          heading: 'RTK Query: caching and deduplication for free',
          body:
            'RTK Query (part of Redux Toolkit) lets you define endpoints once with createApi, then call an auto-generated hook like useGetUserQuery(id) from any component. It automatically caches results by argument, deduplicates simultaneous requests for the same data, exposes isLoading/isFetching/isError flags, supports refetching and cache invalidation via tags, and cancels stale requests for you.\n\nThe trade-off is setup: you need Redux Toolkit wired into your app (a store, a Provider, the generated API slice) even if you only need a couple of endpoints. For an app that already uses Redux, or one with lots of shared server data used across many components, this pays off quickly. For a tiny app, it can feel like heavy machinery for a light job.',
        },
        {
          heading: 'React Router loaders: data ready before render',
          body:
            'Starting from the data router APIs (createBrowserRouter), a route can define a loader function that runs when navigation to that route begins - fetching data BEFORE the route\'s element is rendered. Inside the component, useLoaderData() returns the already-resolved value. This eliminates the "render empty, then pop in data" flicker you get with useEffect, and it naturally handles race conditions on rapid navigation because React Router\'s router manages request lifecycles for you (later navigations supersede earlier in-flight loader calls).\n\nLoaders are route-scoped rather than app-wide cached like RTK Query - they do not automatically dedupe across unrelated components the way a global cache does, though you can still combine a loader with your own caching layer if needed. Loaders pair with errorElement (next chapter) for a clean built-in error path when the fetch fails.',
        },
        {
          heading: 'Race conditions in practice',
          body:
            'Consider a search-as-you-type box calling useEffect on every keystroke. If a request for "rea" is slow and a later request for "react" is fast, the "rea" response can arrive last and overwrite the correct "react" results on screen. useEffect fetching needs an explicit guard (AbortController, or a boolean flag checked before calling setState) to prevent this. RTK Query avoids it because it tracks the latest request per cache key and ignores superseded ones. Router loaders avoid it because React Router itself cancels/ignores a loader\'s result if a newer navigation has already started before the old one resolves.',
        },
      ],
      comparisons: [
        {
          title: 'useEffect fetching with vs without a cleanup guard',
          good: {
            lang: 'jsx',
            code: `function UserProfile({ userId }) {
  const [user, setUser] = React.useState(null);

  React.useEffect(() => {
    const controller = new AbortController();

    fetch('/api/users/' + userId, { signal: controller.signal })
      .then((res) => res.json())
      .then((data) => setUser(data))
      .catch((err) => {
        if (err.name !== 'AbortError') console.error(err);
      });

    return () => controller.abort();
  }, [userId]);

  return user ? <p>{user.name}</p> : <p>Loading...</p>;
}`,
          },
          bad: {
            lang: 'jsx',
            code: `function UserProfile({ userId }) {
  const [user, setUser] = React.useState(null);

  React.useEffect(() => {
    fetch('/api/users/' + userId)
      .then((res) => res.json())
      .then((data) => setUser(data));
    // No cleanup: if userId changes quickly, an older
    // slower request can resolve after a newer one and
    // overwrite the correct data with stale data.
  }, [userId]);

  return user ? <p>{user.name}</p> : <p>Loading...</p>;
}`,
          },
          explanation:
            'Without an AbortController (or an equivalent "ignore stale response" flag), fast prop changes create a race condition where an outdated request can overwrite fresher data.',
        },
      ],
    },
    examples: [
      {
        title: 'Pattern 1: useEffect fetching',
        lang: 'jsx',
        code: `function ProductPage({ productId }) {
  const [product, setProduct] = React.useState(null);
  const [error, setError] = React.useState(null);

  React.useEffect(() => {
    let ignore = false;

    setProduct(null);
    setError(null);

    fetch('/api/products/' + productId)
      .then((res) => res.json())
      .then((data) => {
        if (!ignore) setProduct(data);
      })
      .catch((err) => {
        if (!ignore) setError(err);
      });

    return () => {
      ignore = true;
    };
  }, [productId]);

  if (error) return <p>Failed to load product.</p>;
  if (!product) return <p>Loading...</p>;
  return <h1>{product.name}</h1>;
}`,
        description:
          'Fully manual fetching with a race-condition guard; the component owns loading, error, and data state.',
      },
      {
        title: 'Pattern 2: RTK Query',
        lang: 'jsx',
        code: `import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

export const productsApi = createApi({
  reducerPath: 'productsApi',
  baseQuery: fetchBaseQuery({ baseUrl: '/api' }),
  endpoints: (builder) => ({
    getProduct: builder.query({
      query: (productId) => 'products/' + productId,
    }),
  }),
});

export const { useGetProductQuery } = productsApi;

function ProductPage({ productId }) {
  const { data: product, isLoading, isError } = useGetProductQuery(productId);

  if (isError) return <p>Failed to load product.</p>;
  if (isLoading) return <p>Loading...</p>;
  return <h1>{product.name}</h1>;
}`,
        description:
          'The endpoint is defined once; the hook handles caching, deduplication, and loading/error flags automatically for every component that calls it with the same productId.',
      },
      {
        title: 'Pattern 3: React Router loader',
        lang: 'jsx',
        code: `import { useLoaderData, createBrowserRouter } from 'react-router-dom';

async function productLoader({ params }) {
  const res = await fetch('/api/products/' + params.productId);
  if (!res.ok) {
    throw new Response('Not found', { status: 404 });
  }
  return res.json();
}

function ProductPage() {
  const product = useLoaderData();
  return <h1>{product.name}</h1>;
}

const router = createBrowserRouter([
  {
    path: 'products/:productId',
    element: <ProductPage />,
    loader: productLoader,
  },
]);`,
        description:
          'The loader fetches before the route renders, so ProductPage can assume useLoaderData() already holds the resolved product with no loading branch inside the component.',
      },
    ],
    comparisonTables: [
      {
        title: 'useEffect vs RTK Query vs Router Loaders',
        headers: ['Aspect', 'useEffect Fetching', 'RTK Query', 'Router Loaders'],
        rows: [
          [
            'Setup effort',
            'Lowest - just fetch + useState in the component',
            'Higher - needs Redux Toolkit store, Provider, and an API slice',
            'Moderate - needs a data router (createBrowserRouter) and a loader function per route',
          ],
          [
            'Caching',
            'None built in; every mount refetches',
            'Automatic, keyed by query arguments, shared app-wide',
            'None built in by default; scoped to the navigation, can be paired with a manual cache',
          ],
          [
            'Race-condition safety',
            'Manual - requires AbortController or an ignore-flag guard',
            'Handled automatically; latest request per cache key wins',
            'Handled automatically by the router; superseded navigations are ignored',
          ],
          [
            'Code volume',
            'Repeated in every component that fetches (loading/error/data state each time)',
            'One-time endpoint definition, then a one-line hook per component',
            'One loader function per route, no loading state code inside the component',
          ],
          [
            'Best fit',
            'Small one-off fetches, prototypes, non-router-driven data',
            'Apps with shared server data used across many components, especially if already using Redux',
            'Route-level pages where data should be ready before the page paints',
          ],
        ],
      },
    ],
    tips: {
      proTips: [
        'Reach for a router loader first for anything that is "the data this whole page needs" - it removes an entire class of loading-state bugs',
        'Reach for RTK Query when the same data (e.g. the logged-in user, a product list) is needed by multiple unrelated components and should be cached and kept in sync',
        'Keep useEffect fetching for small, local, one-off requests that do not need caching or route-level coordination',
        'Whichever pattern you use, always model the error path, not just the happy path',
        'You can mix patterns in one app - loaders for page-level data, RTK Query for shared/cached data, useEffect for small widgets',
      ],
      pitfalls: [
        'Fetching in useEffect without any cleanup, causing race conditions when props change quickly',
        'Wiring up full Redux Toolkit + RTK Query for a single endpoint that never needs caching or sharing',
        'Throwing raw errors from a loader instead of a Response, which errorElement handling expects for status-based error pages',
        'Forgetting that RTK Query cache entries persist across component unmounts by default, which can surprise you when testing "fresh" data',
        'Blocking an entire route\'s render on a loader for data that is not actually needed above the fold, hurting perceived performance',
      ],
    },
    quiz: [
      {
        question: 'What is the main risk of fetching data with useEffect when the fetched identifier changes quickly (e.g. fast typing)?',
        options: [
          'The component will not re-render at all',
          'A race condition where an older, slower response overwrites a newer, faster one unless you add a cleanup guard',
          'React Router will crash',
          'useEffect cannot accept dependencies',
        ],
        answerIndex: 1,
        explanation:
          'Without an AbortController or an ignore-flag pattern in the cleanup function, a stale in-flight request can resolve after a newer one and incorrectly overwrite the current state.',
      },
      {
        question: 'According to the comparison table, which approach provides caching and request deduplication automatically?',
        options: ['useEffect fetching', 'RTK Query', 'Router loaders', 'None of them'],
        answerIndex: 1,
        explanation:
          'RTK Query keys its cache by query arguments and automatically deduplicates and caches results across every component using the same query, unlike useEffect or a plain loader.',
      },
      {
        question: 'Why do React Router loaders reduce the amount of "loading state" code inside a page component?',
        options: [
          'They disable loading indicators entirely',
          'They fetch the data before the route renders, so useLoaderData() already has the resolved value by the time the component runs',
          'They cache data forever automatically like RTK Query',
          'They only work with static data, never real APIs',
        ],
        answerIndex: 1,
        explanation:
          'Because the loader runs during navigation before the route element renders, the component can assume useLoaderData() already holds the data, removing the need for a loading branch inside the component itself.',
      },
      {
        question: 'Which data-fetching pattern would be the best fit for a small, one-off, local fetch inside a rarely-used widget with no need for caching?',
        options: [
          'RTK Query, because caching is always beneficial',
          'A React Router loader, because it must be used for every fetch',
          'useEffect fetching, since it needs no extra library setup and the data is not shared',
          'None - you should never fetch inside a component',
        ],
        answerIndex: 2,
        explanation:
          'useEffect fetching has the lowest setup cost and is a reasonable choice for small, local, non-shared data needs, while RTK Query and loaders pay off more for shared or route-level data.',
      },
    ],
  },

  {
    id: 'm5-ch4',
    slug: 'loading-states-skeletons-error-boundaries',
    title: 'Loading States, Skeleton UIs & Error Boundaries',
    estMinutes: 25,
    overview: {
      summary:
        'Good routing and data fetching are only half the story - users also need clear feedback while data is loading and a graceful fallback if something breaks. This chapter covers Suspense basics for lazy-loaded components, building skeleton UIs with Tailwind, writing a class-based Error Boundary, and using React Router\'s route-level errorElement.',
      objectives: [
        'Use React.lazy and Suspense to show a fallback while a component chunk loads',
        'Build a Tailwind-based skeleton component that mirrors the shape of real content',
        'Write a class-based Error Boundary and understand why it must be a class component',
        'Wire up route-level error handling with errorElement in React Router',
        'Decide when to show a skeleton versus a spinner versus an error fallback',
      ],
    },
    diagram: {
      title: 'Suspense and Error Boundary tree',
      ascii: `<ErrorBoundary>                (catches render/lifecycle errors below it)
   |
   +-- <Suspense fallback={<Skeleton />}>
         |
         +-- <LazyLoadedChart />   <- while loading: Skeleton shown
                                    <- once loaded: real chart shown
                                    <- if it throws: ErrorBoundary catches it

Route-level equivalent (React Router)
{
  path: "reports",
  element: <ReportsPage />,
  errorElement: <ReportsErrorPage />,   <- catches loader/render errors for this route
  loader: reportsLoader,
}`,
      caption:
        'Suspense handles the "still loading" state; an Error Boundary (or errorElement) handles the "something went wrong" state - they solve different problems and are often layered together.',
    },
    concepts: {
      analogy:
        'Think of a restaurant kitchen with a pager system. While your food is being cooked, the host hands you a buzzer instead of leaving you standing there confused - that buzzer is your skeleton UI, a placeholder shaped like what is coming. If the kitchen catches fire, you do not want the whole restaurant to collapse on top of every customer; a trained manager (the Error Boundary) steps in, evacuates just the affected section, and hands out an apology voucher (the fallback UI) while the rest of the restaurant keeps running normally.',
      points: [
        'Suspense shows a fallback UI while something being awaited (like a lazy import) is not ready yet',
        'A skeleton UI should mirror the real content\'s shape (same layout, same rough sizes) so there is no jarring layout shift',
        'Error Boundaries catch errors thrown during rendering, in lifecycle methods, and in constructors of the component tree below them',
        'Error Boundaries must currently be class components, because there is no hook equivalent of componentDidCatch/getDerivedStateFromError',
        'errorElement on a React Router route catches errors from that route\'s loader, action, or rendering, showing a route-scoped fallback',
        'None of these mechanisms catch errors inside event handlers (like onClick) - those still need a plain try/catch',
      ],
    },
    notes: {
      sections: [
        {
          heading: 'Suspense basics for lazy components',
          body:
            'React.lazy(() => import(\'./Chart\')) turns a component into one that is only downloaded when it is actually needed, splitting your JS bundle into smaller chunks. Because the import is asynchronous, React needs to know what to render while it waits - that is exactly what <Suspense fallback={...}> provides. Wrap any part of the tree that contains a lazy component in a Suspense boundary, and React shows the fallback until the chunk (and, with newer data-fetching integrations, certain async data) is ready.\n\nSuspense boundaries can be nested: a small Suspense around just one lazy panel keeps the rest of the page interactive while only that panel shows its own fallback.',
        },
        {
          heading: 'Skeleton UI patterns with Tailwind',
          body:
            'A skeleton is a static or gently animated placeholder shaped like the real content - a gray box where a heading will be, a gray line where text will be, a gray circle where an avatar will be. This is far less jarring than a generic centered spinner, because the layout does not jump around once the real content arrives; the skeleton already reserved the right amount of space.\n\nWith Tailwind, this is usually a plain div with a background color and rounded corners, animated with the built-in "animate-pulse" utility. Building a small reusable <Skeleton /> primitive (with width/height/rounded props) lets you compose page-specific skeletons quickly, matching each real component\'s layout.',
        },
        {
          heading: 'Class-based Error Boundaries',
          body:
            'An Error Boundary is a component that implements the static getDerivedStateFromError(error) lifecycle (to flip into an error UI state) and/or componentDidCatch(error, info) (to log the error). This currently requires a class component - React does not yet provide a hook that replicates componentDidCatch. Once written, an ErrorBoundary component wraps around parts of the tree and renders a fallback whenever a descendant throws during rendering.\n\nA key limitation: Error Boundaries do NOT catch errors inside event handlers, in asynchronous code (like a setTimeout callback or a raw fetch\'s .then), or in server-side rendering. Those situations still need explicit try/catch or .catch() handling in the code itself.',
        },
        {
          heading: 'Route-level errorElement in React Router',
          body:
            'React Router\'s data router API lets each route declare an errorElement alongside its element. If that route\'s loader throws, its action throws, or the route\'s own rendering throws, React Router renders the nearest errorElement up the route tree instead of crashing the whole app. Inside that error element, useRouteError() returns whatever was thrown (an Error, a Response, or any value) so you can render a message tailored to what went wrong, such as checking a Response\'s status for a 404 versus a 500.\n\nThis effectively gives you Error Boundary behavior that is scoped to routes and aware of loader/action failures, without writing your own class component for every route - though you can still combine it with a manual Error Boundary for errors that happen outside the router\'s data flow.',
        },
      ],
      comparisons: [
        {
          title: 'Catching a render error: Error Boundary vs a plain try/catch',
          good: {
            lang: 'jsx',
            code: `class ErrorBoundary extends React.Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error('Caught by boundary:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return <p>Something went wrong. Please refresh.</p>;
    }
    return this.props.children;
  }
}

function App() {
  return (
    <ErrorBoundary>
      <UserProfile />
    </ErrorBoundary>
  );
}`,
          },
          bad: {
            lang: 'jsx',
            code: `function App() {
  try {
    return <UserProfile />;
  } catch (error) {
    // This never actually runs: React renders UserProfile
    // asynchronously during its own render phase, so a
    // synchronous try/catch around JSX cannot see errors
    // thrown deep inside UserProfile's render.
    return <p>Something went wrong.</p>;
  }
}`,
          },
          explanation:
            'A try/catch wrapped around JSX does not catch errors thrown during React\'s render phase of a child component - only a component implementing the Error Boundary lifecycle methods can intercept those.',
        },
      ],
    },
    examples: [
      {
        title: 'Lazy loading with Suspense',
        lang: 'jsx',
        code: `import React, { Suspense } from 'react';

const AnalyticsChart = React.lazy(() => import('./AnalyticsChart'));

function ReportsPage() {
  return (
    <Suspense fallback={<ChartSkeleton />}>
      <AnalyticsChart />
    </Suspense>
  );
}`,
        description:
          'AnalyticsChart is only downloaded when ReportsPage actually renders it; ChartSkeleton is shown until that chunk finishes loading.',
      },
      {
        title: 'A Tailwind skeleton component',
        lang: 'jsx',
        code: `function ChartSkeleton() {
  return (
    <div className="animate-pulse space-y-3 rounded-lg border p-4">
      <div className="h-4 w-1/3 rounded bg-gray-200" />
      <div className="h-40 w-full rounded bg-gray-200" />
      <div className="flex space-x-2">
        <div className="h-3 w-1/4 rounded bg-gray-200" />
        <div className="h-3 w-1/4 rounded bg-gray-200" />
      </div>
    </div>
  );
}`,
        description:
          'A placeholder shaped like a title, a chart area, and two labels, so the real chart replaces it without shifting the layout.',
      },
      {
        title: 'Route-level errorElement with useRouteError',
        lang: 'jsx',
        code: `import { createBrowserRouter, useRouteError } from 'react-router-dom';

function ReportsErrorPage() {
  const error = useRouteError();
  const status = error && error.status ? error.status : 500;

  return (
    <div>
      <h2>Could not load reports (status {status})</h2>
      <p>Please try again later.</p>
    </div>
  );
}

async function reportsLoader() {
  const res = await fetch('/api/reports');
  if (!res.ok) {
    throw new Response('Failed to load reports', { status: res.status });
  }
  return res.json();
}

const router = createBrowserRouter([
  {
    path: 'reports',
    element: <ReportsPage />,
    errorElement: <ReportsErrorPage />,
    loader: reportsLoader,
  },
]);`,
        description:
          'If reportsLoader throws, React Router renders ReportsErrorPage instead of ReportsPage, and useRouteError() exposes what was thrown.',
      },
    ],
    tips: {
      proTips: [
        'Size skeletons to match the real content as closely as possible to avoid layout shift when data arrives',
        'Nest Suspense boundaries around individual widgets so one slow panel does not block the whole page',
        'Put a top-level ErrorBoundary around your whole app AND route-level errorElements for granular, route-aware fallbacks',
        'Use useRouteError() to branch on a thrown Response\'s status (404 vs 500) for more helpful error messages',
        'Log caught errors from componentDidCatch to your monitoring service, not just the console',
      ],
      pitfalls: [
        'Expecting a try/catch around JSX to catch errors thrown inside a child component\'s render - it will not',
        'Forgetting that Error Boundaries do not catch errors from event handlers or async callbacks',
        'Using a generic centered spinner for content-heavy pages, causing a jarring layout jump once real content loads',
        'Not providing any errorElement, so a failed loader crashes the entire app instead of just that route',
        'Building one giant Suspense boundary around the whole app, so any single lazy component blocks everything else from showing',
      ],
    },
    quiz: [
      {
        question: 'Why must an Error Boundary currently be written as a class component?',
        options: [
          'Hooks are slower than classes',
          'There is no hook equivalent of componentDidCatch / getDerivedStateFromError yet',
          'Function components cannot render fallback UI',
          'Error boundaries are deprecated in function components',
        ],
        answerIndex: 1,
        explanation:
          'React currently only exposes the error-catching lifecycle (getDerivedStateFromError and componentDidCatch) on class components; no hook-based equivalent exists yet.',
      },
      {
        question: 'What kind of errors will a React Error Boundary NOT catch?',
        options: [
          'Errors thrown during rendering of a child component',
          'Errors thrown inside an onClick event handler',
          'Errors thrown in a component\'s constructor',
          'Errors thrown in getDerivedStateFromError itself of a descendant',
        ],
        answerIndex: 1,
        explanation:
          'Error Boundaries only catch errors from rendering, lifecycle methods, and constructors of the tree below them - errors inside event handlers still require explicit try/catch in the handler.',
      },
      {
        question: 'What is the main visual benefit of a skeleton UI over a generic centered spinner?',
        options: [
          'Skeletons load data faster',
          'Skeletons reserve the same layout space as the real content, avoiding a jarring shift when data arrives',
          'Spinners are not supported in Tailwind',
          'Skeletons remove the need for any loading state logic',
        ],
        answerIndex: 1,
        explanation:
          'A skeleton mirrors the shape and size of the real content, so the layout stays stable once the actual content replaces it, unlike a spinner that gives no hint of the final layout.',
      },
      {
        question: 'What does errorElement on a React Router route catch?',
        options: [
          'Only errors thrown inside onClick handlers within that route',
          'Errors thrown by that route\'s loader, action, or its own rendering',
          'Network errors on any route in the app, regardless of nesting',
          'CSS errors only',
        ],
        answerIndex: 1,
        explanation:
          'errorElement is React Router\'s route-scoped fallback for failures coming from that route\'s loader, action, or render, rendered in place of the route\'s normal element when such an error occurs.',
      },
    ],
  },
];
