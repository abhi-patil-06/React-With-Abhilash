export default [
  {
    id: 'm3-ch1',
    slug: 'useeffect-dependencies-cleanup-abort',
    title: 'useEffect: Dependencies, Cleanup, and AbortControllers',
    estMinutes: 25,
    overview: {
      summary:
        'useEffect lets a component synchronize with something outside React — the DOM, a subscription, a timer, or a network request. This chapter builds the correct mental model of effects as synchronization (not lifecycle hooks), and covers the dependency array and cleanup functions in depth, including how to cancel in-flight fetches with AbortController.',
      objectives: [
        'Explain why "synchronization" is a better mental model for useEffect than "componentDidMount/Update/Unmount"',
        'Read a dependency array and predict exactly when an effect re-runs',
        'Identify and fix the most common dependency-array bugs (missing deps, stale closures, object/array deps)',
        'Write a cleanup function that correctly tears down subscriptions, timers, and event listeners',
        'Cancel an in-flight fetch request using AbortController to avoid race conditions and setting state on unmounted components',
      ],
    },
    diagram: {
      title: 'The useEffect synchronization loop',
      ascii: `render #1                         render #2 (deps changed)
┌───────────────┐  commit   ┌──────────┐  cleanup   ┌──────────┐
│ Component JSX │ ────────▶ │  DOM up-  │ ─────────▶ │ run OLD  │
│   returned    │           │  to date  │            │ effect's │
└───────────────┘           └────┬─────┘            │ cleanup  │
                                  │                   └────┬─────┘
                                  ▼                        ▼
                            run effect(deps)         run NEW effect(deps)
                            (subscribe, fetch,        (re-subscribe,
                             set timer, etc.)          re-fetch, etc.)

Unmount ─────────────────────────────────────────▶ run LAST cleanup`,
      caption:
        'Every render that changes a dependency tears down the previous effect (cleanup) before running the new one; unmount is just the final cleanup.',
    },
    concepts: {
      analogy:
        'Think of useEffect like a thermostat, not a light switch. A light switch reacts once to a single event (turn on / turn off). A thermostat continuously synchronizes the room to a target temperature — whenever the target or the room conditions change, it re-adjusts, and when you switch it off it runs a shutdown routine. useEffect is the thermostat: it keeps some external system (DOM, subscription, request) in sync with your component\'s current props and state.',
      points: [
        'An effect describes a relationship to synchronize, not a moment in the component lifecycle',
        'React re-runs the effect whenever any value in the dependency array changes between renders',
        'The dependency array is not a performance knob you tune — it is a correctness contract: include every reactive value the effect reads',
        'The cleanup function returned from an effect undoes exactly what the last run of that effect set up',
        'An empty array [] means "synchronize once, using no reactive values" — it does not mean "run on mount"',
        'Omitting the array entirely means the effect re-synchronizes after every single render',
      ],
    },
    notes: {
      sections: [
        {
          heading: 'Reading the dependency array correctly',
          body:
            'The dependency array tells React which reactive values (props, state, or anything derived from them) the effect depends on. If any of those values changes between renders, React tears down the old effect via its cleanup function, then runs the effect again with the new values. If none of them change, React skips the effect entirely on that render.\n\nThe golden rule is: every reactive value read inside the effect body must appear in the dependency array. This is not a style preference — the ESLint rule react-hooks/exhaustive-deps exists precisely because leaving out a dependency silently freezes that value at whatever it was when the effect was first created, leading to a "stale closure" bug where the effect keeps using an outdated prop or state value.',
        },
        {
          heading: 'Common dependency-array bugs',
          body:
            'Bug 1 — Missing dependency: you read `userId` inside the effect but forget to list it, so when the user navigates to a different profile the effect keeps fetching the old userId forever.\n\nBug 2 — Object/array/function literals as dependencies: `useEffect(() => {...}, [{ id }])` or passing a freshly-created array/object recreates a new reference on every render, so the effect re-runs on every render even though the "meaningful" value never changed. Fix by depending on primitive fields (`id`, not `{ id }`) or memoizing the object with useMemo.\n\nBug 3 — Functions defined inside the component body as dependencies: if you call a helper function inside the effect and add it to the deps array, that function is a new reference every render unless wrapped in useCallback, causing the effect to re-run every render.\n\nBug 4 — Forgetting cleanup entirely: subscribing to an event or starting an interval without returning a cleanup function leaks the subscription every time the effect re-runs, stacking up duplicate listeners.',
        },
        {
          heading: 'Cleanup functions: undoing side effects',
          body:
            'A cleanup function is whatever you return from the effect callback. React calls it right before running the effect again (when deps change) and one final time when the component unmounts. It should undo exactly what the effect just did: remove the event listener you just added, clear the interval you just started, unsubscribe from the subscription you just created, or abort the request you just sent.\n\nA useful check: for every "start/add/subscribe/open" statement in your effect, ask "what is the matching stop/remove/unsubscribe/close statement in my cleanup?" If you cannot answer that question, the effect is probably leaking resources.',
        },
        {
          heading: 'Cancelling fetches with AbortController',
          body:
            'Data fetching inside useEffect has a classic race condition: if `userId` changes quickly (e.g. the user clicks through profiles fast), an older fetch for the previous userId can resolve after a newer one, overwriting fresh data with stale data. AbortController solves this by letting the cleanup function cancel the in-flight request whenever the effect re-runs or the component unmounts.\n\nWhen a request is aborted, fetch() rejects with an AbortError. You should catch this specifically and ignore it (it is not a real error — it is your own cleanup working as intended), while still surfacing genuine network/API errors to the user.',
        },
      ],
      comparisons: [
        {
          title: 'Fetching data in useEffect: with vs without cancellation',
          good: {
            lang: 'jsx',
            code: `function UserProfile({ userId }) {
  const [user, setUser] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadUser() {
      try {
        const res = await fetch('/api/users/' + userId, {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error('Request failed: ' + res.status);
        const data = await res.json();
        setUser(data);
        setError(null);
      } catch (err) {
        if (err.name === 'AbortError') return; // expected on cleanup
        setError(err.message);
      }
    }

    loadUser();

    return () => controller.abort();
  }, [userId]);

  if (error) return <p>Error: {error}</p>;
  return <p>{user ? user.name : 'Loading...'}</p>;
}`,
          },
          bad: {
            lang: 'jsx',
            code: `function UserProfile({ userId }) {
  const [user, setUser] = useState(null);

  useEffect(() => {
    fetch('/api/users/' + userId)
      .then((res) => res.json())
      .then((data) => setUser(data)); // no cancellation, no cleanup
    // if userId changes fast, an older response can overwrite
    // a newer one, and setUser may fire after unmount
  }, [userId]);

  return <p>{user ? user.name : 'Loading...'}</p>;
}`,
          },
          explanation:
            'The good version aborts the previous request whenever userId changes or the component unmounts, preventing stale responses from overwriting fresh state and avoiding "setState on unmounted component" warnings. The bad version has no way to cancel a slow, outdated request.',
        },
      ],
    },
    examples: [
      {
        title: 'Subscribing to window resize with proper cleanup',
        lang: 'jsx',
        code: `function WindowWidth() {
  const [width, setWidth] = useState(window.innerWidth);

  useEffect(() => {
    function handleResize() {
      setWidth(window.innerWidth);
    }

    window.addEventListener('resize', handleResize);

    // Cleanup: remove the exact listener we added
    return () => window.removeEventListener('resize', handleResize);
  }, []); // no reactive values read inside -> run once, clean up on unmount

  return <p>Window width: {width}px</p>;
}`,
        description:
          'A subscription-style effect: the empty dependency array means it synchronizes once on mount, and the cleanup guarantees the listener is removed exactly once on unmount.',
      },
      {
        title: 'Debounced search with AbortController cancelling stale requests',
        lang: 'jsx',
        code: `function SearchResults({ query }) {
  const [results, setResults] = useState([]);

  useEffect(() => {
    if (!query) {
      setResults([]);
      return;
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(async () => {
      try {
        const res = await fetch('/api/search?q=' + encodeURIComponent(query), {
          signal: controller.signal,
        });
        const data = await res.json();
        setResults(data.items);
      } catch (err) {
        if (err.name !== 'AbortError') console.error(err);
      }
    }, 300);

    return () => {
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, [query]);

  return (
    <ul>
      {results.map((item) => (
        <li key={item.id}>{item.title}</li>
      ))}
    </ul>
  );
}`,
        description:
          'Combines a debounce timer with AbortController: every keystroke cancels the previous timer AND aborts any request that already went out, so only the latest query ever updates state.',
      },
    ],
    comparisonTables: [],
    tips: {
      proTips: [
        'Let the react-hooks/exhaustive-deps ESLint rule guide your dependency arrays instead of guessing or silencing it',
        'If an effect needs a value but should not re-run when that value changes, move the value into a ref instead of fighting the linter',
        'Split effects with unrelated purposes into separate useEffect calls — each effect should synchronize exactly one thing',
        'Name your handler functions inside effects (not anonymous inline) so addEventListener/removeEventListener reference the same function',
        'For fetches, always check `err.name === "AbortError"` before treating a caught error as a real failure',
      ],
      pitfalls: [
        'Forgetting the cleanup function when subscribing, causing duplicate subscriptions to pile up on every re-render',
        'Passing a newly-created object or array literal as a dependency, causing the effect to re-run on every render',
        'Using an empty dependency array while still reading props/state inside the effect, freezing them as stale values',
        'Not aborting previous fetches, leading to race conditions where an older response overwrites newer state',
        'Updating state inside an effect without guarding against an unmounted component when a request resolves late',
      ],
    },
    quiz: [
      {
        question: 'What does an empty dependency array `[]` actually mean for useEffect?',
        options: [
          'Run the effect once on mount, because it depends on zero reactive values',
          'Run the effect on every render',
          'Never run the effect',
          'Run the effect only when the component unmounts',
        ],
        answerIndex: 0,
        explanation:
          'An empty array tells React the effect reads no reactive values, so there is nothing that could ever require a re-synchronization — it runs exactly once (and its cleanup runs once, on unmount).',
      },
      {
        question: 'Why can fetching data in useEffect without AbortController cause bugs?',
        options: [
          'fetch() throws a syntax error without an AbortController',
          'A slower, older request can resolve after a newer one and overwrite fresh state with stale data',
          'useEffect will not run at all without an AbortController',
          'Browsers block fetch() calls inside useEffect for security reasons',
        ],
        answerIndex: 1,
        explanation:
          'Without cancellation, requests race: if userId changes quickly, an earlier request for the previous userId might finish after the latest one, overwriting correct data with outdated data.',
      },
      {
        question: 'You pass `{ id: userId }` (a fresh object literal) as a dependency. What happens?',
        options: [
          'React deep-compares the object and only re-runs the effect when id actually changes',
          'The effect never runs again after the first render',
          'The effect re-runs on every render, because the object reference is new each time',
          'React throws an error because objects cannot be dependencies',
        ],
        answerIndex: 2,
        explanation:
          'React compares dependencies with Object.is (reference equality). A new object literal is a new reference every render, so the effect re-runs every time regardless of whether id changed.',
      },
      {
        question: 'What is the best mental model for useEffect?',
        options: [
          'A direct replacement for componentDidMount, componentDidUpdate, and componentWillUnmount',
          'A way to run code exactly once when a component first renders',
          'A mechanism to synchronize a component with an external system, re-running whenever its dependencies change',
          'A performance optimization that skips unnecessary renders',
        ],
        answerIndex: 2,
        explanation:
          'useEffect is about keeping something outside React (DOM, network, subscriptions) synchronized with the current props/state, not about mimicking class lifecycle methods.',
      },
    ],
  },
  {
    id: 'm3-ch2',
    slug: 'useref-dom-vs-persistent-values',
    title: 'useRef: DOM Access vs Persistent Mutable Values',
    estMinutes: 20,
    overview: {
      summary:
        'useRef serves two very different purposes that beginners often conflate: getting a direct handle to a DOM node, and holding a mutable value that survives across renders without ever triggering a re-render. This chapter separates the two use cases clearly, explains why mutating a ref is invisible to React, and briefly covers forwardRef for passing refs through custom components.',
      objectives: [
        'Use useRef to get a direct reference to a DOM element (e.g. focusing an input)',
        'Use useRef as a "mutable box" to persist values across renders without causing re-renders',
        'Explain precisely why updating ref.current does NOT trigger a re-render, unlike setState',
        'Recognize when a value belongs in state (needs to trigger UI updates) versus a ref (does not)',
        'Understand what forwardRef does and why it exists for passing refs through custom components',
      ],
    },
    diagram: {
      title: 'Two use cases, one hook',
      ascii: `useRef(initialValue) ──▶ { current: initialValue }   (same object every render)

Use case 1: DOM handle              Use case 2: persistent mutable value
┌───────────────┐                   ┌────────────────────────────┐
│ <input ref=.. }│                   │ renderCount.current++       │
│ commit phase   │                   │ (no re-render triggered)    │
│ React sets     │                   │ intervalId.current = ...    │
│ node.current   │                   │ prevValue.current = value   │
└───────┬────────┘                   └────────────┬────────────────┘
        ▼                                         ▼
  inputRef.current.focus()              read/write across renders,
                                         UI never re-paints because
                                         of this change alone`,
      caption:
        'The same {current} box either points at a real DOM node (set by React during commit) or simply stores a value you read and write yourself across renders.',
    },
    concepts: {
      analogy:
        'A ref is like a sticky note on your fridge, while state is like a whiteboard visible to the whole household. Writing on the whiteboard (setState) makes everyone notice and react — the room gets redecorated (re-render). Writing on your private sticky note (ref.current) only you know about; nobody re-decorates the room because of it. You use the sticky note for things only you need to remember between visits (a counter, a timer ID, the previous value) — not for anything that should visibly change what others see.',
      points: [
        'useRef returns the exact same object `{ current: ... }` on every render — only its `.current` property changes',
        'Mutating `ref.current` never schedules a re-render, no matter how many times you change it',
        'When attached to a JSX element via the `ref` attribute, React fills in `.current` with the real DOM node after it mounts',
        'Use refs for: DOM measurements/focus/scroll, timer/interval IDs, storing the previous value of a prop, avoiding stale closures in callbacks',
        'Do NOT use refs for anything the UI needs to reflect visually — that belongs in state',
        'forwardRef lets a custom component accept a ref from its parent and attach it to one of its own internal DOM nodes',
      ],
    },
    notes: {
      sections: [
        {
          heading: 'Use case 1: Direct DOM access',
          body:
            'The most common beginner use of useRef is grabbing a handle to a real DOM node so you can call imperative browser APIs that React does not model declaratively — focusing an input, measuring an element\'s size, scrolling into view, or playing/pausing a video. You attach the ref to a JSX element with the `ref` attribute; React populates `ref.current` with the actual DOM node once it is mounted, and clears it back to null on unmount.\n\nThis is an escape hatch. React encourages declarative UI (describe what you want, let React handle the DOM), but some browser APIs are inherently imperative, and refs are the sanctioned bridge to them.',
        },
        {
          heading: 'Use case 2: Persistent mutable values across renders',
          body:
            'The second, less obvious use of useRef has nothing to do with the DOM. Because the ref object itself is stable across renders (React returns the identical object every time), you can stash any mutable value in `ref.current` and it will still be there on the next render — without React re-rendering the component when you change it.\n\nCommon examples: storing an interval or timeout ID so you can clear it later, remembering the previous value of a prop for comparison, tracking whether a component is still mounted before setting state after an async operation, or caching an expensive value between renders without wanting the recompute to trigger a re-render.',
        },
        {
          heading: 'Why mutating a ref does not re-render — and why that matters',
          body:
            'React only schedules a re-render in response to a state update (setState/useState setter, useReducer dispatch, etc.). A ref is a plain mutable object; assigning to `.current` is exactly like assigning to a property on any other JavaScript object — React has no way to know it happened, and does not need to. This is the whole point: refs exist for values whose changes should NOT cause a re-render.\n\nThis also means reading `ref.current` during render is unreliable for anything the UI should reflect immediately: since changing it does not re-render, the JSX from the current render already reflects the OLD value. If you need the UI to update in response to a value, that value must live in state, not a ref.',
        },
        {
          heading: 'forwardRef: passing refs through custom components',
          body:
            'By default, you cannot put a `ref` attribute on a custom function component the way you can on `<input>` — function components do not accept `ref` as a regular prop. `forwardRef` wraps a component so it can receive a ref from its parent and forward it to one of its own internal DOM elements (or expose an imperative handle via `useImperativeHandle`).\n\nAs of React 19, function components can also receive `ref` as a plain prop directly without wrapping in forwardRef, which simplifies this pattern — but forwardRef remains common in the ecosystem and in code targeting earlier React versions, so it is worth recognizing.',
        },
      ],
      comparisons: [
        {
          title: 'Storing a "current tab" value: state vs ref',
          good: {
            lang: 'jsx',
            code: `function Tabs() {
  // The UI must visibly change when the tab changes -> state
  const [activeTab, setActiveTab] = useState('overview');

  return (
    <div>
      <button onClick={() => setActiveTab('overview')}>Overview</button>
      <button onClick={() => setActiveTab('details')}>Details</button>
      <p>Active: {activeTab}</p>
    </div>
  );
}`,
          },
          bad: {
            lang: 'jsx',
            code: `function Tabs() {
  // WRONG: mutating a ref never re-renders, so the <p> below
  // will keep showing the tab from the very first render
  const activeTabRef = useRef('overview');

  return (
    <div>
      <button onClick={() => (activeTabRef.current = 'overview')}>
        Overview
      </button>
      <button onClick={() => (activeTabRef.current = 'details')}>
        Details
      </button>
      <p>Active: {activeTabRef.current}</p>
    </div>
  );
}`,
          },
          explanation:
            'Anything the JSX needs to reflect must be state, because only state updates schedule a re-render. Using a ref here silently "works" in that no error is thrown, but the paragraph never visually updates.',
        },
      ],
    },
    examples: [
      {
        title: 'Focusing an input on mount (DOM ref)',
        lang: 'jsx',
        code: `function SearchBox() {
  const inputRef = useRef(null);

  useEffect(() => {
    inputRef.current.focus();
  }, []);

  return <input ref={inputRef} placeholder="Search..." />;
}`,
        description:
          'A classic imperative DOM operation (focus) that has no declarative JSX equivalent — the ref gives direct access to the underlying <input> node.',
      },
      {
        title: 'Tracking render count and previous prop value (persistent ref)',
        lang: 'jsx',
        code: `function PriceTag({ price }) {
  const renderCount = useRef(0);
  const prevPrice = useRef(price);

  renderCount.current += 1; // mutate freely, no re-render triggered

  useEffect(() => {
    if (prevPrice.current !== price) {
      console.log('Price changed from', prevPrice.current, 'to', price);
    }
    prevPrice.current = price;
  }, [price]);

  return (
    <p>
      \${price} (rendered {renderCount.current} times)
    </p>
  );
}`,
        description:
          'Two refs used purely as mutable storage across renders: one counts renders for debugging, the other remembers the previous price so the effect can detect changes without causing extra re-renders itself.',
      },
    ],
    comparisonTables: [
      {
        title: 'useState vs useRef',
        headers: ['Aspect', 'useState', 'useRef'],
        rows: [
          ['Triggers re-render on update?', 'Yes, always schedules one', 'No, never — mutation is silent to React'],
          ['Value available during render?', 'Always up to date for that render', 'Up to date, but UI will not reflect a change made after render without a re-render trigger'],
          ['Typical use case', 'Anything the UI must visually reflect (form input, toggle, list data)', 'DOM node handles, timer IDs, previous values, flags not shown in UI'],
          ['Persists across renders?', 'Yes, but each update is a new value + re-render', 'Yes, same object identity, mutated in place'],
          ['Can read/write outside render (e.g. in a callback)?', 'Read latest via closure/functional updates; write via setter', 'Freely read and write .current anytime, synchronously'],
        ],
      },
    ],
    tips: {
      proTips: [
        'Initialize a ref with a function only inside useRef itself if the computation is cheap — useRef does not support the lazy-initializer pattern useState does, so guard expensive setup with `if (ref.current === null)` inside the render body',
        'Use a ref to track "is this component still mounted" before calling setState after an awaited async call to avoid warnings',
        'Refs are perfect for storing setInterval/setTimeout IDs so cleanup functions can clear them reliably',
        'If you find yourself reading a ref value inside JSX to display it, that is a strong signal it should be state instead',
        'In React 19+, you often no longer need forwardRef for simple cases since function components can accept `ref` as a normal prop',
      ],
      pitfalls: [
        'Expecting the UI to update after mutating ref.current — it will not, because no re-render is scheduled',
        'Reading a DOM ref during the render phase before the component has mounted — `ref.current` is still null on the first render',
        'Using a ref to store derived UI state "to avoid re-renders" as a premature optimization, which just introduces bugs where the screen is stale',
        'Forgetting that refs persist between renders of the SAME component instance — they reset to the initial value if the component unmounts and remounts',
        'Mutating a ref during render (rather than in an effect or event handler) — this is technically impure and can cause subtle issues, especially with concurrent rendering',
      ],
    },
    quiz: [
      {
        question: 'What happens when you update `ref.current` inside an event handler?',
        options: [
          'React schedules a re-render immediately, just like setState',
          'Nothing happens — refs are read-only',
          'The value changes, but no re-render is scheduled because of it',
          'It throws a runtime error because refs cannot be mutated outside render',
        ],
        answerIndex: 2,
        explanation:
          'Mutating ref.current is a plain object mutation. It persists across renders, but React has no way to detect it and will not schedule a re-render because of it.',
      },
      {
        question: 'You need a "current step" value that should update the visible progress bar on screen. What should you use?',
        options: [
          'useRef, because it persists across renders',
          'useState, because the UI must visually reflect the change',
          'A plain module-level variable',
          'Either works exactly the same way',
        ],
        answerIndex: 1,
        explanation:
          'Anything the JSX needs to reflect requires a re-render to actually repaint, and only state updates trigger that — a ref update would leave the progress bar visually stuck.',
      },
      {
        question: 'What does React do with a DOM ref attached via `ref={myRef}` on an `<input>`?',
        options: [
          'It calls myRef as a function on every render',
          'It sets myRef.current to the real DOM node after commit, and back to null on unmount',
          'It creates a virtual copy of the input and stores that instead',
          'It ignores it unless the component also uses useState',
        ],
        answerIndex: 1,
        explanation:
          'After React commits the DOM for that element, it populates the ref\'s .current with the actual DOM node, giving you an imperative handle to it.',
      },
      {
        question: 'What problem does forwardRef solve?',
        options: [
          'It lets you use refs inside class components',
          'It memoizes a component to prevent unnecessary re-renders',
          'It allows a custom function component to receive and forward a ref to one of its internal DOM nodes',
          'It converts a ref into state automatically',
        ],
        answerIndex: 2,
        explanation:
          'Function components do not accept `ref` as a normal prop by default; forwardRef opts a component into receiving a ref from its parent so it can attach it internally.',
      },
    ],
  },
  {
    id: 'm3-ch3',
    slug: 'usememo-usecallback-performance',
    title: 'useMemo & useCallback: Performance Optimization Done Right',
    estMinutes: 30,
    overview: {
      summary:
        'useMemo and useCallback exist to preserve referential equality of expensive computations and function references across renders, which matters mainly when that stability prevents expensive recomputation or unnecessary re-renders of memoized children. This chapter covers when memoization genuinely helps, how referential equality drives it, and — just as important — when adding it is pure overhead that makes code harder to read for no measurable benefit.',
      objectives: [
        'Explain the difference between useMemo (memoizes a computed VALUE) and useCallback (memoizes a FUNCTION reference)',
        'Understand referential equality and why it is the reason memoization can prevent re-renders (via React.memo)',
        'Identify genuinely expensive computations worth wrapping in useMemo',
        'Recognize when useCallback is necessary (stable identity passed to a memoized child or a dependency array) versus decorative',
        'Articulate the real costs of over-memoizing: memory overhead, comparison cost, and reduced code clarity',
      ],
    },
    diagram: {
      title: 'Where memoization actually pays off',
      ascii: `Parent re-renders
        │
        ▼
 creates new function/object references every time
        │
        ├── passed to a PLAIN child ───────▶ child re-renders anyway
        │                                    (memoization here is WASTED)
        │
        └── passed to a React.memo(Child) ──▶ memo compares props
                                               by reference
                                               │
                              same reference ──┴── new reference
                              (useCallback/useMemo)   (plain literal)
                                     │                     │
                                     ▼                     ▼
                              child SKIPS re-render   child RE-RENDERS
                              (this is the payoff)    (memoization needed)`,
      caption:
        'useMemo/useCallback only pay off when the stabilized reference actually prevents work downstream — typically skipping a React.memo child or an effect re-run.',
    },
    concepts: {
      analogy:
        'Think of useMemo/useCallback like keeping a receipt from a calculation instead of redoing the math. If the calculation is "2 + 2", writing it on a fresh receipt every time costs nothing — filing and re-checking the old receipt is more work than just recalculating. But if the calculation is "recompute the optimal delivery route across 10,000 addresses", keeping the receipt (and only redoing the math when the addresses actually change) is a huge win. The skill is knowing which kind of calculation you are dealing with before reaching for the filing cabinet.',
      points: [
        'useMemo(fn, deps) recomputes and returns fn() only when a dependency changes; otherwise it returns the previous value',
        'useCallback(fn, deps) is shorthand for useMemo(() => fn, deps) — it memoizes the function reference itself, not a return value',
        'Referential equality (===) is what React.memo and dependency arrays check — memoization is valuable specifically because it keeps references stable',
        'Memoization has a cost too: React must store the previous value/deps and compare them every render',
        'If nothing downstream cares about referential equality, memoizing does not prevent anything — it is pure overhead',
        'Cheap computations (string concatenation, simple filters on small arrays) are almost always faster to just redo than to memoize',
      ],
    },
    notes: {
      sections: [
        {
          heading: 'useMemo: memoizing values',
          body:
            'useMemo takes a function and a dependency array, and returns the cached result of that function until one of the dependencies changes. It is valuable for two things: avoiding genuinely expensive recomputation (sorting/filtering large lists, complex derived calculations, building lookup structures), and preserving referential equality of an object/array so that a child component wrapped in React.memo, or an effect that depends on it, does not re-run unnecessarily.\n\nThe first reason (expensive computation) is about CPU cost. The second reason (referential stability) is about preventing OTHER things from re-running because of === comparisons. Both are legitimate, but they solve different problems, and it is worth being clear in your own head about which one you are reaching for.',
        },
        {
          heading: 'useCallback: memoizing function identity',
          body:
            'Every render of a component creates brand-new function objects for any functions defined in its body — even if the function\'s logic is identical to last render\'s. Usually this is harmless. It becomes a problem when that function is: (a) passed as a prop to a child wrapped in React.memo, where a new reference defeats the memo comparison every time, or (b) listed in another hook\'s dependency array, where a new reference causes that effect/memo to re-run every render.\n\nuseCallback(fn, deps) returns the SAME function reference across renders as long as the dependencies have not changed, solving exactly this problem.',
        },
        {
          heading: 'When memoization genuinely helps',
          body:
            'Reach for useMemo when: the computation provably shows up as a bottleneck (measured, not guessed) — e.g. sorting/filtering thousands of rows, running a regex over large text, or building a Map/Set index; or you need a stable object/array reference to hand to a memoized child or an effect dependency.\n\nReach for useCallback when: the function is passed to a React.memo-wrapped child that would otherwise re-render every time its parent renders; or the function appears in another hook\'s dependency array and you want that hook not to re-run just because the parent re-rendered.',
        },
        {
          heading: 'The cost of over-memoizing',
          body:
            'Every useMemo/useCallback call has a real cost: React must retain the previous dependency array and cached value/function in memory for the lifetime of the component, and on every render it must run a comparison across each dependency to decide whether to recompute. For a cheap computation, this bookkeeping can cost more than just doing the work again — you have added complexity and a subtle bug surface (wrong or missing dependencies) for zero or negative performance benefit.\n\nOveruse also makes code harder to read: every extra useMemo/useCallback is a hoop a future reader has to jump through to understand what is actually happening, for a benefit that, in the majority of components, does not exist. The React team\'s own general guidance is: measure first, memoize second, and expect most components to need neither.',
        },
      ],
      comparisons: [
        {
          title: 'Memoizing an expensive derived list vs a trivial one',
          good: {
            lang: 'jsx',
            code: `function ProductList({ products, searchTerm }) {
  // Filtering + sorting 10,000+ items on every keystroke is real work
  const visibleProducts = useMemo(() => {
    return products
      .filter((p) => p.name.toLowerCase().includes(searchTerm.toLowerCase()))
      .sort((a, b) => a.price - b.price);
  }, [products, searchTerm]);

  return (
    <ul>
      {visibleProducts.map((p) => (
        <li key={p.id}>{p.name}</li>
      ))}
    </ul>
  );
}`,
          },
          bad: {
            lang: 'jsx',
            code: `function Greeting({ firstName, lastName }) {
  // Concatenating two strings is essentially free.
  // useMemo here adds bookkeeping cost for no benefit.
  const fullName = useMemo(
    () => firstName + ' ' + lastName,
    [firstName, lastName]
  );

  return <p>Hello, {fullName}!</p>;
}`,
          },
          explanation:
            'The product list justifies useMemo because filtering/sorting a large array is measurably expensive and re-runs on every render otherwise. Concatenating two strings is cheaper than the memoization machinery itself — it should just be a plain const.',
        },
        {
          title: 'useCallback that actually prevents a re-render vs one that does nothing',
          good: {
            lang: 'jsx',
            code: `const ExpensiveRow = React.memo(function ExpensiveRow({ onSelect, item }) {
  // imagine heavy rendering logic here
  return <li onClick={() => onSelect(item.id)}>{item.name}</li>;
});

function ItemList({ items }) {
  const [selectedId, setSelectedId] = useState(null);

  // Stable reference: ExpensiveRow will NOT re-render just because
  // ItemList re-rendered for an unrelated reason.
  const handleSelect = useCallback((id) => setSelectedId(id), []);

  return (
    <ul>
      {items.map((item) => (
        <ExpensiveRow key={item.id} item={item} onSelect={handleSelect} />
      ))}
    </ul>
  );
}`,
          },
          bad: {
            lang: 'jsx',
            code: `function PlainRow({ onSelect, item }) {
  // NOT wrapped in React.memo -> re-renders with its parent regardless
  return <li onClick={() => onSelect(item.id)}>{item.name}</li>;
}

function ItemList({ items }) {
  const [selectedId, setSelectedId] = useState(null);

  // Wasted: PlainRow isn't memoized, so a stable callback
  // reference prevents nothing here.
  const handleSelect = useCallback((id) => setSelectedId(id), []);

  return (
    <ul>
      {items.map((item) => (
        <PlainRow key={item.id} item={item} onSelect={handleSelect} />
      ))}
    </ul>
  );
}`,
          },
          explanation:
            'useCallback only pays off when something downstream checks referential equality — here, React.memo. Without React.memo on the child, the stable callback reference prevents nothing, since the child re-renders alongside its parent regardless.',
        },
      ],
    },
    examples: [
      {
        title: 'Memoizing an expensive computation with useMemo',
        lang: 'jsx',
        code: `function Dashboard({ transactions }) {
  const totalsByCategory = useMemo(() => {
    // O(n) pass building a lookup — worth memoizing for large datasets
    const totals = {};
    for (const t of transactions) {
      totals[t.category] = (totals[t.category] || 0) + t.amount;
    }
    return totals;
  }, [transactions]);

  return (
    <ul>
      {Object.entries(totalsByCategory).map(([category, total]) => (
        <li key={category}>
          {category}: \${total.toFixed(2)}
        </li>
      ))}
    </ul>
  );
}`,
        description:
          'Builds a category-totals lookup only when the transactions array reference changes, avoiding an O(n) recomputation on every unrelated re-render.',
      },
      {
        title: 'useCallback stabilizing a handler passed to a memoized child',
        lang: 'jsx',
        code: `const SearchInput = React.memo(function SearchInput({ onChange }) {
  console.log('SearchInput rendered');
  return <input onChange={(e) => onChange(e.target.value)} />;
});

function SearchPage() {
  const [query, setQuery] = useState('');
  const [theme, setTheme] = useState('light');

  // Stable across theme toggles, so SearchInput skips re-rendering
  const handleQueryChange = useCallback((value) => setQuery(value), []);

  return (
    <div className={theme}>
      <button onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}>
        Toggle theme
      </button>
      <SearchInput onChange={handleQueryChange} />
      <p>Current query: {query}</p>
    </div>
  );
}`,
        description:
          'Toggling the theme re-renders SearchPage, but because handleQueryChange keeps the same reference, the memoized SearchInput does not re-render just for a theme change.',
      },
    ],
    comparisonTables: [
      {
        title: 'useMemo vs useCallback',
        headers: ['Aspect', 'useMemo', 'useCallback'],
        rows: [
          ['What it memoizes', 'The RETURN VALUE of a function', 'The FUNCTION REFERENCE itself'],
          ['Typical signature', 'useMemo(() => computeValue(a, b), [a, b])', 'useCallback((x) => doThing(x, a), [a])'],
          ['Equivalent to', 'Caching a computed result', 'useMemo(() => fn, deps)'],
          ['Best use case', 'Expensive derived data, or an object/array reference passed to memoized children', 'Event handlers/functions passed to React.memo children or used as effect dependencies'],
        ],
      },
    ],
    tips: {
      proTips: [
        'Profile with React DevTools Profiler before adding memoization — optimize measured bottlenecks, not guessed ones',
        'useMemo/useCallback only prevent re-renders when paired with React.memo on the receiving child, or when feeding another hook\'s dependency array',
        'Prefer moving state down or lifting content up (composition patterns) before reaching for memoization — structural fixes often remove the need for it entirely',
        'Keep dependency arrays exhaustive and correct even in memoized code — a stale dependency inside useMemo/useCallback is just as buggy as in useEffect',
        'If you are using React 19+ with the React Compiler enabled, many manual useMemo/useCallback calls become unnecessary since the compiler auto-memoizes',
      ],
      pitfalls: [
        'Wrapping every function and every derived value in useCallback/useMemo "just in case" — this adds cost and clutter with no measured benefit',
        'Memoizing a value but passing it to a child that is not wrapped in React.memo, so the stable reference prevents nothing',
        'Forgetting a dependency inside useMemo/useCallback, causing it to return stale, outdated results',
        'Assuming memoization guarantees the function/value will never be recreated — React may still discard memoized values under memory pressure in some cases',
        'Memoizing cheap primitive computations (string/number math) where the comparison overhead exceeds the cost of just recomputing',
      ],
    },
    quiz: [
      {
        question: 'What is the key difference between useMemo and useCallback?',
        options: [
          'useMemo is for objects, useCallback is for arrays',
          'useMemo memoizes a computed value; useCallback memoizes a function reference',
          'useCallback is deprecated in favor of useMemo',
          'There is no difference — they are aliases of each other',
        ],
        answerIndex: 1,
        explanation:
          'useCallback(fn, deps) is functionally equivalent to useMemo(() => fn, deps) — the value being memoized is the function itself, whereas useMemo typically memoizes the return value of a computation.',
      },
      {
        question: 'You wrap a cheap string concatenation in useMemo. What is the likely real-world effect?',
        options: [
          'It makes the component render meaningfully faster',
          'It has no measurable benefit and may even add slight overhead versus just recomputing',
          'It prevents the component from ever re-rendering',
          'It causes a runtime error because useMemo requires an expensive computation',
        ],
        answerIndex: 1,
        explanation:
          'The bookkeeping cost of storing dependencies and comparing them can exceed the cost of trivial computations like string concatenation, making the memoization pure overhead.',
      },
      {
        question: 'A useCallback-wrapped handler is passed to a child that is NOT wrapped in React.memo. What happens?',
        options: [
          'The child never re-renders again',
          'The child still re-renders whenever its parent re-renders, so the stable reference prevents nothing',
          'React throws a warning that useCallback is misused',
          'The handler stops working correctly',
        ],
        answerIndex: 1,
        explanation:
          'Without React.memo, the child has no referential-equality check to benefit from — it re-renders alongside its parent regardless of whether the callback reference is stable.',
      },
      {
        question: 'What should generally come BEFORE reaching for useMemo/useCallback?',
        options: [
          'Wrapping the entire app in React.memo',
          'Measuring actual performance with a profiler to confirm a real bottleneck exists',
          'Rewriting the component in a class',
          'Removing all state from the component',
        ],
        answerIndex: 1,
        explanation:
          'Memoization has real costs (memory, comparison overhead, reduced clarity), so it should be applied to measured bottlenecks rather than added speculatively everywhere.',
      },
    ],
  },
  {
    id: 'm3-ch4',
    slug: 'custom-hooks-building-reusable-logic',
    title: 'Custom Hooks: Building Reusable Logic',
    estMinutes: 35,
    overview: {
      summary:
        'Custom hooks are the primary mechanism for extracting and reusing stateful logic across components without resorting to render props or higher-order components. This chapter covers the rules of hooks that make custom hooks safe to compose, and walks through building three genuinely useful custom hooks from scratch: useFetch, useDebounce, and useLocalStorage.',
      objectives: [
        'State and explain the two rules of hooks and why breaking them causes bugs',
        'Recognize when logic in a component should be extracted into a custom hook',
        'Understand that a custom hook is just a function that calls other hooks and follows the "use" naming convention',
        'Build a complete useFetch hook that manages loading/error/data state and cancels stale requests',
        'Build a useDebounce hook and a useLocalStorage hook, understanding the internal use of useEffect/useState/useRef in each',
      ],
    },
    diagram: {
      title: 'Extracting logic into a custom hook',
      ascii: `Before: logic duplicated in every component
┌───────────────┐   ┌───────────────┐   ┌───────────────┐
│ ComponentA     │   │ ComponentB     │   │ ComponentC     │
│ useState x3    │   │ useState x3    │   │ useState x3    │
│ useEffect      │   │ useEffect      │   │ useEffect      │
│ (fetch logic)  │   │ (fetch logic)  │   │ (fetch logic)  │
└───────────────┘   └───────────────┘   └───────────────┘

After: logic lives once, in a custom hook
┌────────────────────────────────────────┐
│           function useFetch(url)        │
│   useState + useState + useEffect        │
│   returns { data, loading, error }       │
└───────┬───────────────┬────────────────┬┘
        ▼               ▼                ▼
  ComponentA       ComponentB        ComponentC
  const {data} =   const {data} =    const {data} =
   useFetch(urlA)   useFetch(urlB)    useFetch(urlC)`,
      caption:
        'A custom hook moves duplicated stateful logic into one reusable function; each component still gets its own independent state, just without rewriting the plumbing.',
    },
    concepts: {
      analogy:
        'A custom hook is like a recipe card, not a shared pot of soup. Every component that "uses" the recipe (calls the hook) gets its own fresh pot of ingredients (its own useState/useEffect instances) — nothing is shared between callers. What IS shared is the recipe itself: the steps, the logic, the sequence of hook calls. Writing the recipe once means every cook (component) follows the same correct steps instead of each reinventing (and potentially messing up) the process independently.',
      points: [
        'A custom hook is just a regular JavaScript function whose name starts with "use" and which calls other hooks inside it',
        'Each component that calls a custom hook gets its own independent state — nothing is shared between callers automatically',
        'Rule 1: only call hooks at the top level — never inside loops, conditions, or nested functions',
        'Rule 2: only call hooks from React function components or from other custom hooks — never from plain JS functions',
        'These rules exist because React tracks hooks by call ORDER between renders; breaking them desyncs that internal bookkeeping',
        'Extract a custom hook when you notice the same combination of useState/useEffect/useRef repeated across components',
      ],
    },
    notes: {
      sections: [
        {
          heading: 'The Rules of Hooks, and why they exist',
          body:
            'React does not know your variable names — internally it tracks each component\'s hooks as a linked list, matched purely by the ORDER they are called in across renders. On the first render, useState calls #1, #2, #3 create three slots; on every subsequent render, React expects call #1 to still be the same useState, call #2 the same useEffect, and so on, so it can restore the right value to the right slot.\n\nThis is why hooks cannot be called conditionally or inside loops: if a hook call is skipped on one render but present on another (e.g. `if (condition) { useState(...) }`), the call order shifts, and React attaches the wrong stored state to the wrong hook call, corrupting state silently or throwing an error. It is also why hooks cannot be called from regular functions or event handlers directly — only from component bodies or other custom hooks, which React is actively rendering and tracking.',
        },
        {
          heading: 'What actually makes something a "custom hook"',
          body:
            'There is no special React API for declaring a custom hook — it is purely a naming convention (starting with "use") combined with the fact that it calls other hooks internally. This convention matters because it is how the linter (and other developers) know to apply the Rules of Hooks to your function. `useSomething()` that does not call any built-in hooks internally is just a regular helper function, not a hook, and does not need to follow hook rules — though naming it with "use" anyway would be misleading.\n\nCustom hooks compose naturally: a custom hook can call other custom hooks, building higher-level behavior out of smaller reusable pieces, exactly like regular function composition.',
        },
        {
          heading: 'Building useDebounce',
          body:
            'Debouncing delays reacting to a rapidly-changing value (like keystrokes) until it has stopped changing for a set period. The hook takes a value and a delay, and returns a new "debounced" value that only updates after the input value has been stable for that delay. Internally, it uses useState to hold the debounced value and useEffect with a setTimeout, cancelling the previous timeout in the cleanup function every time the source value changes before the delay elapses.',
        },
        {
          heading: 'Building useLocalStorage',
          body:
            'This hook synchronizes a piece of state with the browser\'s localStorage so it survives page reloads. It initializes state by reading from localStorage (falling back to a default if nothing is stored or parsing fails), and uses an effect to write back to localStorage whenever the value changes. A common refinement is to accept the key as a dependency and guard JSON.parse/stringify calls with try/catch, since localStorage content is just a string that could be corrupted or missing.',
        },
      ],
      comparisons: [
        {
          title: 'Extracting duplicated logic into a custom hook',
          good: {
            lang: 'jsx',
            code: `function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    function handleOnline() { setIsOnline(true); }
    function handleOffline() { setIsOnline(false); }
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return isOnline;
}

// Reused anywhere, with zero duplicated logic:
function StatusBadge() {
  const isOnline = useOnlineStatus();
  return <span>{isOnline ? 'Online' : 'Offline'}</span>;
}

function SaveButton() {
  const isOnline = useOnlineStatus();
  return <button disabled={!isOnline}>Save</button>;
}`,
          },
          bad: {
            lang: 'jsx',
            code: `// Same subscription logic copy-pasted into every component
// that needs it -- any bug fix must be applied N times.
function StatusBadge() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  useEffect(() => {
    const on = () => setIsOnline(true);
    const off = () => setIsOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
    };
  }, []);
  return <span>{isOnline ? 'Online' : 'Offline'}</span>;
}

function SaveButton() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  useEffect(() => {
    const on = () => setIsOnline(true);
    const off = () => setIsOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
    };
  }, []);
  return <button disabled={!isOnline}>Save</button>;
}`,
          },
          explanation:
            'Extracting the subscription logic into useOnlineStatus removes duplication entirely: every consumer gets identical, correct behavior, and a bug fix or improvement only needs to happen in one place.',
        },
      ],
    },
    examples: [
      {
        title: 'useFetch: a reusable data-fetching hook with cancellation',
        lang: 'jsx',
        code: `function useFetch(url) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);

    fetch(url, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error('Request failed: ' + res.status);
        return res.json();
      })
      .then((json) => {
        setData(json);
        setLoading(false);
      })
      .catch((err) => {
        if (err.name === 'AbortError') return;
        setError(err.message);
        setLoading(false);
      });

    return () => controller.abort();
  }, [url]);

  return { data, error, loading };
}

// Usage:
function ProductPage({ productId }) {
  const { data, error, loading } = useFetch('/api/products/' + productId);

  if (loading) return <p>Loading...</p>;
  if (error) return <p>Error: {error}</p>;
  return <h1>{data.name}</h1>;
}`,
        description:
          'A complete, reusable fetch hook: it owns loading/error/data state, refetches whenever the url changes, and cancels the in-flight request on cleanup to avoid race conditions.',
      },
      {
        title: 'useDebounce and useLocalStorage',
        lang: 'jsx',
        code: `function useDebounce(value, delay) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => clearTimeout(timeoutId);
  }, [value, delay]);

  return debouncedValue;
}

function useLocalStorage(key, defaultValue) {
  const [value, setValue] = useState(() => {
    try {
      const stored = localStorage.getItem(key);
      return stored !== null ? JSON.parse(stored) : defaultValue;
    } catch {
      return defaultValue;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // storage full or unavailable -- fail silently for this example
    }
  }, [key, value]);

  return [value, setValue];
}

// Usage: debounced search backed by a persisted last-used query
function SearchBox() {
  const [query, setQuery] = useLocalStorage('lastSearchQuery', '');
  const debouncedQuery = useDebounce(query, 400);

  useEffect(() => {
    if (debouncedQuery) {
      console.log('Fetching results for:', debouncedQuery);
    }
  }, [debouncedQuery]);

  return (
    <input
      value={query}
      onChange={(e) => setQuery(e.target.value)}
      placeholder="Search..."
    />
  );
}`,
        description:
          'Two small, composable hooks: useDebounce delays reacting to fast-changing values, and useLocalStorage persists state across reloads. Combined, a search box remembers its last query and only fires searches after typing pauses.',
      },
    ],
    comparisonTables: [],
    tips: {
      proTips: [
        'Name custom hooks starting with "use" even if they seem trivial — this activates the exhaustive-deps and Rules of Hooks lint checks for them',
        'Return an object with named keys ({ data, loading, error }) instead of a positional array when a hook returns 3+ values, for readability at call sites',
        'A custom hook can accept configuration (like a delay or a default value) as plain parameters, exactly like any function',
        'Compose custom hooks out of other custom hooks — useFetch could internally use useDebounce for a search-as-you-type feature',
        'Extract a custom hook the moment you copy-paste a useState+useEffect combo into a second component, not after the third or fourth copy',
      ],
      pitfalls: [
        'Calling a hook inside a condition, loop, or nested callback, which desyncs React\'s hook call-order tracking',
        'Calling a hook from a plain utility function or outside a component/custom hook entirely',
        'Forgetting that state inside a custom hook is NOT shared between different components calling it — each call gets independent state',
        'Not cancelling async work (fetches, timeouts) inside a custom hook\'s cleanup, leaking the same race conditions the hook was meant to prevent',
        'Wrapping localStorage access without try/catch — JSON.parse on corrupted or missing data throws and can crash the component',
      ],
    },
    quiz: [
      {
        question: 'What actually makes a function a "custom hook" in React?',
        options: [
          'It is registered in a special React hooks registry',
          'It is any function that returns JSX',
          'It is a regular function, named starting with "use", that calls other hooks internally',
          'It must be defined in a file ending in .hook.js',
        ],
        answerIndex: 2,
        explanation:
          'There is no special API — "custom hook" is a naming convention plus the fact that the function calls built-in or other custom hooks, which is what makes the Rules of Hooks apply to it.',
      },
      {
        question: 'Two different components both call the same custom hook, e.g. useOnlineStatus(). What is true about their state?',
        options: [
          'They share one global online/offline state between them',
          'Each call gets its own completely independent state — nothing is shared automatically',
          'Only the first component to render gets real state; the second gets undefined',
          'Custom hooks cannot be called from more than one component',
        ],
        answerIndex: 1,
        explanation:
          'A custom hook is just a function whose internal useState/useEffect calls belong to whichever component instance is calling it — each caller gets its own isolated state.',
      },
      {
        question: 'Why is calling a hook inside an `if` statement forbidden?',
        options: [
          'It causes a syntax error at build time',
          'React tracks hooks by call order across renders, so skipping a hook on some renders desyncs that order and corrupts state',
          'Conditional hooks are slower to execute',
          'It is only a style preference, not an actual requirement',
        ],
        answerIndex: 1,
        explanation:
          'React matches hook calls to their stored state purely by the order they run in on each render. A hook that sometimes runs and sometimes does not shifts that order and breaks the association.',
      },
      {
        question: 'In the useFetch example, why does the effect return `() => controller.abort()`?',
        options: [
          'To make the fetch run faster',
          'To cancel the in-flight request when the url changes again or the component unmounts, preventing race conditions',
          'It is required syntax with no functional purpose',
          'To reset the loading state back to true',
        ],
        answerIndex: 1,
        explanation:
          'The cleanup aborts the current request whenever a new one is about to start (url changed) or the component unmounts, so a slow, outdated response can never overwrite fresher state.',
      },
    ],
  },
  {
    id: 'm3-ch5',
    slug: 'react-19-modern-hooks-overview',
    title: 'React 19 Modern Hooks: useActionState, useOptimistic & the Compiler Shift',
    estMinutes: 25,
    overview: {
      summary:
        'React 19 introduces hooks purpose-built for form actions and instant-feeling UI updates, plus a React Compiler that automatically memoizes components and values. This chapter surveys useActionState for managing async form-submission state, useOptimistic for showing an immediate optimistic UI before a server confirms a change, and how the React Compiler is reshaping when manual useMemo/useCallback are actually needed.',
      objectives: [
        'Explain what problem useActionState solves compared to manually tracking pending/error/data state around a form submission',
        'Use useOptimistic to show an instantly-updated UI while an async action is still in flight, and understand how it reverts on failure',
        'Describe what the React Compiler does at build time and why it reduces the need for manual useMemo/useCallback',
        'Identify which manual memoization patterns from earlier chapters remain relevant even with the Compiler enabled',
        'Recognize that these are additive tools — useState/useEffect/useRef/useMemo remain fully valid and often still the right choice',
      ],
    },
    diagram: {
      title: 'Form submission before and after useActionState',
      ascii: `Before (manual):                     After (useActionState):
┌─────────────────────┐               ┌─────────────────────────┐
│ useState(pending)     │               │ const [state, submit,    │
│ useState(error)       │               │   isPending] =            │
│ useState(result)      │               │   useActionState(         │
│ handleSubmit:          │               │     actionFn, initial)    │
│   set pending true      │               └─────────┬─────────────┘
│   try { await action() }│                         │
│   catch { set error }   │               <form action={submit}>
│   set pending false     │               isPending, state managed
└─────────────────────┘               automatically by React

useOptimistic: show the NEW value immediately, then reconcile
  UI shows optimistic state ──▶ server responds ──▶ confirmed
  (instant feedback)             success: keep it / failure: revert`,
      caption:
        'useActionState collapses manual pending/error/result bookkeeping around an async action into one hook; useOptimistic shows a guessed future state immediately while the real request resolves.',
    },
    concepts: {
      analogy:
        'useActionState is like a restaurant order-tracking screen instead of you manually shouting updates to the kitchen and writing them on a whiteboard yourself. useOptimistic is like a barista handing you an empty cup with your name on it the instant you order — you can start walking toward the pickup counter immediately, trusting the drink is coming, rather than standing frozen until it is actually poured. The React Compiler, meanwhile, is like a sous-chef who has memorized which ingredients definitely have not changed since last time and quietly skips re-chopping them, without you having to write "chop only if changed" notes on every recipe card yourself.',
      points: [
        'useActionState(action, initialState) returns [state, formAction, isPending], wiring pending/result tracking directly into a <form>',
        'useOptimistic(currentState, updateFn) lets you render a guessed next state instantly, then reconciles with the real result once it resolves',
        'If the underlying action throws/fails, the optimistic value is discarded and the UI reverts to the last confirmed state',
        'The React Compiler analyzes your component code at build time and automatically inserts memoization equivalent to useMemo/useCallback/React.memo',
        'The Compiler does not replace useState/useEffect/useRef — it specifically targets the "should this recompute/re-render" question',
        'Manual memoization is still valid without the Compiler, and can still matter for cases the Compiler cannot fully reason about (e.g. deliberately unstable values)',
      ],
    },
    notes: {
      sections: [
        {
          heading: 'useActionState: form submissions without the boilerplate',
          body:
            'Handling a form submission has traditionally meant manually wiring together a "pending" boolean, an "error" state, a "result" state, and an async handler that sets all three at the right moments, usually duplicated across every form in an app. useActionState(action, initialState) collapses this into one hook: it takes an action function (which can be async and can be a Server Action), and returns the current state, a wrapped action to pass to a form, and an isPending boolean React manages automatically.\n\nWhen the wrapped action is used as a `<form action={...}>`, React handles calling it on submission, tracking pending status while it runs, and updating state with whatever the action returns — without you writing that plumbing by hand for every form.',
        },
        {
          heading: 'useOptimistic: instant feedback before the server confirms',
          body:
            'Many interactions feel sluggish not because the server is slow, but because the UI waits for a round trip before showing ANY change — liking a post, adding an item to a list, marking a to-do as done. useOptimistic(currentState, updateFn) lets you compute and render a "best guess" next state immediately when the user acts, while the real async operation runs in the background.\n\nIf the action succeeds, the real state eventually catches up to (or replaces) the optimistic guess seamlessly. If it fails, React discards the optimistic value and the UI reverts to the last confirmed state — so you still need to handle the error case (e.g. show a toast), but the user is not left staring at a frozen UI while waiting.',
        },
        {
          heading: 'The React Compiler: automatic memoization',
          body:
            'The React Compiler is a build-time tool that analyzes your component and hook code and automatically inserts memoization — conceptually similar to wrapping the right values in useMemo, functions in useCallback, and components in React.memo — without you writing any of those calls yourself. It works by understanding React\'s rules (components are pure functions of props/state, hooks follow the Rules of Hooks) well enough to prove when a value genuinely has not changed and skip recomputing or re-rendering it.\n\nThis does not make useMemo/useCallback obsolete as APIs — they still exist and still work — but in a Compiler-enabled codebase, most of the manual memoization from earlier chapters becomes unnecessary busywork the Compiler now does for you automatically and correctly.',
        },
        {
          heading: 'What the Compiler changes going forward, and what it does not',
          body:
            'Going forward, teams adopting the React Compiler are encouraged to write plain, straightforward component code — deriving values directly, defining functions inline — and let the Compiler decide what to memoize, rather than manually reasoning about referential equality everywhere. This removes an entire category of bugs (missing/incorrect dependency arrays inside useMemo/useCallback) since the Compiler derives dependencies correctly by construction.\n\nWhat does NOT change: useState still owns state, useEffect still synchronizes with external systems, useRef still holds DOM handles and persistent mutable values, and code that deliberately relies on an unstable reference (rare, but it exists) needs to be written carefully regardless of the Compiler. The mental models from Chapters 1–4 remain exactly as necessary — the Compiler removes manual busywork around performance, not the underlying concepts.',
        },
      ],
      comparisons: [
        {
          title: 'Form submission state: manual vs useActionState',
          good: {
            lang: 'jsx',
            code: `function updateNameAction(previousState, formData) {
  const name = formData.get('name');
  return submitToServer(name); // returns a promise resolving to { error } or { success: true }
}

function ProfileForm() {
  const [state, submitAction, isPending] = useActionState(
    updateNameAction,
    { error: null }
  );

  return (
    <form action={submitAction}>
      <input name="name" />
      <button disabled={isPending}>
        {isPending ? 'Saving...' : 'Save'}
      </button>
      {state.error && <p role="alert">{state.error}</p>}
    </form>
  );
}`,
          },
          bad: {
            lang: 'jsx',
            code: `function ProfileForm() {
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    setIsPending(true);
    setError(null);
    const formData = new FormData(e.target);
    try {
      await submitToServer(formData.get('name'));
    } catch (err) {
      setError(err.message);
    } finally {
      setIsPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <input name="name" />
      <button disabled={isPending}>
        {isPending ? 'Saving...' : 'Save'}
      </button>
      {error && <p role="alert">{error}</p>}
    </form>
  );
}`,
          },
          explanation:
            'Both versions behave similarly, but useActionState removes the manually duplicated pending/error state and try/catch/finally boilerplate, integrating directly with the native <form action> flow that React manages for you.',
        },
      ],
    },
    examples: [
      {
        title: 'useOptimistic for an instant-feeling "like" button',
        lang: 'jsx',
        code: `function LikeButton({ postId, initialLikes, likeAction }) {
  const [likes, setLikes] = useState(initialLikes);
  const [optimisticLikes, addOptimisticLike] = useOptimistic(
    likes,
    (currentLikes, increment) => currentLikes + increment
  );

  async function handleLike() {
    addOptimisticLike(1); // shows +1 immediately
    try {
      const updatedLikes = await likeAction(postId);
      setLikes(updatedLikes); // reconcile with real server value
    } catch {
      // optimistic value is automatically discarded on failure;
      // likes state simply stays at its last confirmed value
    }
  }

  return (
    <button onClick={handleLike}>Like ({optimisticLikes})</button>
  );
}`,
        description:
          'Clicking "Like" updates the displayed count instantly via useOptimistic, while the real server call happens in the background; a failure silently reverts to the last confirmed count.',
      },
      {
        title: 'Before/after: manual memoization vs Compiler-assisted code',
        lang: 'jsx',
        code: `// Without the React Compiler: manual memoization to avoid
// re-rendering ExpensiveList when unrelated state changes.
function Page({ items }) {
  const [theme, setTheme] = useState('light');

  const sortedItems = useMemo(
    () => [...items].sort((a, b) => a.price - b.price),
    [items]
  );
  const handleSelect = useCallback((id) => console.log('selected', id), []);

  return (
    <div className={theme}>
      <ExpensiveList items={sortedItems} onSelect={handleSelect} />
    </div>
  );
}

// With the React Compiler enabled: write it plainly.
// The compiler infers stable references and skips unnecessary
// re-renders automatically -- no useMemo/useCallback needed.
function Page({ items }) {
  const [theme, setTheme] = useState('light');

  const sortedItems = [...items].sort((a, b) => a.price - b.price);
  const handleSelect = (id) => console.log('selected', id);

  return (
    <div className={theme}>
      <ExpensiveList items={sortedItems} onSelect={handleSelect} />
    </div>
  );
}`,
        description:
          'The same component written twice: manually memoized for correctness/performance today, versus written plainly and left to the React Compiler to optimize automatically at build time.',
      },
    ],
    comparisonTables: [
      {
        title: 'Traditional hooks vs React 19 additions',
        headers: ['Concern', 'Traditional approach', 'React 19 addition'],
        rows: [
          ['Form submission pending/error/result', 'Manual useState trio + try/catch/finally', 'useActionState(action, initialState)'],
          ['Instant UI feedback before server confirms', 'Manually set state early, manually revert on error', 'useOptimistic(state, updateFn) with automatic revert on failure'],
          ['Preventing unnecessary re-renders/recomputation', 'Manual useMemo / useCallback / React.memo', 'React Compiler infers and applies memoization automatically'],
          ['Owning state, DOM refs, synchronization', 'useState / useRef / useEffect', 'Unchanged — still the foundation, used exactly as before'],
        ],
      },
    ],
    tips: {
      proTips: [
        'Use useActionState when a form\'s submission naturally maps to a single async action with pending/result/error semantics',
        'Pair useOptimistic with a real error-handling path — "revert on failure" still means the user needs to see why their action did not stick',
        'If you adopt the React Compiler, you can usually delete most existing useMemo/useCallback calls and let the Compiler take over — but verify with the Profiler rather than assuming',
        'The Compiler relies on your code following the Rules of Hooks and treating props/state as immutable — violating these (e.g. mutating props directly) can prevent it from optimizing correctly',
        'These new hooks are additive: plain useState + useEffect remains perfectly valid for forms/optimistic UI when you want full manual control',
      ],
      pitfalls: [
        'Using useOptimistic without handling the failure path, leaving the user confused when their optimistic action silently reverts with no explanation',
        'Assuming the React Compiler eliminates the need to understand useMemo/useCallback conceptually — you still need the mental model to reason about behavior and to work in codebases without the Compiler',
        'Mutating state/props directly in Compiler-optimized code, which breaks the purity assumptions the Compiler relies on and can cause incorrect memoization',
        'Treating useActionState as a replacement for all client-side state — it is specifically designed around action/submission flows, not general component state',
        'Forgetting that useOptimistic\'s update function must be pure and synchronous — it computes a guessed value, it does not perform the async work itself',
      ],
    },
    quiz: [
      {
        question: 'What does useActionState primarily eliminate the need for?',
        options: [
          'useState for all form fields',
          'Manually duplicated pending/error/result state and try/catch/finally boilerplate around an async form submission',
          'The <form> element entirely',
          'Server-side validation',
        ],
        answerIndex: 1,
        explanation:
          'useActionState wraps an action function and returns state, a form-ready action, and an isPending flag, replacing the manual bookkeeping developers previously wrote by hand for each form.',
      },
      {
        question: 'If the async action behind useOptimistic fails, what happens to the optimistic value?',
        options: [
          'It stays permanently, showing incorrect data',
          'It is discarded, and the UI reverts to the last confirmed state',
          'The app crashes',
          'React retries the action automatically forever',
        ],
        answerIndex: 1,
        explanation:
          'useOptimistic shows a guessed state immediately, but on failure that guess is discarded and rendering falls back to the actual, last-confirmed state — the app still needs its own error handling for user feedback.',
      },
      {
        question: 'What does the React Compiler primarily do?',
        options: [
          'Replace useState and useEffect with new APIs',
          'Automatically apply memoization (similar to useMemo/useCallback/React.memo) at build time by analyzing component code',
          'Convert JSX into HTML at runtime',
          'Remove the need for a virtual DOM',
        ],
        answerIndex: 1,
        explanation:
          'The Compiler analyzes components at build time and inserts memoization equivalent to manual useMemo/useCallback/React.memo, reducing the need to write those calls by hand.',
      },
      {
        question: 'With the React Compiler enabled, are useState, useEffect, and useRef still necessary?',
        options: [
          'No, the Compiler replaces all of them',
          'Only useState remains necessary',
          'Yes — the Compiler targets memoization/re-render optimization specifically, not state ownership, DOM refs, or synchronization',
          'They are deprecated but still work for backward compatibility',
        ],
        answerIndex: 2,
        explanation:
          'The Compiler automates the "should this recompute or re-render" decision that useMemo/useCallback/React.memo used to handle manually — it does not replace the fundamental roles of useState, useEffect, or useRef.',
      },
    ],
  },
];
