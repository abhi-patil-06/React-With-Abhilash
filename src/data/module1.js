export default [
  {
    id: 'm1-ch1',
    slug: 'intro-to-react-and-virtual-dom',
    title: 'Introduction to React & Virtual DOM',
    estMinutes: 20,
    overview: {
      summary:
        "React is a JavaScript library for building user interfaces by describing what the UI should look like for a given state, rather than manually manipulating the DOM. Under the hood, React keeps a lightweight in-memory representation of your UI called the Virtual DOM, and uses a process called reconciliation to figure out the minimal set of real DOM changes needed whenever your data changes. Understanding this render-and-commit pipeline is the foundation for reasoning about performance, re-renders, and every hook you will use later.",
      objectives: [
        'Explain what the Virtual DOM is and why React uses it instead of touching the real DOM directly.',
        'Describe the difference between the render phase and the commit phase.',
        'Understand how the diffing algorithm compares two Virtual DOM trees.',
        'Explain why stable keys matter when rendering lists.',
        'Describe React’s Fiber architecture at a conceptual level.',
        'Trace the full lifecycle of a state change from trigger to painted pixels.',
      ],
    },
    diagram: {
      title: 'React Render & Commit Pipeline',
      ascii: `   State / Props Change
          |
          v
 +----------------------+
 |    RENDER PHASE       |  (can be paused / resumed)
 |  Call components,     |
 |  build a new Virtual  |
 |  DOM tree              |
 +-----------+------------+
             |
             v
 +----------------------+
 |    DIFFING             |  Compare new tree vs
 |   (Reconciliation)     |  previous tree, element by
 |                         |  element, by type + key
 +-----------+------------+
             |  minimal patch list
             v
 +----------------------+
 |    COMMIT PHASE        |  (synchronous, cannot
 |  Apply patches to the  |   be interrupted)
 |  real DOM               |
 +-----------+------------+
             |
             v
      Browser paints
      updated pixels`,
      caption:
        'The render phase builds a new Virtual DOM tree and can be interrupted; the commit phase applies the diffed changes to the real DOM synchronously.',
    },
    concepts: {
      analogy:
        "Think of the Virtual DOM like an architect's draft blueprint versus the actual building under construction. Instead of tearing down and rebuilding a wall every time a door moves, the architect compares the new blueprint to the old one, spots exactly what changed, and hands the construction crew a short list: move this door, repaint that wall. React does the same thing with your UI: it drafts a new blueprint (a Virtual DOM tree) in memory, compares it to the previous one, and only sends the real, expensive DOM crew the minimal list of changes.",
      points: [
        'The Virtual DOM is a plain JavaScript object tree, not a browser API — it is cheap to create and compare.',
        'Direct DOM manipulation is slow because layout, style recalculation, and paint are expensive browser operations.',
        'React batches many small changes into one efficient DOM update instead of touching the DOM on every single change.',
        'Reconciliation is the algorithm React uses to decide what changed between two Virtual DOM trees.',
        'React compares elements by type first (a div becoming a span means throw away and rebuild) and then by key for lists.',
        'The Fiber architecture (since React 16) lets React pause, resume, and prioritize this comparison work.',
      ],
    },
    notes: {
      sections: [
        {
          heading: 'What the Virtual DOM Actually Is',
          body: `The Virtual DOM is not a browser feature or a faster clone of the real DOM — it is simply a tree of plain JavaScript objects. Each object describes an element with a type (like 'div' or a component function), a set of props, and children. These objects are produced every time a component function runs and returns JSX.

Because these are just JavaScript objects sitting in memory, creating them and comparing two of them is extremely cheap compared to querying or mutating the real browser DOM, which triggers layout and style work. The Virtual DOM is purely an internal implementation detail React uses to decide what to do — you never read from or write to it directly in application code.`,
        },
        {
          heading: 'The Render Phase: Building the New Tree',
          body: `Whenever state or props change, React re-invokes the affected component functions to produce a brand new Virtual DOM tree describing the desired UI. This is called the render phase, and it is expected to be a pure calculation: no DOM mutations, no side effects, just "given this data, here is the tree I want."

Because the render phase is pure, React's Fiber architecture can pause it, throw away partial work, or resume it later without any visible side effects. This is what enables features like time-slicing concurrent rendering — React can prioritize a more urgent update partway through building a less urgent one.`,
        },
        {
          heading: 'The Commit Phase: Touching the Real DOM',
          body: `Once React has diffed the new tree against the previous one, it ends up with a minimal patch list of real DOM operations to perform: insert this node, update that attribute, remove this one. Applying that patch list is the commit phase, and unlike the render phase, it is synchronous and cannot be paused — the DOM must always be left in a consistent, fully-updated state.

Immediately after the commit, the browser has a chance to paint the updated pixels, and React runs any queued effects (like useEffect callbacks) so your component can react to the fact that it is now actually on screen.`,
        },
        {
          heading: 'Diffing Rules and Why Keys Matter',
          body: `React's diffing algorithm does not do a full tree comparison from scratch; it uses a set of practical heuristics. If an element at the same position changed type entirely (a div became a span), React discards that whole subtree and rebuilds it. If the type stayed the same, React updates just the changed attributes and recurses into the children.

For lists of children, React needs a way to tell "this is the same logical item, just moved" apart from "this is a brand new item." That is exactly what the key prop is for: a stable, unique identifier per list item lets React match items across renders even when their order changes, avoiding unnecessary remounts and preventing state (like a focused input) from attaching to the wrong row.`,
        },
      ],
      comparisons: [
        {
          title: 'Using Keys Correctly in Lists',
          good: {
            lang: 'jsx',
            code: `function TodoList({ todos }) {
  return (
    <ul className="divide-y divide-gray-200">
      {todos.map((todo) => (
        <li key={todo.id} className="p-3">
          {todo.text}
        </li>
      ))}
    </ul>
  )
}`,
          },
          bad: {
            lang: 'jsx',
            code: `function TodoList({ todos }) {
  return (
    <ul className="divide-y divide-gray-200">
      {todos.map((todo, index) => (
        <li key={index} className="p-3">
          {todo.text}
        </li>
      ))}
    </ul>
  )
}`,
          },
          explanation:
            'A stable, unique key like todo.id lets React correctly match array items across re-renders even when the list is reordered or filtered, whereas the array index shifts every time an item is added, removed, or moved, causing state to attach to the wrong row.',
        },
      ],
    },
    examples: [
      {
        title: 'Observing the Render Phase with a Log',
        lang: 'jsx',
        code: `function Counter() {
  const [count, setCount] = useState(0)

  console.log('Counter component is rendering, count =', count)

  return (
    <div className="p-4 rounded-xl bg-indigo-50 space-y-3">
      <p className="text-lg font-semibold text-indigo-900">
        Count: {count}
      </p>
      <button
        onClick={() => setCount(count + 1)}
        className="px-4 py-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700"
      >
        Increment
      </button>
    </div>
  )
}`,
        description:
          'Every click triggers a state update, which re-invokes the component function (the render phase) before React diffs and commits the resulting change to the DOM.',
      },
      {
        title: 'Rendering a List with Stable Keys',
        lang: 'jsx',
        code: `function UserList({ users }) {
  return (
    <ul className="space-y-2">
      {users.map((user) => (
        <li
          key={user.id}
          className="p-3 rounded-lg bg-white shadow-sm border border-gray-100"
        >
          {user.name}
        </li>
      ))}
    </ul>
  )
}`,
        description:
          'Using each user’s stable database id as the key ensures React’s diffing algorithm correctly tracks each row even if the list is re-sorted.',
      },
    ],
    comparisonTables: [
      {
        title: 'Virtual DOM vs Real DOM',
        headers: ['Aspect', 'Virtual DOM', 'Real DOM'],
        rows: [
          ['Representation', 'Plain JavaScript objects in memory', 'Actual browser nodes with layout and style'],
          ['Cost of an update', 'Very cheap to create and compare', 'Expensive: triggers layout, style, paint'],
          ['Who touches it directly', 'React internals during diffing', 'React only during the commit phase'],
          ['Batching', 'Multiple changes merged before committing', 'Receives only the final, minimal patch list'],
        ],
      },
    ],
    tips: {
      proTips: [
        'Use React DevTools Profiler to actually see which components re-rendered and why, rather than guessing.',
        'Give list items stable, meaningful keys (like a database id) — never derive keys from array index if the list can reorder or be filtered.',
        'Remember the Virtual DOM does not make React "fast" by magic — it makes update decisions cheap; mutating the actual DOM still costs the same per node.',
        'React 18’s automatic batching means multiple setState calls inside the same event handler (even inside promises or timeouts) are grouped into a single re-render.',
      ],
      pitfalls: [
        'Assuming the Virtual DOM means React never touches the real DOM — it still does, just the minimal necessary amount.',
        'Using the array index as a key for dynamic lists, causing input values or component state to "stick" to the wrong row after reordering or deletion.',
        'Believing every setState call causes an immediate, synchronous DOM write — in React 18+, updates inside event handlers are batched.',
        'Confusing "re-render" (calling the component function again) with "re-paint" (the browser updating pixels) — they are different phases.',
      ],
    },
    quiz: [
      {
        question: 'What is the Virtual DOM?',
        options: [
          'A plain JavaScript object tree describing the desired UI',
          'A faster, alternate implementation of the browser DOM API',
          'A CSS-in-JS styling engine bundled with React',
          'A browser API used exclusively for animations',
        ],
        answerIndex: 0,
        explanation:
          'The Virtual DOM is simply a tree of plain JavaScript objects that React compares between renders — it is not a browser feature at all.',
      },
      {
        question: 'Which phase of React’s update cycle is synchronous and cannot be interrupted?',
        options: ['The render phase', 'The commit phase', 'The batching phase', 'The hydration phase'],
        answerIndex: 1,
        explanation:
          'The commit phase applies the final patch list to the real DOM in one synchronous step so the DOM is never left half-updated.',
      },
      {
        question: 'Why is using an array index as a list key risky?',
        options: [
          'It makes the console log too verbose',
          'It causes items to lose the wrong state after the list is reordered or filtered because positions shift',
          'React does not allow numeric keys at all',
          'It slows down the render phase measurably',
        ],
        answerIndex: 1,
        explanation:
          'Because indexes shift whenever items are added, removed, or reordered, React can match the wrong previous item to a new position, misattaching state.',
      },
      {
        question: 'When diffing two elements at the same position in the tree, what does React compare first?',
        options: ['The element type', 'The className value only', 'The key prop only', 'The inline style object'],
        answerIndex: 0,
        explanation:
          'If the element type differs (e.g., div vs span), React discards and rebuilds the subtree instead of trying to patch it.',
      },
    ],
  },
  {
    id: 'm1-ch2',
    slug: 'jsx-syntax-rules-and-expressions',
    title: 'JSX Syntax, Rules, and Expressions',
    estMinutes: 18,
    overview: {
      summary:
        'JSX is a syntax extension that lets you write markup-like code directly inside JavaScript; under the hood, every JSX tag compiles down to a function call (React.createElement, or the newer automatic jsx runtime) that produces a plain object. Learning JSX’s rules — a single root element, camelCase attributes, and how to embed real JavaScript expressions — prevents a whole category of "why won’t this compile" bugs early on.',
      objectives: [
        'Explain how JSX compiles down to createElement / jsx() function calls.',
        'Embed JavaScript expressions inside JSX using curly braces.',
        'Apply JSX’s structural rules: single root element, self-closing tags, camelCase props.',
        'Use React Fragments to group elements without adding extra DOM nodes.',
        'Conditionally render content using ternaries and logical AND expressions safely.',
        'Recognize and avoid common JSX syntax mistakes before they cause build errors.',
      ],
    },
    diagram: {
      title: 'From JSX to a Rendered Element',
      ascii: `  JSX source code
  <button className="btn">Hi</button>
           |
           v   compiler transform (Babel / jsx-runtime)
  React.createElement(
    'button',
    { className: 'btn' },
    'Hi'
  )
           |
           v   called at runtime
  {
    type: 'button',
    props: {
      className: 'btn',
      children: 'Hi'
    }
  }
           |
           v
     A Virtual DOM element`,
      caption:
        'JSX is never sent to the browser as-is — a compiler translates it into plain function calls that return element objects.',
    },
    concepts: {
      analogy:
        'JSX is like a recipe written in friendly shorthand notation that a kitchen assistant (the compiler) translates into precise, literal cooking instructions the oven (React) can execute. You never hand the oven the recipe card directly; by the time it runs, every JSX tag has already become a plain function call.',
      points: [
        'JSX looks like HTML but it is JavaScript — every JSX expression evaluates to an object, not a string of markup.',
        'Curly braces {} are the escape hatch back into plain JavaScript inside JSX.',
        'A component can only return one root node, which is why an extra wrapping <div> or a Fragment shows up so often.',
        'HTML attribute names like class and onclick become className and onClick in JSX because they are JavaScript property names.',
        'Self-closing tags need the trailing slash, e.g. <img /> rather than <img>.',
        'Fragments group elements without adding an extra wrapper node to the real DOM.',
      ],
    },
    notes: {
      sections: [
        {
          heading: 'JSX Compiles to Function Calls, Not HTML',
          body: `Browsers do not understand JSX. Before your code ever runs, a build tool (Babel, or the compiler built into your bundler) transforms every JSX tag into a function call. Older tooling produced React.createElement('button', { className: 'btn' }, 'Hi'); newer tooling using the automatic JSX runtime produces an equivalent call to an internal jsx() function imported automatically from react/jsx-runtime.

Either way, the result at runtime is the same: a plain object describing that element's type, props, and children. This is why JSX is called "syntactic sugar" — it is a more pleasant way to write something that is, underneath, ordinary JavaScript function calls.`,
        },
        {
          heading: 'Embedding Expressions and the Single Root Rule',
          body: `Curly braces {} let you drop back into JavaScript anywhere a value is expected inside JSX: {user.name}, {items.length}, {formatDate(date)}. Only expressions are allowed inside {} — not statements — so an if statement will not work inline, but a ternary, a logical AND, or a variable holding a pre-computed value will.

Because a JSX expression must evaluate to a single value, a component's return statement can only have one root node. Wrapping multiple sibling elements in an extra <div> works, but it adds a real, sometimes unwanted, DOM node. A Fragment (<>...</> or the explicit <React.Fragment>) solves this by satisfying the single-root rule without inserting anything into the actual DOM tree.`,
        },
        {
          heading: 'Attribute Naming and Self-Closing Rules',
          body: `Because JSX attributes ultimately become JavaScript object properties, several HTML attribute names change: class becomes className, for (on a label) becomes htmlFor, and every event handler attribute is camelCased, like onclick becoming onClick. The style attribute also changes shape entirely — it takes a JavaScript object of camelCased CSS properties, not a semicolon-separated string.

JSX also enforces stricter tag closing than HTML. Void elements that are optional to self-close in HTML, like <img> or <input>, must be self-closed in JSX (<img />, <input />), and every opening tag needs a matching closing tag or a self-closing slash.`,
        },
        {
          heading: 'Rendering Booleans, Null, and Falsy Values',
          body: `React deliberately renders nothing for the values false, null, undefined, and true — which is exactly what makes the {condition && <Element />} pattern useful for conditional rendering. However, this convenience hides a trap: 0 and an empty string are also falsy in JavaScript, but React does render them as visible text, since they are valid, renderable values on their own.

The safe pattern is to convert the check to an explicit boolean before using &&, for example {count > 0 && <Badge />}, or to use a ternary with an explicit null branch, {count > 0 ? <Badge /> : null}, whenever the left-hand value might legitimately be 0.`,
        },
      ],
      comparisons: [
        {
          title: 'Conditional Rendering Without Breaking the Root Rule',
          good: {
            lang: 'jsx',
            code: `function CartSummary({ itemCount }) {
  return (
    <div className="p-4 rounded-xl bg-white shadow">
      <h2 className="font-semibold">Your Cart</h2>
      {itemCount > 0 ? (
        <p className="text-green-700">{itemCount} item(s) ready to check out</p>
      ) : (
        <p className="text-gray-500">Your cart is empty</p>
      )}
    </div>
  )
}`,
          },
          bad: {
            lang: 'jsx',
            code: `function CartSummary({ itemCount }) {
  return (
    <div className="p-4 rounded-xl bg-white shadow">
      <h2 className="font-semibold">Your Cart</h2>
      {itemCount && <p className="text-green-700">{itemCount} item(s) ready to check out</p>}
    </div>
  )
}`,
          },
          explanation:
            'When itemCount is 0, the bad version renders a stray "0" on the page because 0 is falsy-but-renderable; the ternary version explicitly chooses a fallback element instead of leaking the raw falsy value.',
        },
      ],
    },
    examples: [
      {
        title: 'Expressions, Fragments, and Safe Conditionals Together',
        lang: 'jsx',
        code: `function ProfileCard({ user, badges }) {
  return (
    <>
      <div className="p-4 rounded-xl bg-slate-50 space-y-2">
        <h3 className="text-lg font-bold">{user.name}</h3>
        <p className="text-sm text-slate-600">
          Joined {new Date(user.joinedAt).getFullYear()}
        </p>
        {badges.length > 0 ? (
          <ul className="flex gap-2">
            {badges.map((badge) => (
              <li key={badge.id} className="px-2 py-1 text-xs bg-amber-100 rounded-full">
                {badge.label}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-xs text-slate-400">No badges yet</p>
        )}
      </div>
    </>
  )
}`,
        description:
          'This component embeds expressions ({user.name}, a computed year, and a .map() call), uses a Fragment as the root, and guards a length check with an explicit ternary instead of a raw &&.',
      },
    ],
    comparisonTables: [
      {
        title: 'HTML Attributes vs JSX Props',
        headers: ['HTML Attribute', 'JSX Prop', 'Notes'],
        rows: [
          ['class', 'className', 'class is a reserved word in JavaScript'],
          ['for', 'htmlFor', 'for is a reserved word in JavaScript'],
          ['onclick', 'onClick', 'All event handlers are camelCased'],
          ['style="color:red"', 'style={{ color: "red" }}', 'style takes a JS object, not a string'],
          ['tabindex', 'tabIndex', 'Multi-word attributes become camelCase'],
        ],
      },
    ],
    tips: {
      proTips: [
        'Use Fragments (<>) instead of extra wrapper divs when you do not need a real DOM node, to keep your DOM tree flatter and avoid breaking CSS flex/grid layouts that expect direct children.',
        'Prefer ternaries over && when the left-hand value could be 0, an empty string, or NaN, since those falsy-but-not-boolean values still get rendered as visible text.',
        'Remember JSX attribute values inside {} are JavaScript, so quotes are usually unnecessary and can be a mistake — disabled={"true"} is a truthy string, not the boolean you probably want.',
        'Keep JSX expressions inside {} limited to actual expressions, not statements — extract if/for logic into a variable or a helper function above the return instead.',
      ],
      pitfalls: [
        'Forgetting the single-root-element rule and hitting a "JSX expressions must have one parent element" compile error.',
        'Copying class= or onclick= straight from HTML and being confused about why styles or handlers silently do not apply.',
        'Writing {count && <Badge />} and seeing a stray "0" appear on screen whenever count is exactly 0.',
        'Forgetting to self-close void elements like <img> or <input>, causing a JSX parsing error.',
      ],
    },
    quiz: [
      {
        question: 'What does JSX compile down to at build time?',
        options: [
          'Function calls (like createElement) that return plain element objects',
          'Literal HTML strings inserted into the page',
          'A separate templating language interpreted at runtime by the browser',
          'CSS-in-JS style objects only',
        ],
        answerIndex: 0,
        explanation:
          'A compiler translates every JSX tag into a function call that returns a plain object describing the element.',
      },
      {
        question: 'Why must a component’s JSX return a single root element (or a Fragment)?',
        options: [
          'Because a JSX expression must evaluate to exactly one value',
          'Because React only allows one CSS class per component',
          'Because browsers reject components with multiple tags',
          'Because it improves bundle size',
        ],
        answerIndex: 0,
        explanation:
          'JSX ultimately becomes a single function-call expression, so there can only be one top-level element (or Fragment) returned.',
      },
      {
        question: 'What is wrong with writing disabled={"true"} on a button?',
        options: [
          'It passes the string "true", which is truthy regardless of its text, instead of the boolean true',
          'It is valid and behaves identically to disabled',
          'JSX does not allow quotes inside curly braces',
          'It disables every button on the page',
        ],
        answerIndex: 0,
        explanation:
          'Any non-empty string, including "false", is truthy in JavaScript, so quoting a boolean-like value defeats its intended meaning.',
      },
      {
        question: 'What does <>...</> represent in JSX?',
        options: [
          'A Fragment that groups children without adding an extra DOM node',
          'A shorthand for a <div> element',
          'A comment block',
          'A deprecated syntax no longer supported',
        ],
        answerIndex: 0,
        explanation:
          'Fragments satisfy the single-root-element rule while leaving no trace in the rendered DOM tree.',
      },
    ],
  },
  {
    id: 'm1-ch3',
    slug: 'functional-vs-class-components',
    title: 'Functional Components vs Class Components',
    estMinutes: 22,
    overview: {
      summary:
        'For years, React components were written as ES6 classes with lifecycle methods like componentDidMount, and functions were used only for simple, stateless "dumb" components. Hooks, introduced in React 16.8, gave functions the ability to hold state and run side effects, eliminating the need for `this`, constructors, and confusing binding — which is why the ecosystem moved to functional components as the default.',
      objectives: [
        'Describe how class components manage state and lifecycle with this.state and lifecycle methods.',
        'Explain why `this` binding was such a common source of bugs in class components.',
        'Map each major class lifecycle method to its Hook equivalent.',
        'Rewrite a simple class component as a functional component with Hooks.',
        'Articulate at least three concrete reasons the ecosystem shifted to functional components.',
        'Recognize that class components still fully work in React 19, but Hooks are the recommended default.',
      ],
    },
    diagram: {
      title: 'Class Lifecycle vs Hook Timeline',
      ascii: `  CLASS COMPONENT                 FUNCTIONAL COMPONENT
  ----------------                 ---------------------
  constructor()                    function body runs
       |                                    |
       v                                    v
  render()                 ~~~        JSX is returned
       |                                    |
       v                                    v
  componentDidMount()      ~~~        useEffect(fn, [])
       |                                    |
  componentDidUpdate()     ~~~        useEffect(fn, [deps])
       |                                    |
  componentWillUnmount()   ~~~        useEffect cleanup:
                                       return () => { ... }`,
      caption:
        'Each class lifecycle method has a rough Hook equivalent, but useEffect unifies mount, update, and cleanup into one continuous mental model instead of three separate methods.',
    },
    concepts: {
      analogy:
        'A class component is like an old factory machine where every operator must remember which numbered lever — componentDidMount, componentDidUpdate — controls which stage of production, and grabbing the wrong lever (forgetting to bind `this`) jams the whole line. A functional component with Hooks is like a modern assembly line described as one continuous recipe: you describe what should happen and when, and the machine wires the rest together for you.',
      points: [
        'Class components store state in this.state and update it by calling this.setState().',
        'Every custom method that reads `this` inside a class needs to be bound, or it loses its context when passed as a callback.',
        'Lifecycle logic in classes is split across separate methods even when it addresses the same conceptual concern.',
        'Hooks let you colocate related setup and cleanup logic in one useEffect call regardless of when it fires.',
        'Hooks are just functions, so custom logic can be extracted into reusable custom Hooks; classes needed HOCs or render props for the same reuse.',
        'React still fully supports class components in React 19; nothing about them is deprecated, but new React features are designed around Hooks.',
      ],
    },
    notes: {
      sections: [
        {
          heading: 'How Class Components Manage State and Lifecycle',
          body: `A class component initializes its state inside the constructor by assigning to this.state, and updates it later by calling this.setState(partialState), which shallow-merges the given object into the existing state and schedules a re-render. Rendering itself happens inside a required render() method that returns JSX.

Around that render, React calls a predictable sequence of lifecycle methods: componentDidMount fires once right after the first render is committed, componentDidUpdate fires after every subsequent re-render, and componentWillUnmount fires right before the component is removed from the tree. Class components can also extend React.PureComponent instead of React.Component to get an automatic shallow comparison of props and state before deciding whether to re-render at all.`,
        },
        {
          heading: 'The `this` Binding Problem',
          body: `In JavaScript, the value of "this" inside a regular method depends entirely on how that method is called, not on where it was defined. When a class method like handleClick is passed as a callback, e.g. onClick={this.handleClick}, it is invoked later by React without any object in front of it, so "this" inside that method becomes undefined rather than the component instance.

The traditional fixes were binding the method in the constructor (this.handleClick = this.handleClick.bind(this)), binding inline in the JSX (which creates a new function every render), or declaring the method as an arrow-function class property. All three are workarounds for the same underlying quirk of JavaScript's "this" — a quirk that simply does not exist for ordinary functions, which is one of the concrete reasons Hooks feel simpler.`,
        },
        {
          heading: 'Why Hooks Won: Reuse, Colocation, and Simplicity',
          body: `Before Hooks, sharing stateful logic between components required patterns like Higher-Order Components or render props, both of which wrap your component in extra layers just to inject behavior. In React DevTools this produced deeply nested "wrapper hell," and following the actual data flow meant jumping between several files.

Hooks let you extract any piece of stateful logic into a plain function starting with "use," like useWindowWidth() or useFetch(url), and call it directly inside a component with zero wrapping. Hooks also let you colocate logic that belongs together — for example, subscribing to an event and unsubscribing from it can live in the same useEffect call, whereas a class was forced to split that same logic across componentDidMount and componentWillUnmount.`,
        },
        {
          heading: 'Are Class Components Deprecated?',
          body: `No. React 19 still fully supports class components, and existing production codebases built on classes are not required to rewrite anything. Class components remain a first-class part of the API.

In practice, though, functional components with Hooks are the default for new code: official documentation, most third-party libraries, and new React capabilities are all designed and explained in terms of Hooks. The one notable exception is error boundaries, which as of React 19 still require a small class component, since there is no Hook equivalent for getDerivedStateFromError and componentDidCatch yet.`,
        },
      ],
      comparisons: [
        {
          title: 'Handling an Event Handler That Reads Component State',
          good: {
            lang: 'jsx',
            code: `function Counter() {
  const [count, setCount] = useState(0)

  const handleClick = () => setCount(count + 1)

  return (
    <button
      onClick={handleClick}
      className="px-4 py-2 rounded-lg bg-emerald-600 text-white"
    >
      Clicked {count} times
    </button>
  )
}`,
          },
          bad: {
            lang: 'jsx',
            code: `class Counter extends React.Component {
  state = { count: 0 }

  handleClick() {
    this.setState({ count: this.state.count + 1 })
  }

  render() {
    return (
      <button
        onClick={this.handleClick}
        className="px-4 py-2 rounded-lg bg-emerald-600 text-white"
      >
        Clicked {this.state.count} times
      </button>
    )
  }
}`,
          },
          explanation:
            'Passing this.handleClick without binding it means `this` is undefined when React calls it later, throwing an error; the functional version has no `this` to worry about at all.',
        },
      ],
    },
    examples: [
      {
        title: 'A Class Component with Lifecycle Methods',
        lang: 'jsx',
        code: `class Clock extends React.Component {
  state = { now: new Date() }

  componentDidMount() {
    this.timerId = setInterval(() => {
      this.setState({ now: new Date() })
    }, 1000)
  }

  componentWillUnmount() {
    clearInterval(this.timerId)
  }

  render() {
    return (
      <p className="p-3 rounded-lg bg-slate-100 font-mono">
        {this.state.now.toLocaleTimeString()}
      </p>
    )
  }
}`,
        description:
          'Setting up the interval in componentDidMount and clearing it in componentWillUnmount are two separate methods for one conceptual piece of logic.',
      },
      {
        title: 'The Same Clock as a Functional Component',
        lang: 'jsx',
        code: `function Clock() {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const timerId = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(timerId)
  }, [])

  return (
    <p className="p-3 rounded-lg bg-slate-100 font-mono">
      {now.toLocaleTimeString()}
    </p>
  )
}`,
        description:
          'The setup (setInterval) and its matching cleanup (clearInterval) now live together in a single useEffect call, instead of being split across two class methods.',
      },
    ],
    comparisonTables: [
      {
        title: 'Class Lifecycle Method to Hook Mapping',
        headers: ['Class Lifecycle Method', 'Hook Equivalent', 'When It Runs'],
        rows: [
          ['constructor (state init)', 'useState(initialValue)', 'Before the first render'],
          ['componentDidMount', 'useEffect(fn, [])', 'After the first render is committed'],
          ['componentDidUpdate', 'useEffect(fn, [deps])', 'After a render where a dependency changed'],
          ['componentWillUnmount', 'useEffect cleanup: return () => {}', 'Just before the component is removed'],
          ['shouldComponentUpdate', 'React.memo / useMemo', 'Before deciding whether to re-render at all'],
        ],
      },
    ],
    tips: {
      proTips: [
        'If you have to read legacy class-based code, mentally merge componentDidMount, componentDidUpdate, and componentWillUnmount into "the same useEffect running at different times" — it collapses three mental models into one.',
        'Arrow-function class properties (handleClick = () => {}) avoid the `this` binding problem without a constructor bind() call — but Hooks avoid the problem altogether.',
        'Error boundaries are the one place classes are still required in React 19, so expect to see a small class wrapper for exactly that job even in modern codebases.',
        'When converting a class to a function, tackle one lifecycle method at a time and test after each — componentDidUpdate logic often hides implicit dependency checks that useEffect makes explicit.',
      ],
      pitfalls: [
        'Forgetting to bind an event handler method in a class, leading to `this` being undefined at call time.',
        'Assuming useEffect(fn, []) is a perfect one-to-one replacement for componentDidMount — it also runs its cleanup on unmount, rolling a second lifecycle method into one.',
        'Mutating this.state directly instead of calling this.setState(), which silently fails to trigger a re-render.',
        'Rewriting a class to a function but keeping instance-variable-style mutable fields as plain variables instead of useRef, which resets them on every render.',
      ],
    },
    quiz: [
      {
        question: 'What commonly goes wrong when an unbound class method is passed directly to onClick?',
        options: [
          '`this` is undefined inside the handler when it runs',
          'The button stops rendering entirely',
          'React throws a compile-time syntax error',
          'The event never fires',
        ],
        answerIndex: 0,
        explanation:
          'Without binding, the method is called without any object context, so `this` loses its reference to the component instance.',
      },
      {
        question: 'Which single Hook can replace componentDidMount, componentDidUpdate, and componentWillUnmount together?',
        options: ['useState', 'useEffect', 'useContext', 'useReducer'],
        answerIndex: 1,
        explanation:
          'useEffect with an appropriate dependency array and cleanup function unifies mount, update, and unmount behavior in one place.',
      },
      {
        question: 'Why did Hooks solve the "wrapper hell" problem better than HOCs or render props?',
        options: [
          'Logic can be extracted into a plain reusable function (a custom Hook) instead of wrapping components in extra layers',
          'Hooks disable the need for props entirely',
          'Hooks automatically generate documentation',
          'Hooks remove the need for a Virtual DOM',
        ],
        answerIndex: 0,
        explanation:
          'A custom Hook is just a function you call directly inside a component, with no extra nesting in the component tree.',
      },
      {
        question: 'Are class components deprecated in React 19?',
        options: [
          'No, they are still fully supported, but Hooks are the recommended default for new code',
          'Yes, they throw a runtime error if used',
          'Yes, they were removed entirely in React 18',
          'Only class components with state are deprecated',
        ],
        answerIndex: 0,
        explanation:
          'React 19 keeps full backward compatibility with class components; they are simply no longer the primary pattern showcased for new development.',
      },
    ],
  },
  {
    id: 'm1-ch4',
    slug: 'props-immutability-destructuring-children-default-props',
    title: 'Props: Immutability, Destructuring, Children Prop & Default Props',
    estMinutes: 18,
    overview: {
      summary:
        'Props are how data flows from parent to child components in React, and they establish a strict one-way data flow that keeps applications predictable. Understanding why props must be treated as read-only, how to destructure and default them cleanly, and how the special children prop enables composition unlocks the core pattern of building UIs out of small, reusable pieces.',
      objectives: [
        'Explain the one-way, top-down data flow that props establish between parent and child components.',
        'Justify why props must never be mutated inside a child component.',
        'Destructure props cleanly in a function component’s parameter list.',
        'Provide default values for optional props using default parameters.',
        'Use the special children prop to compose components with wrapper and layout patterns.',
        'Distinguish between a prop that is missing, one that is undefined, and one explicitly set to a falsy value.',
      ],
    },
    diagram: {
      title: 'One-Way Props Data Flow',
      ascii: `        <App />
           |   props: { user, theme }
           v
     <Dashboard />
           |   props: { title, children }
           v
       <Card>
         <Chart />    <-- passed in as children
       </Card>

  Data flows DOWN only.
  A child can never push
  data back up through props
  -- it can only call a
  callback the parent gave it.`,
      caption:
        'Props always flow one direction, from parent to child, and a child never mutates the data its parent handed down.',
    },
    concepts: {
      analogy:
        'Props are like a signed work order handed from a manager to an employee: the employee can read the instructions and act on them, but is not allowed to cross out and rewrite the manager’s original order. If something needs to change, the employee has to ask the manager, via a callback function, to issue a new one.',
      points: [
        'Props are plain JavaScript values, or functions, passed into a component the same way arguments are passed into a function.',
        'A component receives one single props object; destructuring just extracts named fields from it for convenience.',
        'Mutating a prop directly can cause stale or inconsistent UI without any warning, because it breaks React’s assumptions about ownership.',
        'If a component needs to change data, the parent should pass a callback function as a prop, and the child calls it; the parent decides how its own state updates.',
        'The children prop is just a regular prop that happens to hold whatever was written between a component’s opening and closing JSX tags.',
        'Default parameter syntax in the function signature is the modern way to provide default prop values.',
      ],
    },
    notes: {
      sections: [
        {
          heading: 'Why Props Must Be Treated as Read-Only',
          body: `A props object is owned by the parent that created it, not by the child receiving it. React relies on this ownership being respected for its own internal comparisons — for example, React.memo and the dependency arrays of useMemo or useEffect assume that if a prop reference has not changed, its contents have not changed either. Mutating an object or array prop in place breaks that assumption silently.

The correct pattern when a child needs to "change" data it received as a prop is to lift the state up: the parent owns the actual state and passes both the current value and an updater callback down as props. The child calls the callback, the parent updates its own state, and a new, updated props object flows back down on the next render.`,
        },
        {
          heading: 'Destructuring Props Cleanly',
          body: `Rather than writing props.title, props.footer, and props.onSave repeatedly, most components destructure the fields they need directly in the function signature, for example function Card({ title, footer, onSave }). This reads closer to a documented list of what the component actually uses.

Destructuring composes with renaming ({ title: heading }), nested access ({ user: { name } }), and the rest pattern ({ id, ...rest }), which is especially useful when building a wrapper component that forwards any remaining native HTML attributes straight onto the underlying element it renders.`,
        },
        {
          heading: 'Composition with the children Prop',
          body: `Whatever you write between a component's opening and closing JSX tags is passed to that component as props.children. It can be a string, a single element, an array of elements, or even nothing at all if the tag is self-closing.

This is what allows generic wrapper components like Card, Modal, or Layout to stay simple: instead of exposing a huge list of specific named props to cover every possible piece of content, they just render {children} wherever the caller's content should go, and the caller supplies whatever markup it needs between the tags.`,
        },
        {
          heading: 'Default Props and Handling Missing Values',
          body: `The modern way to give an optional prop a default value is a default parameter in the destructured signature, e.g. function Card({ title, footer = null }). This is colocated with the rest of the props and works identically whether the component is a function declaration or an arrow function. The older static defaultProps field still works on class and function components but is considered legacy.

Default parameter values only kick in when the prop is missing entirely or explicitly passed as undefined. If a parent explicitly passes null or false, JavaScript treats those as intentionally provided values, so the default is skipped, and the component receives exactly what was passed.`,
        },
      ],
      comparisons: [
        {
          title: 'Updating Data Received via Props',
          good: {
            lang: 'jsx',
            code: `function ShoppingList({ items, onAddItem }) {
  return (
    <div className="p-4 space-y-2">
      <ul>
        {items.map((item) => (
          <li key={item.id}>{item.label}</li>
        ))}
      </ul>
      <button
        onClick={() => onAddItem({ id: crypto.randomUUID(), label: 'New item' })}
        className="px-3 py-1.5 rounded-md bg-blue-600 text-white"
      >
        Add item
      </button>
    </div>
  )
}`,
          },
          bad: {
            lang: 'jsx',
            code: `function ShoppingList({ items }) {
  const handleAdd = () => {
    items.push({ id: crypto.randomUUID(), label: 'New item' })
  }

  return (
    <div className="p-4 space-y-2">
      <ul>
        {items.map((item) => (
          <li key={item.id}>{item.label}</li>
        ))}
      </ul>
      <button onClick={handleAdd} className="px-3 py-1.5 rounded-md bg-blue-600 text-white">
        Add item
      </button>
    </div>
  )
}`,
          },
          explanation:
            'Mutating the items array prop directly does not notify React that anything changed, so the UI will not reliably re-render; calling an onAddItem callback lets the parent own and update its own state correctly.',
        },
      ],
    },
    examples: [
      {
        title: 'Destructuring, Defaults, and children in a Card Component',
        lang: 'jsx',
        code: `function Card({ title, footer = null, children }) {
  return (
    <div className="rounded-xl border border-gray-200 shadow-sm p-4 space-y-3">
      <h3 className="text-lg font-semibold">{title}</h3>
      <div className="text-sm text-gray-700">{children}</div>
      {footer && <div className="pt-2 border-t text-xs text-gray-500">{footer}</div>}
    </div>
  )
}

function ProductPage() {
  return (
    <Card title="Wireless Headphones">
      <p>Noise-cancelling, 30-hour battery life.</p>
    </Card>
  )
}`,
        description:
          'Card destructures its props with a default for the optional footer, and renders whatever the caller placed between its tags through the children prop.',
      },
    ],
    comparisonTables: [
      {
        title: 'How an Optional Prop Can Arrive',
        headers: ['Situation', 'What the Component Sees', 'Does the Default Apply?'],
        rows: [
          ['Prop not passed at all', 'undefined', 'Yes'],
          ['Prop explicitly passed as undefined', 'undefined', 'Yes'],
          ['Prop passed as null', 'null', 'No'],
          ['Prop passed as false or 0', 'false / 0', 'No'],
        ],
      },
    ],
    tips: {
      proTips: [
        'Use object destructuring with defaults directly in the function signature instead of a separate defaultProps block — it is colocated and works identically for function declarations and arrow functions.',
        'When a component accepts many optional pass-through attributes, like a custom Button wrapping a native <button>, destructure the ones you care about and spread the rest ({...rest}) onto the underlying element.',
        'If you find yourself wanting to "update a prop," treat that as a signal the state actually belongs one level higher — lift it up and pass a callback down instead.',
        'Use PropTypes or TypeScript to catch missing or incorrectly-typed required props at build time rather than discovering them from a blank UI in production.',
      ],
      pitfalls: [
        'Mutating an array or object prop in place (e.g. props.list.sort() or props.user.name = "x"), which can appear to "work" sometimes because it also mutates the parent’s original object, causing confusing bugs elsewhere.',
        'Confusing a prop that is undefined, where the default applies, with one explicitly set to null or false, where it does not, leading to unexpected blank renders.',
        'Forgetting that children is just a regular prop and trying to invent a second, unrelated "children-like" prop instead of composing multiple named slots.',
        'Passing an entire object as a prop when the child only needs two fields from it, causing unnecessary re-renders whenever any unrelated field on that object changes.',
      ],
    },
    quiz: [
      {
        question: 'Why shouldn’t a child component mutate a prop it receives?',
        options: [
          'Because it breaks React’s assumptions about data ownership and can cause silent, inconsistent UI updates',
          'Because JavaScript throws a runtime error when you try',
          'Because props are stored as immutable frozen objects automatically',
          'Because it slows down the Virtual DOM diffing algorithm',
        ],
        answerIndex: 0,
        explanation:
          'React and its optimizations assume a prop reference implies unchanged contents; direct mutation violates that without producing any error.',
      },
      {
        question: 'What does the children prop actually contain?',
        options: [
          'Whatever was written between the component’s opening and closing JSX tags',
          'A list of all child components ever rendered by the app',
          'Only string content, never elements',
          'A reference to the component’s own state',
        ],
        answerIndex: 0,
        explanation:
          'children is simply the regular prop React assigns to hold nested JSX content passed between a component’s tags.',
      },
      {
        question: 'If a prop is explicitly passed as null, does its default parameter value apply?',
        options: [
          'No, default values only apply when the prop is missing or explicitly undefined',
          'Yes, null always triggers the default',
          'It depends on whether the component is a class or a function',
          'Only in strict mode',
        ],
        answerIndex: 0,
        explanation:
          'Default parameters in JavaScript only activate for undefined, so an explicit null is passed through as-is.',
      },
      {
        question: 'What is the correct pattern when a child needs to change data owned by its parent?',
        options: [
          'Call a callback function the parent passed down as a prop',
          'Mutate the prop directly and call forceUpdate',
          'Reassign the prop variable inside the child',
          'Use document.querySelector to update the DOM directly',
        ],
        answerIndex: 0,
        explanation:
          'The parent owns its state, so the child should request a change via a callback and let the parent decide how to update itself.',
      },
    ],
  },
  {
    id: 'm1-ch5',
    slug: 'state-management-basics-usestate-and-lifecycle',
    title: 'State Management Basics: useState Hook & Component Lifecycle',
    estMinutes: 25,
    overview: {
      summary:
        'The useState Hook is how a functional component holds onto values that change over time and re-renders itself whenever they do. Beyond the basic API, understanding that React batches multiple state updates together, that updater functions can safely receive the previous state, and how mount, update, and unmount conceptually map onto a component’s life is essential for writing correct, non-buggy interactive UIs.',
      objectives: [
        'Use the useState Hook to declare and update local component state.',
        'Explain why calling the state setter schedules a re-render rather than updating state synchronously.',
        'Use the functional updater form (prevState => newState) to avoid stale-state bugs.',
        'Describe React’s automatic batching of multiple state updates within an event handler.',
        'Map a component’s mount, update, and unmount stages to the render lifecycle conceptually.',
        'Predict how many times a component will re-render given a sequence of state updates.',
      ],
    },
    diagram: {
      title: 'Component Lifecycle with useState',
      ascii: `   MOUNT                  UPDATE                UNMOUNT
  --------                --------              ---------
  useState(init)           state setter          component
  runs once       ----->   called        ----->  removed
     |                        |                     |
     v                        v                     v
  first render           re-render with         final cleanup
  + DOM created            new state value        (effect cleanup
                                                    functions run)`,
      caption:
        'useState only reads its initial value on the very first render; after that, every render simply reads the current value React is holding onto for this component instance.',
    },
    concepts: {
      analogy:
        'Think of component state like a sticky note React keeps taped to the back of a specific component instance. On the first render, React writes your initial value on the note. Every time you call the setter function, you are not editing the note yourself — you are handing React a new note and asking it to swap it in, which is why React needs to re-run your component to show you what is written on the new note.',
      points: [
        'useState(initialValue) returns a pair: the current value and a setter function used to request a change.',
        'Calling the setter does not change the variable immediately in the current render; it schedules a new render where the new value will be read.',
        'The functional updater form (prev => prev + 1) guarantees you are operating on the latest pending value, not a stale one captured in a closure.',
        'React 18+ batches state updates automatically, even inside promises and timeouts, so several setter calls usually cause only one re-render.',
        'Mount is the first time a component’s function runs and its JSX is committed to the DOM; update is every subsequent re-render; unmount is when React removes it entirely.',
        'useState alone only manages the data; hooking into mount, update, and unmount moments for side effects is the job of useEffect.',
      ],
    },
    notes: {
      sections: [
        {
          heading: 'The useState API and the First-Render-Only Initial Value',
          body: `Calling const [value, setValue] = useState(initialValue) gives you a piece of state and a function to request changes to it, using array destructuring because the Hook returns exactly two things in a fixed order. The argument you pass in is only ever used on the component's very first render, when React has nothing stored yet for this state slot.

On every subsequent re-render, React ignores whatever you pass as the argument and simply returns the value it already has stored, which is why re-rendering with a literal like useState(0) does not "reset" anything. If computing the initial value is expensive, you can pass a function instead, useState(() => expensiveComputation()), so that computation only ever runs once, on mount, rather than being recalculated (and thrown away) on every render.`,
        },
        {
          heading: 'Why State Updates Are Not Synchronous',
          body: `Calling the setter function does not mutate a variable in place the way a normal JavaScript assignment would. Instead, it tells React "please schedule a re-render where this state slot holds this new value." The current render's local variable stays exactly what it was, which is why logging the state variable on the line right after calling the setter still shows the old value.

This indirection is intentional: by not updating anything synchronously, React is free to collect several requested updates, apply any batching optimizations, run the diffing algorithm once, and commit a single consistent DOM update, rather than re-rendering and repainting after every individual setter call.`,
        },
        {
          heading: 'Functional Updates and Batching',
          body: `A common bug looks like this: inside one event handler, setCount(count + 1) is called three times in a row expecting the count to go up by three. Because count is a value captured from that specific render's closure, all three calls read the exact same stale number, so the result only ever increases by one.

The fix is the functional updater form: setCount(prev => prev + 1). Instead of handing React a fixed number, you hand it a function that receives whatever the truly latest pending value is at the moment it actually applies the update, so calling it three times in a row correctly adds three. React 18 also extended automatic batching to cover this kind of grouping in more places than before — promises, timeouts, and native event listeners are now batched too, not just the React-attached synthetic event handlers that React 17 batched.`,
        },
        {
          heading: 'Mapping Mount / Update / Unmount Conceptually',
          body: `Mount is the moment a component's function body executes for the very first time for a given position in the tree, and the JSX it returns gets inserted into the real DOM for the first time. Update is every subsequent time that same component instance's function runs again, whether triggered by its own state changing or by a parent re-rendering and passing new props.

Unmount is when React removes that component instance from the tree entirely, for example when a conditional stops rendering it or the user navigates elsewhere. Any long-lived resource a component set up, such as a subscription, a timer, or an event listener, needs to be torn down at that exact moment, which is precisely the job useEffect's cleanup function exists to do.`,
        },
      ],
      comparisons: [
        {
          title: 'Updating State Multiple Times in One Handler',
          good: {
            lang: 'jsx',
            code: `function Counter() {
  const [count, setCount] = useState(0)

  const addThree = () => {
    setCount((prev) => prev + 1)
    setCount((prev) => prev + 1)
    setCount((prev) => prev + 1)
  }

  return (
    <button onClick={addThree} className="px-4 py-2 rounded-lg bg-purple-600 text-white">
      Count: {count}
    </button>
  )
}`,
          },
          bad: {
            lang: 'jsx',
            code: `function Counter() {
  const [count, setCount] = useState(0)

  const addThree = () => {
    setCount(count + 1)
    setCount(count + 1)
    setCount(count + 1)
  }

  return (
    <button onClick={addThree} className="px-4 py-2 rounded-lg bg-purple-600 text-white">
      Count: {count}
    </button>
  )
}`,
          },
          explanation:
            'Each setCount(count + 1) call in the bad version reads the same stale count captured by the closure, so the count only increases by one instead of three; the functional updater form always operates on the latest pending value.',
        },
      ],
    },
    examples: [
      {
        title: 'A Counter That Batches Correctly',
        lang: 'jsx',
        code: `function StepCounter() {
  const [count, setCount] = useState(0)

  const incrementByThree = () => {
    setCount((prev) => prev + 1)
    setCount((prev) => prev + 1)
    setCount((prev) => prev + 1)
  }

  return (
    <div className="p-4 rounded-xl bg-purple-50 space-y-3">
      <p className="text-lg font-semibold text-purple-900">Count: {count}</p>
      <button
        onClick={incrementByThree}
        className="px-4 py-2 rounded-lg bg-purple-600 text-white hover:bg-purple-700"
      >
        Add 3
      </button>
    </div>
  )
}`,
        description:
          'Using the functional updater form three times correctly adds three, and React batches the three calls into a single re-render.',
      },
      {
        title: 'Lazy Initial State for an Expensive Computation',
        lang: 'jsx',
        code: `function ReportViewer({ rawRows }) {
  const [summary, setSummary] = useState(() => computeExpensiveSummary(rawRows))

  return (
    <div className="p-4 rounded-xl bg-white shadow space-y-2">
      <h3 className="font-semibold">Report Summary</h3>
      <p className="text-sm text-gray-600">{summary.totalLabel}</p>
    </div>
  )
}`,
        description:
          'Passing a function to useState defers the expensive computeExpensiveSummary call so it only runs once on mount instead of on every re-render.',
      },
    ],
    comparisonTables: [
      {
        title: 'useState vs Class this.state',
        headers: ['Aspect', 'useState (Function Component)', 'this.state (Class Component)'],
        rows: [
          ['Declaration', 'One useState(x) call per independent value', 'A single object assigned in the constructor'],
          ['Updating', 'Setter replaces the value (merge object fields yourself)', 'setState shallow-merges the given object automatically'],
          ['Multiple values', 'Multiple useState calls, or one object with one call', 'All fields live on the one this.state object'],
          ['Batching', 'Automatic in effectively all contexts (React 18+)', 'Automatic mainly inside React-attached event handlers'],
        ],
      },
    ],
    tips: {
      proTips: [
        'Pass a function to useState (useState(() => expensiveInit())) instead of calling an expensive computation inline, so it only runs once on mount instead of on every render.',
        'Default to the functional updater form (prev => ...) whenever a new state value depends on the previous one — it is a habit that prevents an entire class of stale-closure bugs.',
        'Do not assume one setState call equals one re-render; React may batch several calls from the same event into a single render pass, so logging right after calling the setter is misleading.',
        'Split unrelated pieces of state into separate useState calls rather than one giant state object — it avoids manually merging fields on every update and can reduce unnecessary re-renders.',
      ],
      pitfalls: [
        'Expecting count to reflect its new value immediately after calling setCount(count + 1) in the very next line — it will not until the next render.',
        'Calling setCount(count + 1) multiple times in a row expecting multiple increments, when every call reads the same stale count from that render’s closure.',
        'Re-passing a different initial value to useState on every render and expecting it to reset the state — the initial argument is ignored after the first render.',
        'Forgetting that conditionally removing a component from the tree (e.g. with &&) truly unmounts it, resetting all of its internal useState values if it is rendered again later.',
      ],
    },
    quiz: [
      {
        question: 'When is the argument passed to useState actually used?',
        options: [
          'Only on the component’s very first render (mount)',
          'On every single render',
          'Only when the value passed is a primitive, not an object',
          'Only after the component unmounts and remounts',
        ],
        answerIndex: 0,
        explanation:
          'React ignores the initial argument on every render after the first, since it already has a stored value for that state slot.',
      },
      {
        question: 'What is wrong with calling setCount(count + 1) three times in the same event handler?',
        options: [
          'Each call closes over the same stale count value from that render, so the count only increases by 1, not 3',
          'React throws an error after the second call',
          'It causes three separate full page reloads',
          'Nothing is wrong; it always increases by 3',
        ],
        answerIndex: 0,
        explanation:
          'All three calls read the identical count value captured in that render’s closure, so only one net increment is effectively requested.',
      },
      {
        question: 'What guarantees a state update always operates on the latest pending value?',
        options: [
          'The functional updater form, e.g. setCount(prev => prev + 1)',
          'Calling the setter inside a setTimeout',
          'Declaring the state variable with let instead of const',
          'Wrapping the component in React.memo',
        ],
        answerIndex: 0,
        explanation:
          'The functional updater receives whatever the true latest pending value is at the moment React applies it, avoiding stale closures entirely.',
      },
      {
        question: 'What happens to a component’s useState values when it unmounts and is later remounted?',
        options: [
          'They reset to the initial value; state does not persist across an unmount/remount cycle',
          'They are automatically restored from the last time it was mounted',
          'They are saved to localStorage by default',
          'Only object-based state resets; primitive state persists',
        ],
        answerIndex: 0,
        explanation:
          'Unmounting destroys the component instance and everything React was tracking for it, so a fresh mount starts from the initial value again.',
      },
    ],
  },
]
