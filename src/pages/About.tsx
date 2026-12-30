import { Link } from 'react-router-dom';
import { TOTAL_AUTHORED_LESSONS, TOTAL_EXERCISES } from '../data/lessons';

const REPO = 'https://github.com/ammarpe123-ai/python-lego-academy';

export function About() {
  return (
    <div className="page">
      <header className="page-header">
        <div className="container narrow">
          <span className="eyebrow">About the project</span>
          <h1>Build Your Mind. Brick by Brick.</h1>
          <p className="page-lede">
            PYTHON BRICKS is an independent, static educational platform for learning Python from
            first principles to senior engineering practice. It runs entirely in the browser: no
            backend, no account, and no tracking.
          </p>
        </div>
      </header>

      <section className="section">
        <div className="container narrow prose">
          <h2>What is actually built</h2>
          <p>
            This release contains a complete 12-book curriculum map, {TOTAL_AUTHORED_LESSONS} fully
            authored lessons across Books 1 and 2, {TOTAL_EXERCISES} graded exercises, a browser
            Python lab, local progress tracking, a skill map, and achievements. The lessons are
            organised into seven levels with explicit prerequisites and mastery gates. Levels 0 and 1
            are authored today; the other ten books have real chapter outlines but no lesson content. The interface labels that difference
            everywhere instead of implying that the whole roadmap is finished.
          </p>
          <p>
            Every authored lesson follows the same loop: Understand, Analyze, Build, Verify. Lessons
            include objectives, an everyday analogy, defined key terms, a line-by-line walkthrough,
            worked examples, common mistakes, a recap, next steps, official references, and beginner,
            intermediate, and advanced perspectives. Exercises include concept checks with
            misconception feedback, output prediction checked by a real run, short answers, code
            writing, debugging repairs, and independent practice. Code is checked by executing real
            assertions in Pyodide, not by comparing strings.
          </p>

          <h2>Architecture in one paragraph</h2>
          <p>
            The site is a Vite + React + TypeScript single-page application with hash routing, which
            keeps GitHub Pages deep links working without server rewrites. Lesson and curriculum
            content are typed data modules, so the content layer is testable and separate from the
            UI. Pyodide is loaded on demand from a pinned CDN version into a dedicated Web Worker;
            the main thread never blocks on Python execution. Progress is stored in localStorage
            behind a safe wrapper that falls back to in-memory storage when the browser denies
            access. Vitest covers progress rules, exercise validation, curriculum integrity, level
            gating, assessment scoring, runtime lifecycle, and storage failure behaviour.
          </p>

          <h2>Honest limitations</h2>
          <ul>
            <li>
              <strong>Ten of twelve books are outlines.</strong> No lessons, exercises, or mastery
              exist for them yet. The curriculum map is a roadmap, not a claim of completion.
            </li>
            <li>
              <strong>Client-side Python is not a security sandbox.</strong> Pyodide runs CPython
              compiled to WebAssembly inside your browser, but the page still executes untrusted
              code under its own origin. Do not run code you do not trust, and do not treat this as
              a safe environment for adversarial code.
            </li>
            <li>
              <strong>Package support is limited.</strong> The standard library is available. Some
              third-party packages can be installed in Pyodide, but the lab does not preload them.
              Network access from Python depends on browser and CORS policy and is not guaranteed.
            </li>
            <li>
              <strong>Resource limits are real.</strong> Long computations can exhaust browser
              memory. The lab stops execution after 15 seconds, which also catches accidental
              infinite loops.
            </li>
            <li>
              <strong>Progress is local and fragile.</strong> Clearing browser data deletes it. If
              storage is blocked or full, the app keeps working in memory and tells you that progress
              will not persist.
            </li>
            <li>
              <strong>Offline use is not guaranteed.</strong> The app shell is static, but the Python
              runtime is downloaded from a CDN on first use. A future release could bundle or cache
              it.
            </li>
            <li>
              <strong>Accessibility is an ongoing requirement.</strong> The interface uses semantic
              HTML, keyboard-operable tabs, visible focus styles, reduced-motion support, and
              labelled controls. It has not yet been audited against every WCAG 2.2 criterion by a
              third party.
            </li>
          </ul>

          <h2>Sources and licensing</h2>
          <p>
            Explanations are original. Technical claims are grounded in official primary sources:
            the Python documentation and PEP index, Pyodide documentation, Vite and React
            documentation, MDN, and the official documentation for the libraries referenced in the
            curriculum. The full source list and licence status are recorded in the repository.
          </p>
          <ul className="link-list">
            <li>
              <a href={`${REPO}/blob/main/SOURCES.md`} target="_blank" rel="noreferrer">
                SOURCES.md
              </a>{' '}
              — title, URL, and attribution status for each reference.
            </li>
            <li>
              <a href={`${REPO}/blob/main/CONTENT_LICENSES.md`} target="_blank" rel="noreferrer">
                CONTENT_LICENSES.md
              </a>{' '}
              — content and code licences.
            </li>
            <li>
              <a href={`${REPO}/blob/main/ARCHITECTURE.md`} target="_blank" rel="noreferrer">
                ARCHITECTURE.md
              </a>{' '}
              — design decisions and trade-offs.
            </li>
            <li>
              <a href={`${REPO}/blob/main/docs/LIMITATIONS.md`} target="_blank" rel="noreferrer">
                docs/LIMITATIONS.md
              </a>{' '}
              — runtime, storage, and content limits.
            </li>
          </ul>

          <h2>Independence</h2>
          <p>
            This project is not affiliated with, endorsed by, or sponsored by the LEGO Group. It
            uses no LEGO marks, minifigures, set designs, or trade dress. The modular brick visual
            language is an original design metaphor for building understanding. Python is a
            trademark of the Python Software Foundation.
          </p>

          <p>
            Content is licensed under CC BY 4.0. Source code is MIT licensed. See the repository for
            the exact terms.
          </p>

          <div className="button-row">
            <Link className="button button-primary" to="/curriculum">
              Explore the curriculum
            </Link>
            <Link className="button button-secondary" to="/lab">
              Open the lab
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
