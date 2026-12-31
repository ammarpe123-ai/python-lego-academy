# Repository audit, architecture decision, and Level 2 milestone

Date: 2026-12-30 · Branch: `feature/level0-curriculum-runtime-repair` · Audited commit: `1cfb9001afde576589fff6693f2a044c74ac62ec`

This report is based on the actual checkout at the pushed commit, the GitHub branch and pull-request state, and commands run in this environment. It is not based on README claims alone.

## 1. GitHub state

| Item | Verified state |
| --- | --- |
| Repository | `https://github.com/ammarpe123-ai/python-lego-academy` |
| Branch | `feature/level0-curriculum-runtime-repair` |
| Local HEAD at audit start | `1cfb9001afde576589fff6693f2a044c74ac62ec` |
| Remote branch SHA | `1cfb9001afde576589fff6693f2a044c74ac62ec` |
| Pull request | `#1`, open, `Build a beginner-first seven-level Python path` |
| PR CI | `verify` check passed |
| Divergence before push | Local was 4 commits ahead of `origin`; remote had no additional commits |
| Force push | Not used |

The local checkout and the remote branch were the same commit at the start of this audit. All findings below were checked against that source, not only against prose documentation.

## 2. Actual inventory

### Curriculum

| Item | Count | State |
| --- | ---: | --- |
| Books in roadmap | 12 | Defined |
| Levels | 7 | Defined with prerequisites, gates, revision guidance |
| Books with authored lessons | 4 | Books 1-3 complete in content; Book 4 partial |
| Authored lessons | 23 | 7 Level 0 + 7 Level 1 + 4 Level 2 + 5 Level 3 |
| Graded exercises | 156 | All authored lessons have eight exercises |
| Independent exercises | 27 | At least one per authored lesson |
| Outline books | 8 | Books 5-12; Book 4 has one remaining outlined chapter |

Exercise types across the 23 authored lessons:

| Type | Count |
| --- | ---: |
| `multiple-choice` | 32 |
| `predict-output` | 23 |
| `short-answer` | 35 |
| `code` | 43 |
| `debug` | 23 |

Level distribution:

| Level | Books | Authored books | Lessons | Exercises | Language state |
| ---: | ---: | ---: | ---: | ---: | --- |
| 0 | 1 | 1 | 7 | 43 | Persian |
| 1 | 1 | 1 | 7 | 44 | English |
| 2 | 1 | 1 | 4 | 29 | Persian |
| 3 | 2 | 1 (partial) | 5 | 40 | Persian |
| 4 | 2 | 0 | 0 | 0 | Outline |
| 5 | 2 | 0 | 0 | 0 | Outline |
| 6 | 3 | 0 | 0 | 0 | Outline |

### Routes and pages

All routes are lazy-loaded under one shared `Layout`:

```text
/
/curriculum
/books/:bookId
/lessons/:lessonId
/lab
/progress
/about
* (NotFound)
```

Implemented page-level behavior includes curriculum filtering, book/chapter views, lesson stages, exercise checking, lab execution, progress dashboards, achievements, and Persian/English content-direction handling.

### Runtime

- Pyodide `0.27.7`, pinned in `src/workers/pyodide.worker.ts`.
- Loaded from jsDelivr only when needed, inside a dedicated Web Worker.
- 90-second load timeout, 15-second default run timeout, queued runs, cancel, retry, fresh namespace per run, blocked `input()`, traceback cleaning, and expression echo.
- Exercise code/debug checks execute real `assert` statements; predict-output checks compare against real execution.
- This is client-side execution, not a security sandbox. Hidden tests ship to the client.

### Persistence and progress

- `localStorage` key `python-bricks.progress.v1`.
- Storage probing, in-memory fallback, quota/failure notices, schema versioning, sanitisation, and corrupt-data recovery.
- Reading, practice, and mastery are separate. Mastery is recomputed from every exercise pass.
- No accounts, sync, export, or import.

### Tests and build

- 11 Vitest files and 111 tests at the audited milestone.
- Content tests execute every authored example, predict-output program, and code/debug solution with `python3` in a temporary directory.
- Starter-code tests require every starter to fail before learner repair.
- Build is TypeScript strict + Vite production build.
- Base-path build is supported through `BASE_PATH`.

## 3. Prioritized findings

### High: Level 1 is still English while the product is Persian-first

- Evidence: `src/data/lessons/pythonCore.ts`; `src/data/lessons/fa/index.ts` has translations only for the seven Level 0 lessons; `src/tests/persian.test.ts` explicitly asserts Level 1 remains English.
- Impact: a Persian learner completes Level 0 and then meets seven consecutive English lessons. The UI labels the language honestly, but the core learning promise is only half delivered.
- Recommended solution: translate the seven Level 1 lessons into Persian as one coherent milestone, preserving code and tests. Do not use machine translation without review. Acceptance: every Level 1 lesson has `contentLocale: 'fa'`, Persian objectives/summary/stages/exercises, and no remaining `hasPersianContent` false result for the level.

### High: Levels 2-6 are mostly roadmap, not curriculum

- Evidence: `src/data/curriculum.ts`; all four Level 2 chapters have a lesson, and Level 3 has its first five lessons. Levels 4-6 have zero authored lessons.
- Impact: the 12-book map can look more complete than the learning experience is. The UI now labels outlines, but the continuous authored path now reaches the first five Level 3 lessons, then stops.
- Recommended solution: complete Level 3 as one coherent unit before starting Level 4. Each lesson must include objectives, prerequisites, explanation, examples, misconceptions, walkthrough, five exercise types, independent practice, and Python-executed checks. Acceptance: all five Book 4 chapters with authored lessons, a concurrency/typing capstone, and tests.

### Medium: two content-authoring mechanisms create drift risk

- Evidence: Level 0 uses English source lessons plus Persian overlay in `src/data/lessons/fa/apply.ts`; the Level 2 lessons are authored directly in Persian in `src/data/lessons/objectOriented.ts` and `src/data/lessons/composition.ts`.
- Impact: future authors must know which mechanism applies; a changed English source can invalidate a Persian overlay, and block counts must match exactly.
- Recommended solution: keep the overlay for existing Level 0 content, but make direct Persian authoring the default for all new content. Add a documented content-locale policy and tests that assert each new lesson's language directly. A later migration can remove the overlay if the duplication cost becomes material.

### Medium: no offline app shell and no self-hosted runtime

- Evidence: `index.html` loads Vazirmatn from jsDelivr; `src/workers/pyodide.worker.ts` imports Pyodide from jsDelivr; `docs/LIMITATIONS.md` states there is no service worker.
- Impact: the app is not installable and cannot run the lab after a cold load without network. The Python runtime is a 10-15 MB dependency.
- Recommended solution: do not add a service worker before the content path is stronger. When offline becomes a priority, cache the app shell and font with a small service worker and treat Pyodide as an explicit online-only dependency, or self-host the runtime and document cache invalidation.

### Medium: automated browser, accessibility, and visual regression coverage is absent

- Evidence: tests are Node/Vitest logic and content tests; `docs/LIMITATIONS.md` records no formal WCAG audit, no screen-reader testing, and no end-to-end browser test in CI.
- Impact: layout, focus order, keyboard interaction, and runtime behavior can regress without a failing test. Manual Chromium checks found no overflow, but they are not continuous coverage.
- Recommended solution: add a lightweight Playwright suite only when the dependency cost is accepted; cover the main routes, lesson tab keyboard flow, exercise pass path, lab execution, and storage fallback. Keep content execution tests as the primary correctness gate.

### Medium: no lint or static style gate

- Evidence: `package.json` has typecheck, test, build, and check, but no lint script or configuration.
- Impact: unused imports, accidental `any`, and inconsistent React patterns depend on TypeScript and review.
- Recommended solution: add a minimal ESLint configuration later if the team accepts the dependency and maintenance cost; do not add a large preset now.

### Low: client-side grading is inspectable and not an exam system

- Evidence: exercise tests are bundled; `docs/LIMITATIONS.md` documents this.
- Impact: a determined learner can read hidden checks. This is acceptable for a learning product, but it must not be presented as proctoring or certification.
- Recommended solution: keep the honest limitation; do not add server-side grading without a product decision and backend cost.

### Low: progress is local and has no export/import

- Evidence: `src/lib/progress.ts` and `src/lib/storage.ts`.
- Impact: clearing site data loses progress; switching devices does not transfer it.
- Recommended solution: add a versioned JSON export/import in a later milestone; this is lower value than content and can remain backend-free.

### Low: the main route shell still ships a large shared chunk

- Evidence: production build reported roughly 200 kB main and 325 kB shared chunks before this milestone; route pages are lazy and Pyodide is lazy.
- Impact: initial load is acceptable for a content site but not optimal on slow mobile networks.
- Recommended solution: measure with Lighthouse before changing architecture. If needed, split analytics/content metadata from page shells and defer noncritical UI.

## 4. Architecture decision

### Selected architecture

Keep the current static SPA architecture:

- React 18 + TypeScript strict + Vite.
- HashRouter for GitHub Pages deep links.
- Typed content modules as the source of truth.
- Direct Persian authoring for new lessons; legacy Persian overlay remains for Level 0.
- Real Pyodide execution in a Web Worker, lazy-loaded and cancellable.
- Local-only progress with explicit fallback behavior.
- No backend, CMS, accounts, analytics, or new runtime dependency in this milestone.

### Alternatives considered

| Alternative | Decision | Reason |
| --- | --- | --- |
| Backend CMS or database | Rejected | Adds hosting, auth, migration, and privacy cost without improving the core learning loop. |
| MDX or runtime markdown | Rejected for now | The typed block model already supports RTL, code, tables, callouts, and executable content tests. A parser adds dependency and validation complexity. |
| PWA/offline first immediately | Deferred | Pyodide is a large CDN dependency; offline requires self-hosting and cache strategy. Content quality has higher learner value now. |
| Machine-translated Level 1 | Rejected | Persian pedagogical prose needs review; a mixed or unnatural translation would damage trust. |
| Server-side grading | Rejected | Contradicts the static/privacy model and adds backend cost; client-side checks are sufficient for practice. |

### Content policy

1. New lessons are authored directly in Persian and set `contentLocale: 'fa'`.
2. Code identifiers, tracebacks, and Python source remain English and LTR.
3. Legacy Level 0 overlay translations remain valid; changes to English source must update the overlay and its tests.
4. A book with only some chapters authored must keep empty chapters visibly planned. The UI must not imply that the whole book is complete.
5. Every new lesson must pass the shared content schema tests and the Python execution tests before it is counted as authored.

## 5. Staged roadmap and acceptance criteria

### Milestone 1: Level 2 first complete lesson (delivered in this pass)

- One directly Persian lesson: classes, instances, `self`, `__init__`, instance state, invariants.
- Five exercise types, independent code exercise, executable tests, real starter failures.
- Curriculum link, book/chapter metadata, progress/level availability, tests, and honest docs.
- Acceptance: `npm run check` passes; the lesson appears under Book 3; no English prose in the lesson; code examples and tests run with `python3`.

### Milestone 2: Complete Level 2

- Author the remaining three Level 2 chapters: composition/inheritance, the Python data model, dataclasses/design.
- Add a tested domain-model capstone with explicit invariants.
- Acceptance: four authored lessons with five exercise types each; Level 2 gate can be completed; no outline chapter remains in Book 3; all content tests and browser route checks pass.

### Milestone 3: Persian Level 1

- Translate all seven Level 1 lessons into reviewed Persian without changing executable code or exercise IDs.
- Acceptance: every Level 1 lesson is `fa`; no English UI label remains on the Level 1 path; tests prove Persian coverage and all Python content still executes.

### Milestone 4: Level 3 and beyond

- Author Level 3 in coherent chapters: iterators/generators, decorators/context managers, typing/protocols, complexity.
- Do not start a later level until the preceding level has a complete tested unit.

### Milestone 5: quality and delivery

- Add a minimal browser regression suite if dependency cost is accepted.
- Add progress export/import.
- Add optional offline app-shell caching; keep Pyodide online-only unless self-hosted.
- Add lint only after the team accepts its maintenance cost.

## 6. Unverified boundaries

- No physical-device, Firefox, or Safari testing.
- No screen-reader or independent WCAG 2.2 audit.
- No Lighthouse or slow-network measurement.
- No deployed GitHub Pages verification; only base-path build and local Chromium checks.
- No automated visual regression suite.
- Translation quality requires human review.

## 7. Milestone result recorded after this audit

All four Level 2 lessons and the first five Level 3 lessons were added as direct Persian lessons. Current counts are 23 authored lessons and 156 exercises. Level 2 is complete in content; Level 3 has five authored lessons. The rest of this report's roadmap remains open, and no later level is claimed complete.

## 8. Post-audit browser and build verification

These checks were run against the actual local checkout after the lesson and copy changes. They supplement, but do not replace, the automated Vitest suite.

| Check | Command or method | Verified result |
| --- | --- | --- |
| TypeScript, unit tests, production build | `npm run check` | Typecheck passed; 15 test files and 143 tests passed; Vite build succeeded with a 654.7 kB main-content chunk warning |
| GitHub Pages base path | `BASE_PATH=/python-lego-academy/ npm run build` | Build succeeded; emitted asset URLs begin with `/python-lego-academy/` |
| Route smoke test | Headless Chromium against home, curriculum, lab, progress, about, the two authored books, the data-model, dataclass, generator, decorator, context-manager, typing, and async lessons, and an unknown route (15 routes) | Every route rendered one visible `<h1>` and the expected Persian document title; the unknown route rendered the Persian not-found page |
| Real runtime exercises | Chromium UI, fill the generator pipeline, decorator `count_calls`, context-manager `combine_files`, typing `last_item`, typing notification-system, and async service-checker exercises with their reference solutions, then click **اجرای بررسی‌ها** | Pyodide passed all six; each showed **پاس‌شده**, and the generator lesson showed `۱ از ۸` exercises passed |
| RTL keyboard navigation | Chromium DevTools Protocol, focus the first stage tab of the data-model, decorator, typing, and async lessons and dispatch `ArrowLeft` | Focus and `aria-selected` moved to the next stage (`analyze`), and exactly one panel became visible |
| Responsive overflow | Chromium DevTools Protocol at `390 × 844` for all 15 routes, plus lessons at `1280 × 900` | No horizontal overflow (`scrollWidth` equal to viewport width on mobile); lessons had eight exercise cards and LTR code blocks |
| Basic accessibility DOM checks | Chromium DevTools Protocol on all 15 routes | Exactly one visible `<h1>` per route; `dir="rtl"`; no visible unnamed buttons or links; no unlabeled visible inputs or textareas |

### Content correction made during this pass

The first draft of the Level 2 lesson described `self` as a name that is not optional. Python treats `self` as a naming convention, not a keyword; the first parameter is required, but its name can be different. The lesson and its common-mistakes section now say this explicitly. The BrickStack code exercise now also asserts that an empty color raises `ValueError`, so a learner cannot pass by implementing only the happy path.

### Still not verified

- Physical iOS or Android devices, Firefox, and Safari.
- Screen-reader output or an independent WCAG 2.2 audit.
- Lighthouse or slow-network measurements.
- The deployed GitHub Pages site; only the base-path production build and local Chromium checks were run.
- Automated visual regression or a committed end-to-end browser suite.
