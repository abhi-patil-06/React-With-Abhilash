export default [
  {
    id: 'm4-ch1',
    slug: 'state-lifting-and-prop-drilling',
    title: 'State Lifting & Prop Drilling',
    estMinutes: 18,
    overview: {
      summary:
        'Before reaching for a global state library, every React developer hits the same wall: two sibling components need to share data, so the state gets "lifted" to their closest common ancestor. This chapter explains state lifting, shows how it degrades into prop drilling as trees grow, and builds the motivation for why global state solutions exist at all.',
      objectives: [
        'Explain what "lifting state up" means and why it is the default React pattern',
        'Identify the moment prop drilling starts to hurt a codebase',
        'Recognize the symptoms of drilling: pass-through props, brittle refactors, noisy diffs',
        'Distinguish "local UI state" from "shared application state"',
        'Understand why component composition alone cannot fully solve deep sharing',
        'See why this problem motivates Context API and Redux in later chapters',
      ],
    },
    diagram: {
      title: 'Prop Drilling Through a Component Tree',
      ascii: `App (holds "user" state)
  |
  |-- props: user, setUser
  v
Layout ---------------------+
  |                         |
  | props: user             | (Layout does NOT use "user" itself,
  v                         |  it just forwards it down)
Sidebar                     |
  |                         |
  | props: user             |
  v                         |
UserMenu --------------------
  |
  | finally used here
  v
Avatar + UserName + LogoutButton

Every arrow is a prop the middle components
do not need, but must carry anyway.`,
      caption:
        'Data lives at the top, but only the bottom-most component needs it — every layer in between is forced to relay it.',
    },
    concepts: {
      analogy:
        'Prop drilling is like passing a note across a crowded classroom by hand: the note is meant for the student in the back row, but every student in between has to physically pass it along, even though the message is not for them. If the teacher rearranges the seats (a refactor), the whole passing chain breaks and has to be redrawn.',
      points: [
        'State should live at the lowest common ancestor of the components that need it — no higher, no lower',
        'Lifting state up is healthy in shallow trees (2-3 levels); it becomes painful past 4-5 levels',
        'Intermediate components that only forward props are called "pass-through" components',
        'Pass-through props make refactors risky: renaming a prop means touching every layer in the chain',
        'Prop drilling is a symptom, not a bug — it tells you the state has outgrown local lifting',
        'The fix is not "always use Redux"; sometimes composition (children/slots) alone removes the drilling',
      ],
    },
    notes: {
      sections: [
        {
          heading: 'What "Lifting State Up" Actually Means',
          body:
            'In React, data flows in one direction: from parent to child via props. If two sibling components need to share or synchronize a piece of state, React does not give them a way to talk to each other directly. Instead, the convention is to move ("lift") that state up to their nearest common parent, which then owns the state and passes it down to both children as props, along with any updater functions they need.\n\nThis is the correct, idiomatic first move in React. It keeps a single source of truth, avoids state getting out of sync between components, and is exactly how forms, filters, and tabs are typically built. The pattern only becomes a problem when the "nearest common parent" is many levels above the components that actually need the data.',
        },
        {
          heading: 'How Lifting Turns Into Drilling',
          body:
            'Imagine a logged-in user object needed by an Avatar component buried five layers deep: App -> Layout -> Sidebar -> UserMenu -> Avatar. To get the user data there, every intermediate component (Layout, Sidebar, UserMenu) must accept a "user" prop and pass it further down, even though Layout and Sidebar never render anything using it themselves.\n\nThis is prop drilling: state correctly lifted to a common ancestor, but the path down to the consumer is long, so every component in between becomes an unwilling courier. The deeper and wider the tree, the more components carry props they do not use.',
        },
        {
          heading: 'Why This Does Not Scale',
          body:
            'Three concrete costs show up as an app grows. First, refactor fragility: renaming "user" to "currentUser" means editing every file in the chain, not just the producer and the consumer. Second, noisy diffs and reviews: a change to what Avatar needs shows up as a diff in Layout and Sidebar too, making pull requests harder to reason about. Third, component reuse suffers: Sidebar cannot be dropped into a different part of the app without also wiring up a "user" prop it does not care about, even if that new location has no user context at all.\n\nAt small scale (a handful of components, 2-3 levels) this is a non-issue and premature abstraction to "fix" it is wasted effort. The real signal to escalate is when you find yourself adding a prop to a component purely so a distant descendant can read it.',
        },
        {
          heading: 'Local State vs Shared Application State',
          body:
            'Not all state deserves to be lifted. A checkbox\'s checked value, an input\'s current text, whether a dropdown is open — these are local UI state and belong inside the component that owns the interaction, using useState. They should almost never be lifted "just in case."\n\nShared application state is different: the logged-in user, the current theme, the shopping cart, feature flags, or data fetched from an API that multiple unrelated parts of the UI need. These are the candidates for lifting, and when lifting causes drilling pain, they become the candidates for Context or Redux, which the next chapters cover.',
        },
      ],
      comparisons: [
        {
          title: 'Lifting State Sensibly vs Lifting Everything to the Top',
          good: {
            lang: 'jsx',
            code: `// Lift only as high as the nearest common consumer
function FilterableList() {
  const [query, setQuery] = useState('');

  return (
    <div>
      <SearchBox query={query} onChange={setQuery} />
      <ResultsTable query={query} />
    </div>
  );
}
// Only 1 hop of props, both children actually use "query"`,
          },
          bad: {
            lang: 'jsx',
            code: `// Lifting "query" all the way to App "just in case"
function App() {
  const [query, setQuery] = useState('');
  return <Layout query={query} setQuery={setQuery} />;
}
function Layout({ query, setQuery }) {
  return <Page query={query} setQuery={setQuery} />; // unused here
}
function Page({ query, setQuery }) {
  return <FilterableList query={query} setQuery={setQuery} />; // unused here
}`,
          },
          explanation:
            'Lift state to the lowest common ancestor of the components that need it, not reflexively to the top of the tree. Every extra hop is a pass-through component that adds no value and increases coupling.',
        },
      ],
    },
    examples: [
      {
        title: 'A Minimal Drilling Chain',
        lang: 'jsx',
        code: `function App() {
  const [user, setUser] = useState({ name: 'Chaitanya', role: 'admin' });
  return <Layout user={user} setUser={setUser} />;
}

function Layout({ user, setUser }) {
  // Layout renders navigation and never reads "user" itself
  return (
    <div className="layout">
      <Sidebar user={user} setUser={setUser} />
    </div>
  );
}

function Sidebar({ user, setUser }) {
  // Sidebar renders links and never reads "user" itself either
  return <UserMenu user={user} setUser={setUser} />;
}

function UserMenu({ user, setUser }) {
  // Finally, "user" is used here
  return (
    <div>
      <span>{user.name}</span>
      <button onClick={() => setUser(null)}>Log out</button>
    </div>
  );
}`,
        description:
          'user and setUser pass through Layout and Sidebar untouched — both components only exist as couriers for props they never render.',
      },
      {
        title: 'Reducing Drilling With Composition (Children as Slots)',
        lang: 'jsx',
        code: `// Instead of forwarding "user" through Layout and Sidebar,
// render UserMenu where it is needed and pass it down as a prop element.
function App() {
  const [user, setUser] = useState({ name: 'Chaitanya', role: 'admin' });
  return (
    <Layout sidebarContent={<UserMenu user={user} setUser={setUser} />} />
  );
}

function Layout({ sidebarContent }) {
  return (
    <div className="layout">
      <Sidebar>{sidebarContent}</Sidebar>
    </div>
  );
}

function Sidebar({ children }) {
  return <div className="sidebar">{children}</div>;
}`,
        description:
          'Composition (passing JSX as children/props) removes drilling for this one case without introducing Context or Redux — a reminder that not every drilling problem needs a global store.',
      },
    ],
    tips: {
      proTips: [
        'Ask "does this component render anything using this prop?" — if not, it is a pass-through candidate',
        'Try composition (children, render props, component slots) before reaching for Context or Redux',
        'Keep a mental line between local UI state (useState nearby) and shared app state (lift or globalize)',
        'Prop-drilling pain is proportional to tree depth times how often the shared value changes — both matter',
      ],
      pitfalls: [
        'Lifting every piece of state to the top "to be safe" — this creates drilling even when it is avoidable',
        'Confusing prop drilling with a performance problem — it is primarily a maintainability problem',
        'Reaching for Redux at the first sign of two levels of prop passing, before trying composition',
        'Forgetting to lift setter functions too, then duplicating state in multiple places to work around it',
      ],
    },
    quiz: [
      {
        question: 'What is "lifting state up" in React?',
        options: [
          'Moving state to the nearest common ancestor of the components that need to share it',
          'Moving state into a Redux store',
          'Converting state into a prop type definition',
          'Caching state in localStorage',
        ],
        answerIndex: 0,
        explanation:
          'Lifting state up means relocating state to the closest shared parent so sibling components can both read and update it via props.',
      },
      {
        question: 'Prop drilling is best described as which of the following?',
        options: [
          'A React compiler optimization',
          'Passing props through components that do not use them, just to reach a deeply nested consumer',
          'A bug that causes infinite re-renders',
          'The process of validating prop types at runtime',
        ],
        answerIndex: 1,
        explanation:
          'Prop drilling happens when intermediate components must accept and forward props they never actually use themselves.',
      },
      {
        question: 'Which of these is the clearest signal that prop drilling has become a real problem?',
        options: [
          'A component has more than 3 props total',
          'You add a prop to a component purely so a distant descendant can read it',
          'A component uses useState instead of useReducer',
          'A component is exported as a default export',
        ],
        answerIndex: 1,
        explanation:
          'That specific pattern — threading a prop through components that never render it — is the concrete symptom that shared state has outgrown simple lifting.',
      },
      {
        question: 'Which type of state should generally NOT be lifted up the tree?',
        options: [
          'The logged-in user object needed across many screens',
          'The current theme (light/dark) used app-wide',
          'Whether a single dropdown menu is currently open',
          'A shopping cart shared between the header and checkout page',
        ],
        answerIndex: 2,
        explanation:
          'A dropdown\'s open/closed flag is local UI state that belongs inside the component itself; the others are genuinely shared application state.',
      },
    ],
  },

  {
    id: 'm4-ch2',
    slug: 'react-context-api-provider-pattern',
    title: 'React Context API: Setup, Provider Pattern & Limitations',
    estMinutes: 22,
    overview: {
      summary:
        'The Context API is React\'s built-in answer to prop drilling: it lets a value be "broadcast" from a Provider high in the tree and read directly by any descendant via useContext, skipping every layer in between. This chapter covers createContext/useContext mechanics, the Provider pattern, custom hooks around context, and the re-render limitations that eventually push larger apps toward Redux.',
      objectives: [
        'Create and consume context with createContext and useContext',
        'Structure a Provider component that exposes both state and updater functions',
        'Wrap context access in a custom hook for a cleaner consumer API',
        'Explain why every consumer of a context re-renders when its value changes',
        'Apply memoization and context-splitting to reduce unnecessary re-renders',
        'Recognize the specific limitations that make Context painful for large, frequently-updated state',
      ],
    },
    diagram: {
      title: 'Context Provider Broadcasting to Distant Consumers',
      ascii: `<ThemeProvider value={{ theme, setTheme }}>
  |
  |======== broadcast, no props passed manually ========
  |                    |                    |
  v                    v                    v
Header              Sidebar              Footer
(no useContext)   (no useContext)      useTheme() -- reads context directly
  |
  v
Nav (no useContext)
  |
  v
ThemeToggle -- useTheme() -- reads context directly

Header, Sidebar, Nav never receive "theme" as a prop.
Footer and ThemeToggle pull it straight from context.`,
      caption:
        'Only components that call useContext actually read the value; everything else is skipped entirely, eliminating the pass-through chain.',
    },
    concepts: {
      analogy:
        'Context is like a radio station broadcasting from a tower: any component tuned in (using useContext) picks up the signal directly, no matter how far it is from the tower, without anyone relaying it by hand. The catch is that when the station changes its broadcast, every tuned-in radio gets the update at once — even ones that only cared about the weather segment and not the traffic update, unless the station splits into separate channels.',
      points: [
        'createContext(defaultValue) creates a "channel"; Context.Provider broadcasts a value on it',
        'useContext(Context) subscribes a component to that channel and returns the current value',
        'A custom hook (e.g. useTheme) wrapping useContext hides the plumbing and adds safety checks',
        'Every component subscribed to a context re-renders whenever the Provider\'s value reference changes',
        'Splitting one big context into several focused contexts limits the blast radius of re-renders',
        'Context is designed for low-frequency, broadly-needed values (theme, auth, locale) — not high-frequency state',
      ],
    },
    notes: {
      sections: [
        {
          heading: 'createContext and useContext: The Core API',
          body:
            'createContext(defaultValue) returns a Context object with a Provider and a Consumer (Consumer is legacy; useContext is the modern way to read it). The defaultValue is only used when a component reads the context without any matching Provider above it in the tree — it is a fallback, not a live value.\n\nAny descendant component can call useContext(MyContext) to subscribe to the nearest Provider above it. If a component is not wrapped in a Provider, useContext returns the defaultValue. This is why teams often set a meaningful default (or throw inside a custom hook) to catch "used outside Provider" mistakes early.',
        },
        {
          heading: 'The Provider Pattern in Practice',
          body:
            'The idiomatic structure is to create a dedicated Provider component that owns the state (via useState or useReducer) and passes both the state and its updater functions down through Context.Provider\'s value prop. This Provider is then wrapped around whichever part of the tree needs access — often near the root of the app, but it can be scoped to just one subtree.\n\nA custom hook (useAuth, useTheme, useCart) then wraps useContext(MyContext) so consumers never import or reference the raw Context object directly. This custom hook is also the natural place to throw a helpful error if someone calls it outside the Provider, which turns a silent "undefined" bug into an immediate, clear failure.',
        },
        {
          heading: 'The Re-render Problem',
          body:
            'Context has one well-known limitation: every component that calls useContext for a given Context re-renders whenever that Context\'s value changes — regardless of whether the component uses the specific piece of the value that changed. If a Provider\'s value is an object like { user, theme, cart }, and cart updates on every click, then a component that only reads theme still re-renders on every cart update, because the value object reference changed.\n\nThis is why splitting large, multi-purpose contexts into several narrow ones (AuthContext, ThemeContext, CartContext) is a standard mitigation — consumers subscribe only to the slice they need. Memoizing the value object with useMemo also helps avoid re-renders caused purely by the Provider component re-rendering and recreating a new object literal each time.',
        },
        {
          heading: 'Where Context Stops Being Enough',
          body:
            'Context is excellent for state that changes rarely and is needed broadly: theme, authenticated user, locale, feature flags. It struggles when state changes frequently (every keystroke, every second) and is read by many components, because there is no built-in mechanism to let a component subscribe to just a slice of a large state object without re-rendering on unrelated changes — that requires manual context-splitting, memoization, or reaching for a library like Redux or Zustand that solves selective subscription natively.\n\nContext also has no built-in devtools, no time-travel debugging, no middleware, and no standardized pattern for complex update logic across multiple related pieces of state — gaps that Redux is specifically designed to fill, covered next.',
        },
      ],
      comparisons: [
        {
          title: 'Custom Hook Wrapper vs Raw useContext Everywhere',
          good: {
            lang: 'jsx',
            code: `const ThemeContext = createContext(undefined);

function ThemeProvider({ children }) {
  const [theme, setTheme] = useState('light');
  const value = useMemo(() => ({ theme, setTheme }), [theme]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

function useTheme() {
  const ctx = useContext(ThemeContext);
  if (ctx === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return ctx;
}

// Consumer:
function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  return <button onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}>{theme}</button>;
}`,
          },
          bad: {
            lang: 'jsx',
            code: `const ThemeContext = createContext();

function ThemeProvider({ children }) {
  const [theme, setTheme] = useState('light');
  // New object literal every render, no memoization
  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

// Every consumer does this directly, no safety check, no memo:
function ThemeToggle() {
  const { theme, setTheme } = useContext(ThemeContext);
  return <button onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}>{theme}</button>;
}`,
          },
          explanation:
            'The custom hook centralizes the "used outside Provider" check in one place, and useMemo prevents a brand-new value object from being created (and re-render triggered) on every Provider render.',
        },
      ],
    },
    examples: [
      {
        title: 'Full Auth Context Setup',
        lang: 'jsx',
        code: `// AuthContext.js
const AuthContext = createContext(undefined);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);

  const login = (userData) => setUser(userData);
  const logout = () => setUser(null);

  const value = useMemo(() => ({ user, login, logout }), [user]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

// main.jsx
function App() {
  return (
    <AuthProvider>
      <Dashboard />
    </AuthProvider>
  );
}

// Anywhere deep in the tree, no props needed:
function LogoutButton() {
  const { logout } = useAuth();
  return <button onClick={logout}>Log out</button>;
}`,
        description:
          'A complete, reusable Context module: Provider owns the state, a custom hook exposes it safely, and consumers anywhere in the tree read it with zero prop drilling.',
      },
      {
        title: 'Splitting Contexts to Limit Re-renders',
        lang: 'jsx',
        code: `// Instead of one AppContext with { user, theme, notifications }
// split into independent providers so unrelated updates do not cascade.
function AppProviders({ children }) {
  return (
    <AuthProvider>
      <ThemeProvider>
        <NotificationsProvider>{children}</NotificationsProvider>
      </ThemeProvider>
    </AuthProvider>
  );
}

// A component reading only theme never re-renders when notifications change,
// because it only subscribes to ThemeContext via useTheme().
function Header() {
  const { theme } = useTheme();
  return <header className={theme}>...</header>;
}`,
        description:
          'Composing several narrow providers instead of one wide one means components only re-render for the slice of state they actually subscribe to.',
      },
    ],
    tips: {
      proTips: [
        'Always wrap raw useContext calls in a custom hook (useAuth, useTheme) for safety checks and a cleaner API',
        'Memoize the Provider\'s value object with useMemo so it does not change reference on every parent render',
        'Split contexts by concern (auth, theme, cart) rather than one giant "AppContext"',
        'Use useReducer inside a Provider instead of several useState calls when update logic gets complex',
      ],
      pitfalls: [
        'Putting frequently-changing, high-frequency state (e.g. mouse position, form keystrokes) into Context',
        'Passing a brand-new object literal to Provider value without memoization, causing needless re-renders',
        'Building one mega-context that holds unrelated state, forcing all consumers to re-render together',
        'Forgetting the Provider entirely and being confused why useContext returns the default (often undefined)',
      ],
    },
    quiz: [
      {
        question: 'What does createContext(defaultValue) return, and when is defaultValue actually used?',
        options: [
          'A Context object; the default is used only when no matching Provider exists above the consumer',
          'A Redux store; the default is the initial state',
          'A hook; the default is passed to every call automatically',
          'A component; the default is its display name',
        ],
        answerIndex: 0,
        explanation:
          'The defaultValue is purely a fallback for consumers rendered outside any Provider — it is not a live, shared value.',
      },
      {
        question: 'Why is it recommended to wrap useContext in a custom hook like useAuth()?',
        options: [
          'It is required by React and will not compile otherwise',
          'It improves runtime performance of context reads',
          'It centralizes a "used outside Provider" check and hides implementation details from consumers',
          'It converts the context into a Redux slice automatically',
        ],
        answerIndex: 2,
        explanation:
          'A custom hook gives one place to validate usage and keeps consumers decoupled from the raw Context object.',
      },
      {
        question: 'What happens to a component that calls useContext(MyContext) when the Provider\'s value changes?',
        options: [
          'It re-renders only if it reads the specific field that changed',
          'It never re-renders automatically; it must poll for changes',
          'It re-renders whenever the value reference changes, regardless of which field changed',
          'It throws an error unless memoized',
        ],
        answerIndex: 2,
        explanation:
          'Context has no fine-grained subscription: any change to the Provider value reference re-renders every subscribed consumer, which is Context\'s main scaling limitation.',
      },
      {
        question: 'Which scenario is Context API LEAST well suited for, based on its known limitations?',
        options: [
          'Sharing the current locale across the whole app',
          'Sharing a rarely-changing feature flag set',
          'Sharing state that updates on every keystroke and is read by dozens of components',
          'Sharing the logged-in user object',
        ],
        answerIndex: 2,
        explanation:
          'High-frequency updates read by many components trigger widespread re-renders under Context, since it lacks selective/slice-based subscriptions.',
      },
    ],
  },

  {
    id: 'm4-ch3',
    slug: 'why-redux-is-needed',
    title: 'Where & Why Redux Is Needed',
    estMinutes: 20,
    overview: {
      summary:
        'Context solves prop drilling but not the deeper problems of large, complex, frequently-changing application state: predictable updates, cross-cutting concerns, debugging visibility, and coordination across independently-built parts of an app. This chapter explains the specific problems Redux was designed to solve and introduces the "predictable state container" concept before Redux Toolkit\'s concrete APIs in the next chapter.',
      objectives: [
        'Describe the three core principles of Redux: single source of truth, read-only state, pure reducers',
        'Explain why time-travel debugging requires those principles to work at all',
        'Identify when complex, interrelated global state outgrows plain Context',
        'Explain the role Redux plays in micro-frontend architectures needing a shared state contract',
        'Distinguish "Redux solves this" problems from "Context solves this" problems',
        'Preview how middleware (logging, async, persistence) plugs into the Redux dispatch pipeline',
      ],
    },
    diagram: {
      title: 'The Predictable Redux Update Cycle',
      ascii: `        dispatch(action)
             |
             v
   +----------------------+
   |   Middleware chain    |  (logging, thunk/async, persistence)
   +----------------------+
             |
             v
   +----------------------+
   |   Root Reducer(s)     |  pure function: (state, action) => newState
   +----------------------+
             |
             v
   +----------------------+
   |   New Store State     |  single, immutable source of truth
   +----------------------+
             |
             v
   Connected Components re-render
   (only the ones whose selected slice changed)

Every past state + action pair is recorded,
which is exactly what makes time-travel possible.`,
      caption:
        'Because every state transition is a pure function of (previous state, action), the whole history of transitions can be recorded, replayed, and rewound.',
    },
    concepts: {
      analogy:
        'Think of Redux like a bank\'s official ledger versus everyone keeping their own sticky notes about balances. In the ledger model, every transaction (action) is written down in order, the current balance (state) is always derived by replaying the ledger, and an auditor can rewind to any point in history to see exactly how the balance got there. Sticky notes (scattered local state or ad-hoc Context) can drift out of sync and leave no trail of how a value changed.',
      points: [
        'Redux keeps the entire app\'s state in a single object tree — one source of truth, not many scattered ones',
        'State is read-only: the only way to change it is to dispatch a plain object describing what happened (an action)',
        'Reducers are pure functions: same (state, action) input always produces the same new state, with no side effects',
        'Purity plus the action log together is what makes time-travel debugging and "replay this bug" workflows possible',
        'Middleware sits between dispatch and the reducer, enabling logging, async logic, and persistence without breaking purity',
        'In micro-frontends, a shared Redux contract (or event bus feeding it) lets independently-deployed apps agree on shared state shape',
      ],
    },
    notes: {
      sections: [
        {
          heading: 'The Three Principles, and Why They Exist',
          body:
            'Redux is built on three rules. First, single source of truth: the whole app state lives in one store, so any component can (in theory) know the complete state of the app by looking in one place — this eliminates the "which copy of this data is current" problem that scattered local state or multiple contexts can create. Second, state is read-only: components never mutate state directly; they dispatch actions (plain objects describing "what happened," like { type: "cart/itemAdded", payload: { id: 7 } }) and only reducers are allowed to compute new state. Third, reducers are pure functions: given the same previous state and the same action, a reducer always returns the same new state, and never mutates its inputs or performs side effects like API calls.\n\nThese are not arbitrary rules — each one is a prerequisite for the guarantees Redux gives you. Purity is what makes state changes predictable and testable in isolation, without needing to run the whole app.',
        },
        {
          heading: 'Time-Travel Debugging: Why It Only Works Because of Purity',
          body:
            'Because reducers are pure and every state change happens through a dispatched action, Redux DevTools can record every action alongside the resulting state, in order, as an immutable log. That log lets a developer literally scrub backward and forward through the app\'s history — clicking on any past action instantly re-renders the UI as it looked at that moment, without re-running any code, because the corresponding state snapshot was already computed and stored.\n\nThis is impossible to build reliably on top of state that is mutated in place, or on component state scattered across many local useState/useReducer calls with no unified log. Context API state can be inspected with React DevTools, but there is no standardized, recorded action history to rewind through — this is a capability gap Redux fills by design, not by accident.',
        },
        {
          heading: 'When Global State Gets Genuinely Complex',
          body:
            'Context is fine for a handful of loosely related values (theme, locale, current user). Redux earns its cost when state is large, deeply interrelated, and updated from many different places: a shopping cart that reacts to product selection, coupon codes, inventory checks, and checkout flow; a collaborative editor with undo/redo across many entity types; a dashboard where dozens of widgets read overlapping slices of server data and derived values.\n\nIn these cases you need consistent, centralized update logic (reducers), the ability to compose many independent reducers into one coherent state tree (combineReducers under the hood), and normalized, selector-driven access to slices of state without prop drilling or context re-render storms. That combination — not just "avoiding prop drilling" — is what plain Context does not provide out of the box.',
        },
        {
          heading: 'Redux in Micro-Frontend Architectures',
          body:
            'When a large product is split into micro-frontends — independently built and deployed React apps composed together at runtime — teams still often need a shared notion of state: the logged-in user, cart contents, or feature flags that must stay consistent across app boundaries. A shared Redux store (or a store-per-app synchronized through events) gives independently-owned teams a well-defined, versioned contract for that shared state, with the same predictability and debuggability principles applying across the whole composed application, not just one team\'s subtree.\n\nThis is a scenario where Context genuinely cannot help at all, since Context is scoped to a single React tree and provider hierarchy — it was never designed to bridge separately bundled applications.',
        },
      ],
      comparisons: [
        {
          title: 'Pure Reducer vs Reducer With a Side Effect',
          good: {
            lang: 'jsx',
            code: `// Pure: same inputs always produce same output, no side effects
function cartReducer(state = { items: [] }, action) {
  switch (action.type) {
    case 'cart/itemAdded':
      return { items: [...state.items, action.payload] };
    default:
      return state;
  }
}`,
          },
          bad: {
            lang: 'jsx',
            code: `// Impure: mutates state directly AND performs a side effect
function cartReducer(state = { items: [] }, action) {
  switch (action.type) {
    case 'cart/itemAdded':
      state.items.push(action.payload); // mutation!
      localStorage.setItem('cart', JSON.stringify(state)); // side effect!
      return state;
    default:
      return state;
  }
}`,
          },
          explanation:
            'Mutating state or performing side effects inside a reducer breaks the purity guarantee that time-travel debugging and predictable re-renders depend on — persistence and other side effects belong in middleware, not the reducer itself.',
        },
      ],
    },
    examples: [
      {
        title: 'An Action and a Pure Reducer, Conceptually',
        lang: 'jsx',
        code: `// An action is just a plain, serializable object describing what happened
const action = {
  type: 'cart/itemAdded',
  payload: { id: 7, name: 'Mechanical Keyboard', price: 79 },
};

// The reducer is the only place allowed to interpret that action
function cartReducer(state = { items: [], total: 0 }, action) {
  switch (action.type) {
    case 'cart/itemAdded': {
      const items = [...state.items, action.payload];
      const total = items.reduce((sum, item) => sum + item.price, 0);
      return { items, total };
    }
    default:
      return state;
  }
}

// dispatch(action) is the only way to trigger this update
// store.dispatch(action) -> reducer runs -> new state -> subscribers notified`,
        description:
          'Because the action is a plain serializable object and the reducer is pure, this exact transition can be logged, replayed, and unit-tested with zero setup.',
      },
    ],
    comparisonTables: [
      {
        title: 'What Context Solves vs What Redux Additionally Solves',
        headers: ['Problem', 'React Context', 'Redux'],
        rows: [
          ['Avoiding prop drilling', 'Yes', 'Yes (via a store + selectors)'],
          ['Centralized, predictable update logic for complex state', 'Not built-in', 'Yes, via reducers'],
          ['Time-travel debugging / action history', 'No', 'Yes, via Redux DevTools'],
          ['Selective re-rendering on large, frequently-updated state', 'Manual (split contexts)', 'Built-in via selectors'],
          ['Middleware for logging/async/persistence', 'No standard mechanism', 'Yes, first-class concept'],
          ['Sharing state across independently deployed micro-frontends', 'Not designed for this', 'Common pattern via a shared store/contract'],
        ],
      },
    ],
    tips: {
      proTips: [
        'Reach for Redux when you need centralized, testable update logic across many related pieces of state — not just to avoid prop drilling',
        'Keep every reducer pure; push side effects (API calls, logging, persistence) into middleware',
        'Use Redux DevTools from day one on any Redux project — the action log is often the fastest way to diagnose a bug',
        'In micro-frontend setups, treat the shared store shape as a versioned contract between teams',
      ],
      pitfalls: [
        'Adopting Redux for a small app where a couple of Context providers would fully solve the problem',
        'Writing reducers that mutate state directly (works in some libraries, but breaks the core Redux contract)',
        'Assuming Context and Redux are interchangeable — they overlap on prop drilling but diverge on debugging, middleware, and scale',
        'Treating time-travel debugging as a nice-to-have rather than recognizing it as a direct consequence of purity you must preserve',
      ],
    },
    quiz: [
      {
        question: 'Which of the following is NOT one of the three core Redux principles?',
        options: [
          'Single source of truth',
          'State is read-only; changes happen via dispatched actions',
          'Reducers are pure functions',
          'Components must directly mutate the store for performance',
        ],
        answerIndex: 3,
        explanation:
          'Direct mutation violates Redux\'s read-only state principle; all changes must go through dispatched actions handled by pure reducers.',
      },
      {
        question: 'Why does time-travel debugging depend specifically on reducers being pure functions?',
        options: [
          'Pure functions run faster, which is required for smooth animations',
          'Purity guarantees the same (state, action) always yields the same result, so past states can be reliably recorded and replayed',
          'Impure reducers are not allowed by the JavaScript language',
          'It does not depend on purity; any reducer style supports time travel',
        ],
        answerIndex: 1,
        explanation:
          'Because pure reducers are deterministic and side-effect-free, every past action/state pair can be trusted as an accurate, replayable snapshot.',
      },
      {
        question: 'Which scenario is a distinctive case where Redux helps in a way Context fundamentally cannot?',
        options: [
          'Sharing a rarely-changing theme value across a single React app',
          'Sharing state consistently across several independently deployed micro-frontend apps',
          'Avoiding a two-level prop drilling chain in a small component tree',
          'Passing a callback function down one level of components',
        ],
        answerIndex: 1,
        explanation:
          'Context is scoped to one provider hierarchy within a single React tree; it was never designed to bridge separately bundled, independently deployed applications the way a shared Redux contract can.',
      },
      {
        question: 'In the Redux update cycle, where does middleware sit?',
        options: [
          'Inside the reducer function itself',
          'Between dispatch(action) and the reducer receiving that action',
          'Only inside React components, never near the store',
          'After the UI has already re-rendered',
        ],
        answerIndex: 1,
        explanation:
          'Middleware intercepts actions after dispatch and before they reach the reducer, which is how logging, async logic, and persistence are added without making reducers impure.',
      },
    ],
  },

  {
    id: 'm4-ch4',
    slug: 'redux-toolkit-store-slices',
    title: 'Redux Toolkit: Store, Slices & Hooks',
    estMinutes: 28,
    overview: {
      summary:
        'Redux Toolkit (RTK) is the official, modern way to write Redux: it eliminates almost all the boilerplate of classic Redux (hand-written action types, action creators, combineReducers, immutability helpers) while keeping every core principle from the previous chapter intact. This chapter builds a small feature slice end-to-end with createSlice, wires it into configureStore, handles async logic with extraReducers, and connects components with useSelector and useDispatch.',
      objectives: [
        'Set up a store with configureStore and register one or more slices',
        'Write a feature slice with createSlice, including reducers that use "mutating" syntax safely via Immer',
        'Model async request lifecycles (pending/fulfilled/rejected) with createAsyncThunk and extraReducers',
        'Read state in components with useSelector, including memoized/derived selectors',
        'Dispatch actions from components with useDispatch and the slice\'s generated action creators',
        'Understand how RTK preserves Redux\'s purity and predictability while removing manual boilerplate',
      ],
    },
    diagram: {
      title: 'Redux Toolkit Data Flow for a Todos Feature',
      ascii: `Component
  |
  | dispatch(todosSlice.actions.todoAdded(text))
  v
configureStore  --------------------------+
  |                                       |
  | routes action to matching slice       |
  v                                       |
todosSlice.reducer                       |
  (built by createSlice, uses Immer      |
   so "mutating" code is safe)           |
  |                                       |
  v                                       |
New state.todos  ----------------------->  store
                                            |
                                            | state changes notify subscribers
                                            v
Component: useSelector(state => state.todos)
  -> re-renders only if the SELECTED slice changed`,
      caption:
        'createSlice generates the reducer, action types, and action creators together; configureStore wires slices into one root store with sensible defaults (DevTools, thunk middleware) already set up.',
    },
    concepts: {
      analogy:
        'Classic Redux is like building furniture from raw lumber: you cut every action type string by hand, hand-carve each action creator, and hand-assemble the reducer switch statement. Redux Toolkit is the flat-pack furniture kit: createSlice hands you pre-cut, matched pieces (action types, action creators, and the reducer) generated together from one description, and configureStore snaps the whole thing together with the right tools (DevTools, thunk middleware) already in the box.',
      points: [
        'createSlice takes a name, initialState, and a map of "reducers" and returns a ready-to-use reducer plus matching action creators',
        'Inside a slice reducer you can write code that looks like direct mutation (state.value += 1) — Immer translates it into safe, immutable updates behind the scenes',
        'configureStore replaces createStore + combineReducers + manual middleware setup with one call and good defaults',
        'createAsyncThunk generates three action types automatically (pending, fulfilled, rejected) for one async operation',
        'extraReducers lets a slice respond to actions it did not define itself, which is exactly how it hooks into a thunk\'s lifecycle',
        'useSelector and useDispatch are the two hooks that connect any component to the store, replacing the older connect() HOC pattern',
      ],
    },
    notes: {
      sections: [
        {
          heading: 'createSlice: Reducer, Actions, and Types in One Place',
          body:
            'In classic Redux, you defined action type strings, action creator functions, and a reducer\'s switch statement separately, and kept them in sync by hand. createSlice({ name, initialState, reducers }) collapses all three into a single object: each key in "reducers" becomes both a case in the generated reducer and an exported action creator with a matching, automatically-namespaced type string like "todos/todoAdded".\n\nCrucially, the functions you write inside "reducers" can use direct-looking mutation syntax (state.items.push(newItem), state.count += 1) because createSlice wraps every reducer with Immer, a library that tracks these "mutations" against a draft and produces a correctly immutable new state object. The purity contract from the previous chapter is preserved — the reducer function still behaves as a pure function from the outside — but the ergonomics inside are much closer to plain JavaScript.',
        },
        {
          heading: 'configureStore: Sensible Defaults, Less Wiring',
          body:
            'configureStore({ reducer: { todos: todosSlice.reducer, user: userSlice.reducer } }) replaces the classic createStore + combineReducers(...) + applyMiddleware(...) chain. It automatically combines the slice reducers into one root reducer, adds the Redux DevTools extension in development, and includes redux-thunk middleware by default so async action creators work out of the box, plus built-in checks that catch accidental state mutation and non-serializable values in development.\n\nThe result is the same store object as classic Redux — same dispatch, same subscribe, same getState — RTK just removes the manual setup most projects were writing by hand anyway.',
        },
        {
          heading: 'Async Logic: createAsyncThunk and extraReducers',
          body:
            'Fetching data is inherently asynchronous, but reducers must stay synchronous and pure. createAsyncThunk(typePrefix, payloadCreator) wraps an async function (like an API call) and automatically dispatches three actions around it: <prefix>/pending when it starts, <prefix>/fulfilled with the resolved value when it succeeds, and <prefix>/rejected with the error when it fails.\n\nA slice cannot list these thunk-generated action types inside its own "reducers" map (they were not defined there), so createSlice provides a second field, "extraReducers", where a slice can react to actions defined elsewhere — including a thunk\'s pending/fulfilled/rejected. This is the standard way to track loading, success, and error states for a request: set status to "loading" on pending, store the payload and set status to "succeeded" on fulfilled, and store the error message and set status to "failed" on rejected.',
        },
        {
          heading: 'Reading and Dispatching From Components',
          body:
            'useSelector(selectorFn) subscribes a component to the store and returns whatever the selector function derives from state — React-Redux re-renders the component only when that derived value changes (using reference equality by default), which is the built-in "selective re-render" behavior that plain Context lacks without manual splitting.\n\nuseDispatch() returns the store\'s dispatch function directly. Combined with a slice\'s generated action creators, dispatching becomes dispatch(todosSlice.actions.todoAdded("Buy milk")) — no manually constructed action objects, no imported constant strings. For async operations, the same dispatch call works with a thunk: dispatch(fetchTodos()) triggers the whole pending/fulfilled/rejected sequence automatically.',
        },
      ],
      comparisons: [
        {
          title: 'Redux Toolkit Slice vs Classic Redux Boilerplate',
          good: {
            lang: 'jsx',
            code: `// Redux Toolkit: one file, generates types + actions + reducer
const todosSlice = createSlice({
  name: 'todos',
  initialState: { items: [] },
  reducers: {
    todoAdded: (state, action) => {
      state.items.push({ id: nanoid(), text: action.payload, done: false });
    },
    todoToggled: (state, action) => {
      const todo = state.items.find((t) => t.id === action.payload);
      if (todo) todo.done = !todo.done;
    },
  },
});
export const { todoAdded, todoToggled } = todosSlice.actions;
export default todosSlice.reducer;`,
          },
          bad: {
            lang: 'jsx',
            code: `// Classic Redux: types, creators, and reducer hand-written and kept in sync manually
const TODO_ADDED = 'todos/TODO_ADDED';
const TODO_TOGGLED = 'todos/TODO_TOGGLED';

function todoAdded(text) {
  return { type: TODO_ADDED, payload: text };
}
function todoToggled(id) {
  return { type: TODO_TOGGLED, payload: id };
}

function todosReducer(state = { items: [] }, action) {
  switch (action.type) {
    case TODO_ADDED:
      return {
        items: [...state.items, { id: Date.now(), text: action.payload, done: false }],
      };
    case TODO_TOGGLED:
      return {
        items: state.items.map((t) =>
          t.id === action.payload ? { ...t, done: !t.done } : t
        ),
      };
    default:
      return state;
  }
}`,
          },
          explanation:
            'Both versions produce the same predictable, pure-reducer behavior, but the RTK version removes hand-written type strings and manual immutable-update spreading, while Immer keeps the underlying update just as safe.',
        },
      ],
    },
    examples: [
      {
        title: 'Full Feature Slice: Todos With Sync and Async Reducers',
        lang: 'jsx',
        code: `// todosSlice.js
import { createSlice, createAsyncThunk, nanoid } from '@reduxjs/toolkit';

export const fetchTodos = createAsyncThunk('todos/fetchTodos', async () => {
  const response = await fetch('/api/todos');
  return response.json(); // becomes action.payload in "fulfilled"
});

const todosSlice = createSlice({
  name: 'todos',
  initialState: { items: [], status: 'idle', error: null },
  reducers: {
    todoAdded: (state, action) => {
      state.items.push({ id: nanoid(), text: action.payload, done: false });
    },
    todoToggled: (state, action) => {
      const todo = state.items.find((t) => t.id === action.payload);
      if (todo) todo.done = !todo.done;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTodos.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchTodos.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload;
      })
      .addCase(fetchTodos.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message;
      });
  },
});

export const { todoAdded, todoToggled } = todosSlice.actions;
export default todosSlice.reducer;`,
        description:
          'A single slice managing both synchronous local updates (add, toggle) and an async fetch lifecycle (loading, succeeded, failed) using extraReducers.',
      },
      {
        title: 'Store Setup With configureStore',
        lang: 'jsx',
        code: `// store.js
import { configureStore } from '@reduxjs/toolkit';
import todosReducer from './todosSlice';
import userReducer from './userSlice';

export const store = configureStore({
  reducer: {
    todos: todosReducer,
    user: userReducer,
  },
});

// main.jsx
import { Provider } from 'react-redux';
import { store } from './store';

function Root() {
  return (
    <Provider store={store}>
      <App />
    </Provider>
  );
}`,
        description:
          'configureStore combines multiple slice reducers into one root store, and react-redux\'s Provider makes that store available to useSelector/useDispatch anywhere below it.',
      },
      {
        title: 'Component Wiring With useSelector and useDispatch',
        lang: 'jsx',
        code: `import { useSelector, useDispatch } from 'react-redux';
import { useEffect } from 'react';
import { fetchTodos, todoAdded, todoToggled } from './todosSlice';

function TodoList() {
  const dispatch = useDispatch();
  const todos = useSelector((state) => state.todos.items);
  const status = useSelector((state) => state.todos.status);

  useEffect(() => {
    if (status === 'idle') dispatch(fetchTodos());
  }, [status, dispatch]);

  if (status === 'loading') return <p>Loading...</p>;

  return (
    <ul>
      {todos.map((todo) => (
        <li key={todo.id} onClick={() => dispatch(todoToggled(todo.id))}>
          {todo.done ? 'Done: ' : ''}{todo.text}
        </li>
      ))}
      <button onClick={() => dispatch(todoAdded('New task'))}>Add</button>
    </ul>
  );
}`,
        description:
          'useSelector reads exactly the slices of state this component needs (items, status), and useDispatch fires both a thunk (fetchTodos) and plain action creators (todoAdded, todoToggled).',
      },
    ],
    tips: {
      proTips: [
        'Keep useSelector selectors small and specific (state.todos.items, not the whole state.todos object) to minimize re-renders',
        'Use extraReducers (or the newer builder.addCase syntax) to model async lifecycles consistently across every slice',
        'Let Immer\'s draft-mutation syntax simplify your reducers — do not manually spread state when a slice reducer already gives you a safe draft',
        'Name thunks and slices consistently (feature/thunkName) so the generated action types stay readable in DevTools',
      ],
      pitfalls: [
        'Trying to mutate state outside of a createSlice reducer (e.g. in a component) — Immer\'s safety only applies inside slice reducers',
        'Returning a new state AND mutating the draft in the same reducer branch — pick one, never both',
        'Selecting the entire store state in useSelector (state => state) instead of the specific slice, causing re-renders on any change',
        'Forgetting to handle the rejected case of a thunk, leaving the UI stuck on a "loading" state after a failed request',
      ],
    },
    quiz: [
      {
        question: 'What three things does createSlice generate from a single configuration object?',
        options: [
          'A component, a hook, and a context',
          'A reducer function, matching action creators, and action type strings',
          'A store, a middleware, and a selector',
          'A thunk, a saga, and an epic',
        ],
        answerIndex: 1,
        explanation:
          'createSlice derives the reducer, the action creators, and the namespaced action type strings all from the same reducers map, keeping them in sync automatically.',
      },
      {
        question: 'Why is it safe to write state.items.push(...) inside a createSlice reducer?',
        options: [
          'Because JavaScript arrays are immutable by default',
          'Because createSlice wraps reducers with Immer, which turns draft mutations into a correctly immutable update',
          'Because React ignores mutations inside reducers',
          'It is not actually safe; it is a common bug in RTK code',
        ],
        answerIndex: 1,
        explanation:
          'Immer lets you write mutating-looking code against a draft state, then produces a new immutable state object under the hood, preserving Redux\'s purity contract.',
      },
      {
        question: 'What is the purpose of extraReducers (or builder.addCase) in a slice?',
        options: [
          'To define entirely new components',
          'To let a slice respond to actions it did not define itself, such as a thunk\'s pending/fulfilled/rejected actions',
          'To replace configureStore',
          'To add extra middleware to the store',
        ],
        answerIndex: 1,
        explanation:
          'extraReducers is specifically for handling actions generated elsewhere (like createAsyncThunk\'s lifecycle actions) that were not part of the slice\'s own reducers map.',
      },
      {
        question: 'When a component calls useSelector((state) => state.todos.items), when does it re-render?',
        options: [
          'On every dispatched action in the entire app, regardless of what changed',
          'Only when the value returned by that selector actually changes',
          'Only when the component is unmounted and remounted',
          'Never automatically; it must be re-triggered manually',
        ],
        answerIndex: 1,
        explanation:
          'react-redux\'s useSelector re-renders the component only when the selected value changes (via reference equality by default), giving built-in selective re-rendering.',
      },
    ],
  },

  {
    id: 'm4-ch5',
    slug: 'rtk-query-data-fetching-caching',
    title: 'RTK Query: Data Fetching, Caching & Invalidation',
    estMinutes: 26,
    overview: {
      summary:
        'RTK Query is the data-fetching and caching layer built into Redux Toolkit. Instead of hand-writing useEffect calls, loading/error state, and manual re-fetch logic with Axios or fetch, createApi lets you declare endpoints once and get caching, request de-duplication, background re-fetching, and tag-based cache invalidation for free. This chapter builds a small API slice and compares it directly against the manual useEffect + Axios pattern it replaces.',
      objectives: [
        'Define an API slice with createApi, a baseQuery, and typed endpoints',
        'Use auto-generated hooks (useGetXQuery, useAddXMutation) in components',
        'Explain RTK Query\'s caching model: cache keys, subscription counting, and automatic garbage collection',
        'Apply tag-based invalidation (providesTags/invalidatesTags) to keep cached data fresh after mutations',
        'Compare RTK Query\'s automatic behavior against manual useEffect + Axios/fetch data fetching',
        'Recognize when RTK Query is the right tool versus when plain thunks or a simpler fetch are sufficient',
      ],
    },
    diagram: {
      title: 'RTK Query Cache Lifecycle for One Endpoint',
      ascii: `Component A renders
  useGetTodosQuery()
        |
        v
  Is there a cache entry for this query key?
        |
   +----+----+
   | No       | Yes
   v          v
 Fetch      Serve cached data instantly
 request    (+ maybe background refetch)
   |
   v
 Store result under cache key "getTodos(undefined)"
   |
   v
 Component A subscribed ---+
                            |
 Component B mounts,        |
 same query key ------------+---> shares the SAME cache entry,
                                   no second network request

 Mutation: addTodo(...) runs
        |
        v
 invalidatesTags: ['Todos']
        |
        v
 Any cached query with providesTags: ['Todos']
 is marked stale and automatically re-fetched`,
      caption:
        'RTK Query keys the cache by endpoint + arguments, shares one cache entry across every subscribed component, and re-fetches automatically when a mutation invalidates a matching tag.',
    },
    concepts: {
      analogy:
        'Manual fetching with useEffect and Axios is like every visitor to a library photocopying a book from scratch every time they want to read it, even if someone photocopied the exact same book five minutes earlier. RTK Query is the library\'s shared reading room: the first request fetches and shelves a copy, everyone after that just reads the shelved copy, and when the librarian receives updated pages (a mutation), only the exact books tagged as affected get reprinted — everything else stays put.',
      points: [
        'createApi defines a whole "API slice" — a base URL plus a set of typed endpoints — in one place, not spread across components',
        'Each query endpoint automatically generates a React hook (useGetTodosQuery) that handles fetching, caching, loading, and error state',
        'RTK Query de-duplicates requests: two components requesting the same data at the same time trigger only one network call',
        'Cache entries are keyed by endpoint name plus serialized arguments, so different arguments get independent cache entries',
        'providesTags on queries and invalidatesTags on mutations form a declarative dependency graph for automatic re-fetching',
        'Unused cache entries are garbage-collected automatically after a configurable idle time once no component is subscribed',
      ],
    },
    notes: {
      sections: [
        {
          heading: 'Defining an API Slice With createApi',
          body:
            'createApi({ reducerPath, baseQuery, tagTypes, endpoints }) is the single entry point for RTK Query. baseQuery (commonly fetchBaseQuery({ baseUrl: ... })) describes how to make the underlying HTTP request, similar to configuring an Axios instance once. The endpoints builder function then declares each operation as either a "query" (a GET-like read that gets cached) or a "mutation" (a write that can invalidate cached data).\n\nThe object returned by createApi bundles a ready-to-use reducer (added to the store like any other slice), middleware (required for caching/invalidation timers to work), and a full set of auto-generated hooks — one pair of query/mutation hooks per endpoint you defined, with names derived automatically from the endpoint name (getTodos becomes useGetTodosQuery).',
        },
        {
          heading: 'The Caching Model: Keys, Subscriptions, and Garbage Collection',
          body:
            'Every query hook call is identified by a cache key made of the endpoint name plus its serialized arguments — useGetTodoQuery(5) and useGetTodoQuery(6) are different cache entries, but two components both calling useGetTodoQuery(5) at the same time share one entry and one underlying network request. RTK Query tracks how many components are currently "subscribed" to each cache entry (i.e., currently rendered and using that hook call).\n\nWhen the last subscriber unmounts, the entry is not deleted immediately — it stays around for a short configurable window (keepUnusedDataFor, default 60 seconds) in case another component needs the same data soon, then it is garbage-collected if nothing re-subscribes. This is what makes navigating back and forth between screens feel instant: the second visit often serves data straight from cache before deciding whether to refetch in the background.',
        },
        {
          heading: 'Tag-Based Invalidation',
          body:
            'Query endpoints can declare providesTags: ["Todos"] to say "the data I return is tagged as Todos." Mutation endpoints can declare invalidatesTags: ["Todos"] to say "after I run successfully, treat anything tagged Todos as stale." When a mutation with invalidatesTags: ["Todos"] completes, RTK Query automatically marks every cached query providing that tag as invalid and triggers a re-fetch for any of those queries that currently have active subscribers.\n\nTags can be more granular than a whole entity type — providesTags: (result) => result.map(({ id }) => ({ type: "Todos", id })) tags each individual item, so a mutation can invalidate just one item ({ type: "Todos", id: 5 }) instead of refetching the entire list unnecessarily. This declarative graph replaces manually tracked "did this change, do I need to refetch that" logic that is easy to get wrong by hand.',
        },
        {
          heading: 'RTK Query vs Manual useEffect + Axios/Fetch',
          body:
            'A typical manual data-fetching component writes a useEffect that calls Axios or fetch, tracks its own loading/error/data state with useState, guards against race conditions when the component re-renders with new arguments, and has no way to share a fetched result with a sibling component unless that state is lifted or put in Context. Refetching after a related mutation (e.g. re-fetching a list after adding an item) is usually done by manually calling the same fetch function again wherever it makes sense, which is easy to forget in one spot and duplicate in another.\n\nRTK Query replaces all of that scaffolding with one endpoint declaration: caching, de-duplication across components, loading/error flags returned from the hook, and automatic re-fetching driven by tags instead of manually remembered call sites. It does not replace Axios/fetch as the transport (fetchBaseQuery is a thin wrapper, and a custom baseQuery can wrap Axios directly) — it replaces the manual state management and invalidation logic built around that transport.',
        },
      ],
      comparisons: [
        {
          title: 'RTK Query Endpoint vs Manual useEffect + Axios',
          good: {
            lang: 'jsx',
            code: `// api.js
export const api = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({ baseUrl: '/api' }),
  tagTypes: ['Todos'],
  endpoints: (builder) => ({
    getTodos: builder.query({
      query: () => '/todos',
      providesTags: ['Todos'],
    }),
    addTodo: builder.mutation({
      query: (text) => ({ url: '/todos', method: 'POST', body: { text } }),
      invalidatesTags: ['Todos'],
    }),
  }),
});
export const { useGetTodosQuery, useAddTodoMutation } = api;

// TodoList.jsx
function TodoList() {
  const { data: todos, isLoading, error } = useGetTodosQuery();
  const [addTodo] = useAddTodoMutation();

  if (isLoading) return <p>Loading...</p>;
  if (error) return <p>Failed to load todos</p>;

  return (
    <>
      <ul>{todos.map((t) => <li key={t.id}>{t.text}</li>)}</ul>
      <button onClick={() => addTodo('New task')}>Add</button>
    </>
  );
}`,
          },
          bad: {
            lang: 'jsx',
            code: `// Manual fetching: repeated in every component that needs todos
function TodoList() {
  const [todos, setTodos] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    axios.get('/api/todos')
      .then((res) => { if (!cancelled) setTodos(res.data); })
      .catch((err) => { if (!cancelled) setError(err); })
      .finally(() => { if (!cancelled) setIsLoading(false); });
    return () => { cancelled = true; };
  }, []);

  const addTodo = async (text) => {
    await axios.post('/api/todos', { text });
    // must remember to manually re-fetch here, and everywhere else
    // that also renders a todos list, or the UI goes stale
    const res = await axios.get('/api/todos');
    setTodos(res.data);
  };

  if (isLoading) return <p>Loading...</p>;
  if (error) return <p>Failed to load todos</p>;

  return (
    <>
      <ul>{todos.map((t) => <li key={t.id}>{t.text}</li>)}</ul>
      <button onClick={() => addTodo('New task')}>Add</button>
    </>
  );
}`,
          },
          explanation:
            'The manual version needs hand-rolled loading/error state, a cancellation guard against race conditions, and a manually remembered re-fetch after every mutation — RTK Query gets all of this from two endpoint declarations and tag-based invalidation, and shares the cache with any other component using the same query.',
        },
      ],
    },
    examples: [
      {
        title: 'API Slice With Query and Mutation Endpoints',
        lang: 'jsx',
        code: `// apiSlice.js
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

export const apiSlice = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({ baseUrl: '/api' }),
  tagTypes: ['Todos'],
  endpoints: (builder) => ({
    getTodos: builder.query({
      query: () => '/todos',
      providesTags: (result = []) => [
        ...result.map(({ id }) => ({ type: 'Todos', id })),
        { type: 'Todos', id: 'LIST' },
      ],
    }),
    addTodo: builder.mutation({
      query: (text) => ({ url: '/todos', method: 'POST', body: { text } }),
      invalidatesTags: [{ type: 'Todos', id: 'LIST' }],
    }),
    deleteTodo: builder.mutation({
      query: (id) => ({ url: \`/todos/\${id}\`, method: 'DELETE' }),
      invalidatesTags: (result, error, id) => [{ type: 'Todos', id }],
    }),
  }),
});

export const { useGetTodosQuery, useAddTodoMutation, useDeleteTodoMutation } = apiSlice;`,
        description:
          'Per-item tags mean deleting one todo only invalidates that item plus the list marker, instead of forcing a full refetch every time any todo changes.',
      },
      {
        title: 'Registering the API Slice in the Store',
        lang: 'jsx',
        code: `// store.js
import { configureStore } from '@reduxjs/toolkit';
import { apiSlice } from './apiSlice';

export const store = configureStore({
  reducer: {
    [apiSlice.reducerPath]: apiSlice.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(apiSlice.middleware),
});`,
        description:
          'The API slice contributes both a reducer (for cache state) and middleware (for cache lifecycle timers, re-fetch-on-focus, etc.) that must be added to the store.',
      },
    ],
    comparisonTables: [
      {
        title: 'RTK Query vs Manual Axios/Fetch + useEffect',
        headers: ['Concern', 'Manual Axios/Fetch + useEffect', 'RTK Query'],
        rows: [
          ['Loading/error state', 'Hand-written useState per component', 'Returned automatically from the hook'],
          ['Sharing data across components', 'Requires lifting state or Context', 'Automatic via shared cache key'],
          ['De-duplicating simultaneous requests', 'Manual guards needed', 'Built-in'],
          ['Re-fetching after a related mutation', 'Manually remembered at every call site', 'Declarative via invalidatesTags/providesTags'],
          ['Cache cleanup for unused data', 'Not handled', 'Automatic garbage collection (keepUnusedDataFor)'],
          ['Race-condition safety on changing args', 'Manual cancellation flags/AbortController', 'Handled internally'],
        ],
      },
    ],
    tips: {
      proTips: [
        'Design tags around entities and IDs (e.g. { type: "Todos", id }) for precise invalidation instead of refetching entire lists',
        'Use skip / refetchOnMountOrArgChange options on query hooks to fine-tune when a query should refetch',
        'Combine RTK Query with regular createSlice slices — use RTK Query for server data, slices for pure client/UI state',
        'Check the RTK Query DevTools tab to inspect cache entries, subscriber counts, and tag graphs while debugging',
      ],
      pitfalls: [
        'Forgetting to add the api slice\'s middleware to the store, which silently breaks caching and invalidation',
        'Tagging every query and mutation with one giant tag, causing unrelated data to refetch unnecessarily',
        'Duplicating server data into a separate createSlice "just in case" instead of trusting the RTK Query cache as the source of truth',
        'Ignoring the isFetching vs isLoading distinction, leading to confusing loading spinners on background refetches',
      ],
    },
    quiz: [
      {
        question: 'What does createApi return that gets added to the Redux store?',
        options: [
          'Only a set of React components',
          'A reducer and middleware, alongside auto-generated hooks for each endpoint',
          'A single global variable holding all fetched data',
          'Nothing; createApi is unrelated to the Redux store',
        ],
        answerIndex: 1,
        explanation:
          'The object from createApi includes a reducer (for cache state) and middleware (for cache lifecycle behavior), both of which must be wired into configureStore, plus generated hooks per endpoint.',
      },
      {
        question: 'If two components both call useGetTodosQuery() at the same time, what does RTK Query do?',
        options: [
          'It fires two separate network requests, one per component',
          'It throws an error because a query can only be used once',
          'It de-duplicates the request and both components share the same cache entry',
          'It ignores the second component\'s call entirely',
        ],
        answerIndex: 2,
        explanation:
          'RTK Query keys the cache by endpoint plus arguments, so identical simultaneous requests are de-duplicated and shared across every subscribed component.',
      },
      {
        question: 'What is the role of invalidatesTags on a mutation endpoint?',
        options: [
          'It deletes the mutation from the API slice after it runs once',
          'It marks matching cached query data as stale, triggering automatic re-fetching for active subscribers',
          'It prevents the mutation from ever running twice',
          'It converts the mutation into a query',
        ],
        answerIndex: 1,
        explanation:
          'invalidatesTags declares which cached data should be considered stale after the mutation succeeds, and RTK Query automatically re-fetches any actively-subscribed queries providing a matching tag.',
      },
      {
        question: 'Compared to manual useEffect + Axios fetching, which capability does RTK Query provide out of the box?',
        options: [
          'Automatic cache sharing across components and tag-based re-fetching after mutations',
          'A completely different HTTP transport that cannot use fetch or Axios underneath',
          'Server-side rendering, which manual fetching cannot ever achieve',
          'Elimination of the need for a Redux store entirely',
        ],
        answerIndex: 0,
        explanation:
          'RTK Query\'s main advantages over hand-rolled fetching are automatic caching/de-duplication shared across components and declarative, tag-driven invalidation instead of manually remembered refetch calls.',
      },
    ],
  },

  {
    id: 'm4-ch6',
    slug: 'state-management-comparison-matrix',
    title: 'Comparison Matrix: useState vs Context API vs Redux Toolkit vs Zustand',
    estMinutes: 20,
    overview: {
      summary:
        'This wrap-up chapter steps back from any single tool and builds a decision framework for choosing between useState, Context API, Redux Toolkit, and Zustand. It synthesizes everything from this module into one comparison matrix and a practical set of questions to ask before picking a state management approach for a given feature or app.',
      objectives: [
        'Summarize the core mechanics and trade-offs of useState, Context, Redux Toolkit, and Zustand side by side',
        'Use setup complexity, boilerplate, devtools, and performance as concrete decision axes',
        'Match each tool to the scale and shape of state it fits best',
        'Apply a step-by-step decision framework to a new feature before writing any state management code',
        'Recognize that most real apps mix multiple approaches rather than picking exactly one for everything',
      ],
    },
    diagram: {
      title: 'State Management Decision Flow',
      ascii: `Does only ONE component (or its direct children via props) need this state?
        |
      YES -----------------------------> useState / useReducer locally
        |
        NO
        v
Is it read broadly but changes rarely
(theme, locale, auth user, feature flags)?
        |
      YES -----------------------------> React Context (+ custom hook)
        |
        NO
        v
Is it mostly SERVER data (fetch/cache/
invalidate), not client-only UI state?
        |
      YES -----------------------------> RTK Query (inside RTK, or standalone)
        |
        NO
        v
Is the state large, deeply interrelated,
updated from many places, and does it need
devtools / time-travel / strict structure?
        |
      YES -----------------------------> Redux Toolkit
        |
        NO
        v
Want global state with minimal boilerplate,
no Provider tree, light performance needs?
        -----------------------------> Zustand`,
      caption:
        'Each "yes" branch is not exclusive — many real apps use useState for local UI, Context for theme/auth, RTK Query for server data, and Redux Toolkit or Zustand for the remaining complex client state.',
    },
    concepts: {
      analogy:
        'Choosing a state tool is like choosing storage for your home: a junk drawer (useState) is perfect for the few things only one room needs; a household announcement board (Context) works when everyone in the house occasionally needs to see the same rarely-changing notice; a fully indexed warehouse with a manifest and audit log (Redux Toolkit) is worth the overhead when you are managing thousands of interrelated items that many departments update; and a lightweight shared shelf by the front door (Zustand) is ideal when a few households just need to grab and share a handful of common items without filling out warehouse paperwork.',
      points: [
        'useState/useReducer: zero setup, but state is trapped in one component\'s subtree unless lifted or drilled',
        'Context API: built into React, solves prop drilling for broadly-needed low-frequency values, but no selective subscriptions or devtools',
        'Redux Toolkit: most setup and structure, but unmatched predictability, devtools, middleware, and scale for complex, high-traffic state',
        'Zustand: minimal-boilerplate global store with built-in selective subscriptions and no Provider wrapper required',
        'The right choice is rarely all-or-nothing — production apps typically layer several of these tools by concern',
        'Decision axes that matter: setup complexity, boilerplate, devtools/debugging, performance at scale, learning curve, and best-fit use case',
      ],
    },
    notes: {
      sections: [
        {
          heading: 'Recap: What Each Tool Actually Is',
          body:
            'useState (and useReducer for more complex local logic) is React\'s built-in primitive for state owned by one component. It requires no setup and no library, but by design it cannot be read outside that component\'s own subtree without being passed down as props — which is exactly the prop-drilling problem from chapter 1.\n\nContext API is React\'s built-in mechanism for broadcasting a value to any descendant without manual prop passing, solving drilling for state that changes infrequently and is needed broadly (chapter 2) — but every consumer re-renders on any value change, with no selective subscription unless you split contexts manually.\n\nRedux Toolkit is the modern, batteries-included way to build a single, predictable global store: createSlice removes boilerplate, useSelector gives built-in selective re-rendering, and Redux DevTools gives full action history and time-travel debugging (chapters 3-4) — RTK Query on top handles server data caching and invalidation declaratively (chapter 5).\n\nZustand (referenced here for comparison, not covered as its own chapter) is a lightweight third-party global-state library: it creates a store with a plain function, exposes hooks with automatic selective subscriptions out of the box, and needs no Context Provider wrapping the app — a middle ground between Context\'s simplicity and Redux Toolkit\'s structure.',
          },
        {
          heading: 'Setup Complexity and Boilerplate',
          body:
            'useState has essentially zero setup — you call the hook and you are done, but that simplicity stops scaling the moment several distant components need the same value. Context needs a createContext call, a Provider component, and ideally a custom hook wrapper — a small, fixed amount of boilerplate per "channel" of shared state, regardless of how much data flows through it.\n\nRedux Toolkit needs a store (configureStore), one or more slices (createSlice), and a Provider from react-redux wrapping the app — more upfront ceremony than Context, but that ceremony buys structure that pays off as the number of interrelated state pieces grows. Zustand needs a single create() call defining state and actions together, with no Provider at all — the lowest boilerplate of the three global options, at the cost of some of Redux\'s stricter structure and tooling ecosystem.',
        },
        {
          heading: 'Devtools, Debugging, and Performance at Scale',
          body:
            'Context has no dedicated devtools beyond React DevTools\' component inspector — there is no action log, no time travel. Redux Toolkit has the most mature debugging story of the four: Redux DevTools shows every dispatched action, lets you rewind and replay state, and integrates with tooling built specifically around that action-log model.\n\nOn performance at scale, useState is fine as long as state stays local. Context degrades as the shared value grows and updates more frequently, because every consumer re-renders on any change to that context\'s value unless manually split. Redux Toolkit\'s useSelector and Zustand\'s selector-based hooks both re-render components only when their specifically selected slice of state changes, which is what lets both handle large, frequently-updated global state without the re-render storms Context is prone to.',
        },
        {
          heading: 'A Practical Decision Framework',
          body:
            'Before writing any state management code for a new piece of state, ask, in order: Is this state used by only one component and its direct children? If yes, useState/useReducer, done. Is it broadly needed but changes rarely (theme, auth user, locale, feature flags)? If yes, Context is usually sufficient and keeps the dependency count low.\n\nIs the data primarily coming from a server and mainly about fetching/caching/keeping-fresh rather than client-only logic? If yes, reach for RTK Query (which can be used with or without the rest of Redux Toolkit). Is the remaining state large, deeply interrelated across many features, updated from many places, and does the team need devtools-grade debugging or strict, testable update logic? If yes, Redux Toolkit earns its setup cost. If you want global, cross-component state with minimal ceremony and no Provider tree, and the team does not need Redux\'s full middleware/devtools ecosystem, Zustand is a lighter-weight fit. Most non-trivial apps land on a mix: useState everywhere locally, Context for a couple of slow-changing globals, and either Redux Toolkit or Zustand (often alongside RTK Query) for the complex, frequently-updated application state.',
        },
      ],
      comparisons: [
        {
          title: 'Same Feature (Cart Count Badge), Two Different-Scale Solutions',
          good: {
            lang: 'jsx',
            code: `// Small app: Context is proportionate to the actual complexity
const CartContext = createContext(undefined);

function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const value = useMemo(() => ({ items, setItems }), [items]);
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}

function CartBadge() {
  const { items } = useCart();
  return <span>{items.length}</span>;
}`,
          },
          bad: {
            lang: 'jsx',
            code: `// Same tiny feature, but reaching for full Redux Toolkit + store setup
// + a slice + a Provider just to show one badge count, with no other
// complex or interrelated cart logic anywhere else in the app.
const cartSlice = createSlice({
  name: 'cart',
  initialState: { items: [] },
  reducers: {
    itemAdded: (state, action) => { state.items.push(action.payload); },
  },
});

const store = configureStore({ reducer: { cart: cartSlice.reducer } });

function CartBadge() {
  const items = useSelector((state) => state.cart.items);
  return <span>{items.length}</span>;
}
// Store, slice, and Provider wiring for a single badge count is
// disproportionate ceremony relative to the actual state complexity.`,
          },
          explanation:
            'The tool should match the actual complexity of the state, not the other way around — introducing a full store and slice for one simple, low-traffic value adds ceremony without buying meaningful benefit, whereas the same setup becomes clearly justified once cart logic grows (coupons, inventory checks, checkout steps, multiple interrelated updates).',
        },
      ],
    },
    examples: [
      {
        title: 'The Same Counter, Four Ways (Conceptual Side-by-Side)',
        lang: 'jsx',
        code: `// 1. useState — local only, simplest possible
function Counter() {
  const [count, setCount] = useState(0);
  return <button onClick={() => setCount(count + 1)}>{count}</button>;
}

// 2. Context — shareable across the tree, still simple update logic
const CountContext = createContext(undefined);
function useCount() {
  const ctx = useContext(CountContext);
  if (!ctx) throw new Error('useCount must be used within CountProvider');
  return ctx;
}

// 3. Redux Toolkit — global, structured, devtools-friendly
const counterSlice = createSlice({
  name: 'counter',
  initialState: { value: 0 },
  reducers: { incremented: (state) => { state.value += 1; } },
});
// component: const count = useSelector((s) => s.counter.value);
// dispatch(counterSlice.actions.incremented());

// 4. Zustand — global, minimal boilerplate, no Provider
// const useCounterStore = create((set) => ({
//   value: 0,
//   increment: () => set((state) => ({ value: state.value + 1 })),
// }));
// component: const value = useCounterStore((state) => state.value);`,
        description:
          'The same trivial counter shows the boilerplate gradient clearly: each step up buys more structure, tooling, and scale at the cost of more setup — the right pick depends entirely on how the state will actually grow.',
      },
    ],
    comparisonTables: [
      {
        title: 'useState vs Context API vs Redux Toolkit vs Zustand',
        headers: ['Dimension', 'useState', 'Context API', 'Redux Toolkit', 'Zustand'],
        rows: [
          [
            'Setup complexity',
            'None — built into every component',
            'Low — createContext + Provider + optional custom hook',
            'Moderate — store, slice(s), Provider from react-redux',
            'Low — one create() call, no Provider needed',
          ],
          [
            'Boilerplate for a new piece of state',
            'None',
            'Small, fixed per context (Provider + hook)',
            'A slice (reducers + actions) per feature',
            'A few lines added to the store definition',
          ],
          [
            'Devtools / debugging',
            'React DevTools component state only',
            'React DevTools only, no action history',
            'Redux DevTools: full action log, time-travel debugging',
            'Optional Redux DevTools integration, lighter than RTK\'s',
          ],
          [
            'Selective re-rendering at scale',
            'N/A — scoped to one component',
            'Manual only, via splitting contexts',
            'Built-in via useSelector and memoized selectors',
            'Built-in via per-field selector functions',
          ],
          [
            'Learning curve',
            'Minimal — core React knowledge',
            'Small — one new API on top of hooks',
            'Moderate-to-steep — actions, reducers, middleware, thunks',
            'Small-to-moderate — simpler mental model than Redux',
          ],
          [
            'Async / server data handling',
            'Manual (useEffect)',
            'Manual (useEffect inside Provider or consumers)',
            'First-class via RTK Query (caching, invalidation)',
            'Manual, or paired with a separate fetching library',
          ],
          [
            'Best-fit use case',
            'State used by one component and its direct children',
            'Broadly-needed, low-frequency values (theme, auth, locale)',
            'Large, complex, frequently-updated state; needs strict structure and devtools',
            'Global state with minimal ceremony; small-to-mid apps or focused feature stores',
          ],
        ],
      },
    ],
    tips: {
      proTips: [
        'Pick the tool based on the shape and traffic of the state, not on team familiarity or hype alone',
        'It is normal and often correct to combine multiple tools in one app by concern, rather than standardizing on a single one everywhere',
        'Re-evaluate the choice as a feature grows — a Context that started simple can be migrated to Redux Toolkit once real complexity appears',
        'Use RTK Query (or an equivalent caching layer) for server data regardless of which client-state tool you choose for everything else',
      ],
      pitfalls: [
        'Defaulting to Redux Toolkit for every project regardless of actual state complexity, adding unnecessary ceremony',
        'Defaulting to Context for everything and hitting re-render walls once state grows large and frequently-updated',
        'Treating this decision as permanent and irreversible instead of revisiting it as requirements change',
        'Ignoring server-state-specific needs (caching, invalidation, background refetch) and hand-rolling them inside a general-purpose client state tool',
      ],
    },
    quiz: [
      {
        question: 'Which tool is generally the best fit for state that is broadly needed across the app but changes infrequently, such as the current theme?',
        options: ['useState', 'Context API', 'Redux Toolkit', 'None of the above — this always requires a custom solution'],
        answerIndex: 1,
        explanation:
          'Context API is purpose-built for exactly this pattern: broadly-needed, low-frequency values like theme, locale, or the authenticated user.',
      },
      {
        question: 'What distinguishes Zustand from Context API in terms of setup, according to the comparison?',
        options: [
          'Zustand requires a Provider wrapping the whole app; Context does not',
          'Zustand needs no Provider component at all, while Context requires wrapping the tree in a Provider',
          'Zustand and Context are functionally identical with no setup differences',
          'Zustand can only be used for server data, never client state',
        ],
        answerIndex: 1,
        explanation:
          'Zustand stores are created with a single create() call and accessed via hooks directly, with no Provider component required, unlike Context which needs a Provider wrapping consumers.',
      },
      {
        question: 'Why does Redux Toolkit have an advantage in "selective re-rendering at scale" compared to plain Context API?',
        options: [
          'Redux Toolkit disables re-rendering entirely',
          'useSelector re-renders a component only when its specifically selected slice of state changes, while Context re-renders every consumer on any value change unless manually split',
          'Context API does not support hooks at all',
          'Redux Toolkit does not use React components',
        ],
        answerIndex: 1,
        explanation:
          'useSelector\'s selective subscription model means only components whose selected data actually changed re-render, whereas Context consumers all re-render together unless the context is manually split into narrower pieces.',
      },
      {
        question: 'According to the decision framework in this chapter, what should most non-trivial real-world apps do?',
        options: [
          'Choose exactly one state management tool and use it for absolutely everything',
          'Avoid all global state tools and only ever use useState',
          'Mix approaches by concern — e.g. useState locally, Context for a few slow-changing globals, and Redux Toolkit or Zustand plus RTK Query for complex/server state',
          'Rewrite the whole app in a new tool every time requirements change slightly',
        ],
        answerIndex: 2,
        explanation:
          'The chapter argues the right approach is rarely all-or-nothing; production apps typically layer several tools, each matched to the shape and traffic of a particular piece of state.',
      },
    ],
  },
];
