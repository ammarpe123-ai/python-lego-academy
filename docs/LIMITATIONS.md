# Limitations and honest claims

This document exists so the product does not overstate what it is. It is part of the deliverable, not an afterthought.

## Curriculum coverage

- **Three books are complete in content and five Level 3 lessons are authored; this is not a complete textbook set.** Books 1-3 contain eighteen complete lessons; Book 4 contains five complete Level 3 lessons. Together they publish twenty-three lessons and one hundred fifty-six graded exercises. Level 0 contains the absolute-beginner path; Level 1 contains core Python; Level 2 is complete in content with objects, composition, inheritance, the data model, and dataclasses; Level 3 has begun with generators, decorators, context managers, typing/protocols, and concurrency/async I/O. The rest of Level 3 and Levels 4-6 remain chapter outlines with stated mastery gates, and Books 5-12 are chapter outlines only.
- **No certificate, accreditation, or credential** is offered. Progress is local and informal.
- **Lesson depth varies by topic.** Each lesson includes the required teaching structure, but a twenty-five-minute lesson cannot replace a textbook or supervised practice.
- **The curriculum is a sequence, not a guarantee of job readiness.** Later books need substantial authoring and review.

## Browser Python runtime

The Python Lab and code exercises use Pyodide 0.27.7 inside a Web Worker.

- **First run downloads roughly 10-15 MB** from jsDelivr. Slow networks will see a delay, and the CDN must be reachable.
- **The base runtime is the Python standard library.** Third-party packages are not preloaded. NumPy, Pandas, FastAPI, scikit-learn, and PyTorch are named in the roadmap but are not available in this lab.
- **No interactive `input()`.** The lab is not connected to a terminal. `input()` raises a clear error immediately. Programs must use variables or embedded sample data.
- **No persistent files.** The Pyodide virtual filesystem is in memory. Files disappear when the worker is terminated or the page is closed.
- **Every run starts with a fresh namespace.** Variables do not persist between runs, so a program must define everything it needs. Exercise checks also run in a fresh namespace.
- **Exercise checks time out after 12 seconds; Lab runs after 15 seconds.** A timeout terminates the worker and the next run reloads Pyodide. The Lab also offers a Cancel run button for tight loops; cancellation discards the session in the same way.
- **Memory is bounded by the browser tab.** Large allocations can crash or freeze the tab despite the timeout.
- **No threads or multiprocessing guarantees.** Some CPython features behave differently under WebAssembly. The curriculum does not rely on them.
- **No package installer.** The lab does not expose a UI for installing packages. Only modules available in the loaded Pyodide distribution can be imported; native extensions that Pyodide does not ship are unavailable.

## Security

- **Client-side execution is not a security sandbox.** WebAssembly isolates Python from the host operating system, but learner code runs in the browser under the page origin. It can use whatever browser and JavaScript interfaces Pyodide exposes.
- **Do not run untrusted code.** The lab is for learning, not for safely executing code from strangers.
- **There is no server execution.** No code is uploaded. This reduces server-side risk but does not make arbitrary code safe in the browser.
- **Hidden exercise tests are shipped to the client.** A determined learner can inspect the bundle and find them. Visible acceptance tests are shown in lesson prose; evaluator assertions, including edge cases, are kept out of the rendered UI but are not secret from a determined learner. Mastery is therefore client-side evidence, not a proctored exam. A trusted evaluator would require server-side grading, which this static app does not have.
- **No authentication or authorisation.** There are no accounts, roles, or protected resources.
- **No analytics or tracking.** Progress stays in `localStorage`.

## Progress storage

- **Progress is per browser and per origin.** Clearing site data, using private mode, changing browsers, or changing the Pages URL loses progress.
- **No sync or export.** There is no account, cloud backup, or file export in this release.
- **Storage can fail.** Private browsing, blocked storage, quota limits, or policy restrictions can prevent writes. The app falls back to in-memory progress for the current tab and tells the learner.
- **Corrupt data is reset, not repaired.** Unknown schema versions and invalid JSON start from an empty state with a visible notice.
- **Mastery is local evidence, not verified proof.** It means every exercise passed on this browser.

## Accessibility

- The UI includes a skip link, landmarks, ARIA tabs with keyboard navigation, labelled inputs, visible focus states, status/alert regions, and reduced-motion support.
- **No formal WCAG audit has been completed.** The design aims for WCAG 2.2 AA, but conformance is not claimed.
- **No screen-reader testing has been recorded** for this release. This is a known gap and a priority for the next iteration.
- **The code editor is a plain textarea.** It has no syntax highlighting, line numbers, autocomplete, or bracket matching. It is keyboard-usable but not a full IDE.
- **Long code and output scroll horizontally** on narrow screens. This is intentional to preserve code formatting, but it requires horizontal scrolling.

## Deployment

- The GitHub Actions workflow builds with the correct project base path and deploys the `dist/` artifact.
- **A live deployment has not been verified in this repository state.** Do not describe the site as deployed until the workflow succeeds and the Pages URL is opened.
- GitHub Pages must be configured to use **GitHub Actions** as its source.
- The app requires a modern browser with WebAssembly, ES modules, and Web Workers. Very old browsers will not run the Python Lab.

## Offline use

- There is no service worker. The app is not installable and does not work offline after a cold load.
- Pyodide is fetched from a CDN at runtime. Offline use would require self-hosting the runtime and caching it.

## Content and legal

- All lesson prose, exercises, and lesson code examples are original to this project.
- Official documentation was consulted for technical accuracy; no book chapters, course transcripts, or proprietary lesson text are reproduced.
- **No LEGO marks, minifigures, logos, set designs, or trade dress are used.** The visual identity is original modular construction.
- **Python is a trademark of the Python Software Foundation.** This project is independent and not endorsed by the PSF.
- Product names such as FastAPI, NumPy, Pandas, scikit-learn, and PyTorch are trademarks of their respective owners and are used only to describe roadmap topics.

## Known product gaps

- Only twenty-three lessons exist: seven in Level 0, seven in Level 1, four in Level 2, and five in Level 3. Levels 3-6 need substantially more authored lessons, exercises, and tests.
- No search, bookmarks, notes, or spaced repetition.
- No export/import of progress.
- No lesson-level discussion, hints analytics, or teacher dashboard.
- No automated visual regression tests.
- No end-to-end browser test in CI; the Pyodide path is verified manually in a real browser and through unit tests of the client lifecycle and content. The browser checks are recorded in the pull request, not automated.
- No syntax highlighting in the editor.
- No dark/light theme switch; the product is intentionally dark.
