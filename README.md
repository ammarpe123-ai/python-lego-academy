# PYTHON BRICKS

**Build Your Mind. Brick by Brick.**

PYTHON BRICKS is a mobile-first, static Python learning platform. It runs entirely in the browser: no account, no backend, no analytics, and no code sent to a server.

The visual language is modular construction: stacked bricks, labelled stages, and a Python-blue/yellow palette on deep navy. It is inspired by construction toys only at the conceptual level. It contains no LEGO marks, assets, or trade dress and is not affiliated with the LEGO Group.

## What is actually built

This release is an honest initial slice, not a claim that twelve books are finished.

| Area | State |
| --- | --- |
| 12-book roadmap | Complete map with chapters and skills |
| Books with authored lessons | Books 1-3 complete in content; Book 4 starts with five complete lessons |
| Authored lessons | 23 complete lessons across Levels 0, 1, 2, and the first five Level 3 lessons |
| Graded exercises | 156 exercises with hints, solutions, and explanations |
| Browser Python runtime | Pyodide in a Web Worker, pinned to v0.27.7 |
| Progress | Local-only, per-browser progress with reading/mastery separation |
| Seven-level map | Levels 0-6 with prerequisites, mastery gates, and revision guidance |
| Book 3 | All four lessons authored |
| Book 4 | First five lessons authored; the final chapter is clearly marked as planned |
| Books 5-12 | Chapter outlines only; lessons are clearly marked as planned |

Every authored lesson includes objectives, prerequisites, the four-stage learning loop, an analogy, defined key terms, a line-by-line walkthrough, worked examples, common mistakes, a recap, next steps, official references, graded exercises, and beginner/intermediate/advanced perspectives.

## Features

- **Seven-level, 12-book curriculum map** with prerequisites, mastery gates, and authored/outline status shown explicitly.
- **A genuine Level 0 path** that defines every term and avoids CPython internals in the beginner sequence.
- **UNDERSTAND -> ANALYZE -> BUILD -> VERIFY** lesson flow.
- **Graded exercises**: multiple choice with misconception feedback, predict-output with a real execution comparison, short answer, code writing, and debugging.
- **Independent practice and a debugging repair** in every authored lesson.
- **Progressive hints** and a solution that unlocks after real attempts or a pass.
- **Real Python execution** in the browser through Pyodide and a Web Worker, with expression echo, cancellation, timeouts, and clear loading/error states.
- **Meaningful code checks**: output comparison and real `assert` statements, not string matching of source code.
- **Local progress** with safe handling of unavailable or full `localStorage`.
- **Reading and mastery are separate**: opening a lesson awards nothing. Mastery requires every exercise in the lesson to pass.
- **Skill map and achievements** derived from actual progress.
- **Responsive, keyboard-operable UI** with skip link, ARIA tabs, visible focus states, and reduced-motion support.
- **Hash-based routing** so GitHub Pages project sites need no server rewrite rules.

## Quick start

Requirements: Node.js 20+ and npm. The Python content tests use `python3` when available and skip cleanly when it is not.

```bash
npm ci
npm run dev        # local development server
npm run typecheck  # TypeScript, no emit
npm test           # Vitest unit and content tests
npm run build      # typecheck + production build into dist/
npm run preview    # preview the production build
```

`npm run check` runs typecheck, tests, and build in sequence.

## Routes

| Route | Purpose |
| --- | --- |
| `#/` | Home and learning-loop explanation |
| `#/curriculum` | 12-book roadmap |
| `#/books/:bookId` | Book detail and chapter list |
| `#/lessons/:lessonId` | Lesson with four stages and exercises |
| `#/lab` | Standalone Python Lab |
| `#/progress` | Local progress, skills, and achievements |
| `#/about` | Scope, limitations, and independence notice |

## GitHub Pages deployment

The workflow at `.github/workflows/deploy.yml` builds and deploys on every push to `main`.

1. Push the repository to GitHub.
2. In **Settings -> Pages**, set **Source** to **GitHub Actions**.
3. Push to `main` or run the workflow manually.

The workflow sets `BASE_PATH=/<repository-name>/` so Vite emits correct asset URLs for a project site. For a user or organisation site served at the domain root, build with `BASE_PATH=/`.

The app uses `HashRouter`, so deep links such as `#/lessons/control-flow` work on GitHub Pages without a 404 fallback.

This README does not claim a verified live deployment. Confirm the workflow result and open the Pages URL before describing the site as deployed.

## Project structure

```text
.
├── .github/workflows/deploy.yml   GitHub Pages build and deploy
├── docs/
│   ├── CURRICULUM.md              Full roadmap and authoring status
│   └── LIMITATIONS.md             Runtime, security, storage, and content limits
├── public/favicon.svg
├── src/
│   ├── components/                Layout, lesson blocks, exercises, runtime status
│   ├── data/
│   │   ├── curriculum.ts            12-book map
│   │   └── lessons/               Authored lesson content
│   ├── lib/
│   │   ├── analytics.ts           Skills and achievements
│   │   ├── exercises.ts           Validation and check-program generation
│   │   ├── progress.ts            Progress state machine and persistence
│   │   ├── pythonRuntime.ts       Worker-backed runtime client
│   │   └── storage.ts             Safe localStorage detection and fallback
│   ├── pages/                     Route-level screens
│   ├── tests/                     Vitest suites, including Python content checks
│   ├── workers/pyodide.worker.ts  Pyodide loader and executor
│   └── styles/global.css          Design system and responsive layout
├── ARCHITECTURE.md
├── CONTENT_LICENSES.md
├── SOURCES.md
└── vite.config.ts
```

## Mastery model

A lesson has four reading stages: Understand, Analyze, Build, and Verify.

- **Not started**: no stage and no attempt.
- **Reading**: at least one stage marked complete, but not all four.
- **Practiced**: at least one exercise attempted or passed, but not all passed.
- **Reading complete**: all four stages marked complete.
- **Mastered**: every exercise in the lesson has passed at least once.

Opening a lesson records only `lastOpenedAt`. It never awards a stage or mastery. A failed attempt is still recorded as practice. Passing is sticky: a later failed retry does not revoke a pass.

## Browser Python runtime

The runtime is Pyodide 0.27.7, loaded from jsDelivr on first use and executed in a dedicated Web Worker. Exercise checks stop after 12 seconds and Lab runs after 15 seconds; the worker is terminated on timeout or when the learner cancels, and the next run reloads the runtime. Each run starts with a fresh namespace, so variables do not leak between runs. `input()` is blocked with a clear message rather than hanging the worker.

The runtime is **not** a security sandbox. WebAssembly isolates Python from the host system, but code still runs in your browser under the page origin and can use browser APIs exposed by the runtime. Run only code you trust. See [docs/LIMITATIONS.md](docs/LIMITATIONS.md).

## Testing

- `src/tests/progress.test.ts` covers stage completion, attempt tracking, mastery, reset, corrupt data, and save failures.
- `src/tests/exercises.test.ts` covers normalisation, every exercise type, validation markers, output matching, timeouts, and runtime errors.
- `src/tests/curriculum.test.ts` checks the 12-book map, seven-level assignments, lesson/chapter links, required teaching fields, exercise structure, official references, prerequisite order, and beginner-content policy.
- `src/tests/levels.test.ts` checks level availability, prerequisite locking, mastery gates, recommendations, and honest `unavailable` states.
- `src/tests/assessment.test.ts` checks per-exercise scoring, the 100% mastery gate, type coverage, independent practice, and revision advice.
- `src/tests/composition.test.ts` checks the Level 2 composition lesson's registration, eight exercises, source tables, references, concept/output grading, hidden inventory edge cases, and RTL/LTR rendering.
- `src/tests/advancedLessons.test.ts` covers the data model, dataclass, and generator lessons: registration, eight exercises, source tables/references, grading, hidden edge cases, lazy/validation regressions, and RTL/LTR rendering.
- `src/tests/level3Lessons.test.ts` covers decorators and context managers: navigation order, eight exercises each, rubrics, grading, hidden edge cases, flawed-implementation rejection, and RTL/LTR rendering.
- `src/tests/level3TypingAsync.test.ts` covers typing/protocols and concurrency/async I/O: registration, navigation, eight exercises each, rubrics, grading, hidden edge cases, flawed implementations, and RTL/LTR rendering.
- `src/tests/runtime.test.ts` checks load-once behaviour, queued runs, timeouts, cancellation, initialisation errors, disposal, and traceback cleanup.
- `src/tests/analytics.test.ts` checks book/skill statistics and that achievements cannot be earned by opening lessons.
- `src/tests/storage.test.ts` checks safe fallback behaviour and corrupt progress recovery.
- `src/tests/pythonContent.test.ts` executes every authored example, predict-output program, and code/debug solution with `python3` in an isolated temporary directory, and verifies expected output.

## Documentation

- [ARCHITECTURE.md](ARCHITECTURE.md): decisions, data flow, runtime protocol, and trade-offs.
- [docs/LEVELS.md](docs/LEVELS.md): the seven levels, their gates, and exactly what is authored.
- [docs/CURRICULUM.md](docs/CURRICULUM.md): all 12 books, chapter outlines, and authored lesson list.
- [docs/CURRICULUM_MASTER_ROADMAP.md](docs/CURRICULUM_MASTER_ROADMAP.md): long-term planning reference; roadmap titles are not authored-lesson claims.
- [docs/LIMITATIONS.md](docs/LIMITATIONS.md): runtime, security, storage, accessibility, and content limits.
- [SOURCES.md](SOURCES.md): official references and attribution status.
- [CONTENT_LICENSES.md](CONTENT_LICENSES.md): content and code licensing.

## Licensing

Application source code is MIT licensed. Original lesson prose, exercises, and lesson code examples are CC BY 4.0. See [CONTENT_LICENSES.md](CONTENT_LICENSES.md).

Python is a trademark of the Python Software Foundation. This project is independent and is not affiliated with the LEGO Group.
