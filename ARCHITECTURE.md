# Architecture

## Goals and constraints

PYTHON BRICKS must:

- teach a complete initial Python slice, not merely display a curriculum;
- run on GitHub Pages with no server, account, or database;
- execute learner code in the browser;
- stay usable on a phone and with a keyboard;
- keep reading progress separate from demonstrated mastery;
- remain honest about what is authored, what is planned, and what the browser runtime cannot do.

These constraints rule out a backend, server-side execution, authentication, and server-rendered pages. They also make bundle size and first-load behaviour architectural concerns, not polish.

## Stack decision

**Vite + React + TypeScript**, with React Router's `HashRouter`.

Why this stack:

- **Static by construction.** `vite build` produces plain HTML, CSS, JS, and a worker asset. GitHub Pages can serve it directly.
- **Small, explicit data model.** Lesson content is typed data, not MDX or a CMS. TypeScript catches broken lesson links and missing exercise fields before deployment.
- **Hash routing.** GitHub Pages project sites do not rewrite unknown paths to `index.html`. `HashRouter` keeps deep links working with no 404 fallback, no custom 404 page, and no base-path surprises.
- **One language across UI, content, and tests.** Vitest can test curriculum integrity, progress transitions, and exercise validation without a second toolchain.
- **No state library.** Progress is a single serialisable object. A React context plus pure reducer-style functions is enough; Redux or Zustand would add surface area without solving a real problem here.

Rejected alternatives:

- **Next.js or another SSR framework:** adds a server/runtime model the product does not need and complicates static hosting.
- **Plain HTML/JS per lesson:** would duplicate navigation, progress, and exercise logic across dozens of pages.
- **MDX pipeline:** convenient for prose, weak for graded exercises and cross-lesson validation. Typed data gives stronger guarantees for this use case.

## Routes and rendering

The app is a single-page application using `HashRouter`:

| Route | Component | Notes |
| --- | --- | --- |
| `#/` | `Home` | Next lesson and learning loop |
| `#/curriculum` | `Curriculum` | All 12 books, authored and outline states |
| `#/books/:bookId` | `BookPage` | Chapters and published lessons |
| `#/lessons/:lessonId` | `LessonPage` | Four stages plus exercises |
| `#/lab` | `Lab` | Standalone editor and runtime |
| `#/progress` | `ProgressPage` | Book stats, skills, achievements |
| `#/about` | `About` | Scope, limits, independence |
| `*` | `NotFound` | Unknown route fallback |

`Layout` owns the header, mobile menu, storage notice, footer, and scroll restoration. The skip link targets `#main`, which is the `<main>` landmark on every page.

## Content model

`src/types.ts` defines the content contracts:

- `Book` has a number, level, status (`authored` or `outline`), skills, and chapters.
- `Chapter` lists `lessonIds`; an empty list means the chapter is planned.
- `Lesson` has objectives, prerequisites, skills, four stage sections, three perspectives, examples, and exercises.
- `Block` is a discriminated union: paragraphs, headings, lists, callouts, code, output, tables, and numbered steps.
- `Exercise` is a discriminated union: `multiple-choice`, `predict-output`, `short-answer`, `code`, and `debug`.

`src/data/curriculum.ts` is the single source of truth for the roadmap, including each book’s `levelId`. `src/data/levels.ts` defines the seven levels, their prerequisites, gates, and revision guidance. `src/data/lessons/index.ts` merges authored lesson bodies with their teaching guides and extra practice, then verifies that every published lesson maps to a real book and chapter. Curriculum tests assert the reverse link as well.

Status is data, not decoration. Book 3 now exposes all four authored lessons. Book 4 is `authored` and exposes its first three lessons across two chapters; its empty chapters are still labelled as planned. Books 5-12 are `outline`; the UI does not invent lesson links.

## Learning state machine

Progress is stored as one versioned object:

```ts
type ProgressState = {
  version: 1;
  lessons: Record<string, LessonProgress>;
  createdAt: string;
  updatedAt: string;
};

type LessonProgress = {
  stages: Stage[];
  attempts: Record<string, number>;
  passed: Record<string, boolean>;
  readingComplete: boolean;
  mastery: boolean;
  lastOpenedAt?: string;
  masteredAt?: string;
};
```

Rules:

1. `openLesson` records `lastOpenedAt` and creates an empty progress record. It never adds a stage or mastery.
2. `markStageComplete` adds a stage idempotently. When all four stages are present, `readingComplete` becomes true.
3. `recordExerciseAttempt` increments the attempt counter for one exercise. A pass sets `passed[id] = true` and never removes it.
4. `mastery` becomes true only when every exercise id in the lesson is present in `passed` and the lesson has at least one exercise.
5. `getLessonStatus` derives `not-started`, `reading`, `practiced`, or `mastered`. A failed attempt counts as practice; it does not count as a pass.
6. `sanitiseProgress` rebuilds state from unknown input, dropping invalid stages, negative or non-numeric attempts, and non-true passes. It derives `readingComplete` from the stored stages.
7. Lesson status and statistics derive mastery from the lesson's exercise IDs instead of trusting the cached `mastery` flag, so stale or edited storage cannot award mastery.

The provider writes to `localStorage` after every state change. It never blocks rendering on storage availability.

## Storage and failure handling

`src/lib/storage.ts` detects `window.localStorage` by attempting a real write/remove probe, not by checking for the property alone. Browsers can expose `localStorage` while throwing on access (private mode, blocked storage, quota policies).

Three outcomes are supported:

- **Available:** progress persists across reloads on this origin and browser.
- **Unavailable:** the app runs with an in-memory store for the current tab and shows a dismissible notice.
- **Write failure:** progress stays in memory for the tab, and the UI reports that it could not be saved.

Corrupt JSON or an unknown schema version resets to empty state and shows a recovery notice instead of crashing. The app never silently pretends that progress was saved.

## Python runtime architecture

`src/lib/pythonRuntime.ts` is a singleton client around `src/workers/pyodide.worker.ts`.

- The worker loads Pyodide 0.27.7 from jsDelivr on first use. The CDN URL is pinned; there is no unversioned "latest" dependency.
- Requests are correlated by id. The caller chooses a 12-second timeout for exercise checks or 15 seconds for the lab.
- On timeout, the worker is terminated. Terminating a Web Worker is the only reliable way to stop synchronous Python that is stuck in a tight loop.
- The next run creates a fresh worker and reloads Pyodide. This is slower but correct.
- Stdout and stderr are captured through Pyodide's `setStdout`/`setStderr` batched callbacks and returned with the result.
- The client exposes `ensure`, `run`, `retry`, and `dispose`; React consumes it through `usePythonRuntime`.

The worker protocol is intentionally small:

```ts
type Request =
  | { type: 'init' }
  | { type: 'run'; id: number; code: string };

type Response =
  | { type: 'status'; status: 'loading' }
  | { type: 'ready' }
  | { type: 'init-error'; error: string }
  | { type: 'run-result'; id: number; ok: boolean; stdout: string; stderr: string;
      error?: string; durationMs: number };
```

No learner code is sent to a server. There is no server to send it to.

## Exercise validation

All exercise types validate locally:

- **Multiple choice:** compare the selected index.
- **Predict output:** normalise trailing whitespace and compare the full output, not a substring.
- **Short answer:** normalise case, surrounding whitespace, internal whitespace, and trailing punctuation, then compare against an explicit accepted-answer list.
- **Code and debug:** run a generated validation program in the worker.

The validation program:

1. executes the learner's source in a fresh namespace;
2. executes the exercise's hidden `tests` in the same namespace;
3. prints a unique marker (`__PB_RESULT__:<token>:PASS` or `FAIL`);
4. the client strips the marker before showing output.

A code exercise passes only when all of the following hold:

- the run completed without a timeout or runtime error;
- the tests marker is `PASS`;
- if `expectedOutput` is defined, normalised visible stdout matches it.

Source text is never compared to a model answer, so learners can solve a problem in more than one way. Solutions are shown only after two recorded attempts or an actual pass.

## Analytics and achievements

`src/lib/analytics.ts` derives all statistics from progress and content:

- book completion counts authored lessons only;
- skill totals count exercises for each skill a lesson teaches, so a lesson with two skills contributes to both;
- achievements require reading completion, exercise passes, code passes, or mastered lesson counts.

There is no hidden event tracking. Opening a lesson cannot earn an achievement.

## Accessibility and responsive design

- Semantic landmarks: header, nav, main, footer.
- Skip link to the main content.
- Stage selector follows the ARIA tabs pattern with roving tab index, arrow keys, Home, and End.
- Exercise options use native radio inputs; text inputs and textareas have labels.
- Feedback uses `role="status"` or `role="alert"` and does not rely on colour alone.
- Visible `:focus-visible` outlines on all interactive elements.
- `prefers-reduced-motion` disables transitions and smooth scrolling.
- Mobile layout tested at 390 x 844: stacked hero, full-width controls, collapsible menu, horizontally scrollable code blocks.
- The mobile menu closes on route change and on Escape.

## Build and deployment

- `BASE_PATH` controls Vite's `base` setting. The GitHub Pages workflow sets it to `/<repository-name>/`.
- `HashRouter` keeps routes inside the fragment, so no server rewrite is required.
- The worker is emitted as a separate asset. Its Pyodide CDN URL is absolute and version-pinned.
- The workflow runs `npm ci`, tests, a production build, then uploads `dist/` as a Pages artifact.
- A production build is checked with `BASE_PATH=/python-lego-academy/` to verify asset URLs.

## Testing strategy

The test suite has two layers:

1. **Pure logic tests** in Node: progress transitions, exercise validation, curriculum integrity, seven-level gating, assessment scoring, runtime lifecycle, analytics, and storage failure modes.
2. **Content execution tests**: every authored example and exercise solution is executed with `python3`, with assertions and expected stdout checked. This catches lesson code that is syntactically valid but wrong.

The Python content suite skips if `python3` is unavailable, so `npm test` still works in a minimal Node-only environment. CI uses `ubuntu-latest`, which provides Python.

## Trade-offs and future work

- **Content depth over breadth.** Three complete books plus the first three Level 3 lessons (21 lessons, 140 exercises) are more useful than 12 empty books. Levels 3-6 still need substantial lesson authoring and tests.
- **Seven levels are a navigation contract, not a completion claim.** The level map derives availability from authored lessons, so an outlined level cannot appear complete.
- **Runtime cost.** Pyodide is roughly 10-15 MB on first load. It is loaded lazily and only when a learner runs code. A future release could self-host the runtime for offline use, at the cost of repository size and cache management.
- **No package installer UI.** The base runtime includes the standard library. Allowing arbitrary package installation would increase load time, failure modes, and security surface. It is deliberately out of scope.
- **No accounts or sync.** Progress is per browser. Export/import could be added later without a backend.
- **No server-side grading.** This is a privacy feature and a limitation: a determined learner can read exercise tests in the client bundle. The product optimises for learning, not cheating resistance.
- **Hash routes.** Cleaner URLs would require a 404 fallback or server rewrites. Hash routes are the reliable static choice.
