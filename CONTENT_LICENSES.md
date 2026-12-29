# Content and code licenses

This project uses two licenses because it contains two kinds of work.

## Application source code: MIT

The application source code, build configuration, tests, and worker integration are licensed under the MIT License. See [LICENSE](LICENSE).

This includes files such as:

- `src/**/*.ts` and `src/**/*.tsx`
- `src/styles/global.css`
- `vite.config.ts`, `tsconfig.json`, `package.json`
- `.github/workflows/deploy.yml`

## Educational content: CC BY 4.0

Original lesson prose, objectives, explanations, exercises, hints, solutions, summaries, curriculum descriptions, and lesson code examples are licensed under the Creative Commons Attribution 4.0 International License (CC BY 4.0).

You may share and adapt this content, including commercially, if you give appropriate credit, link to the license, and indicate whether changes were made.

Suggested attribution:

> "PYTHON BRICKS" educational content, originally published at https://github.com/ammarpe123-ai/python-lego-academy, licensed under CC BY 4.0. Changes were made.

License text: https://creativecommons.org/licenses/by/4.0/

## What is not covered

- **Third-party software** loaded or referenced by the project keeps its own license. This includes Pyodide (MPL-2.0), CPython (PSF License), React (MIT), React Router (MIT), Vite (MIT), TypeScript (Apache-2.0), and Vitest (MIT).
- **Pyodide is loaded from jsDelivr at run time** and is not redistributed in this repository.
- **Trademarks and brand names** are not licensed by this project. Python is a trademark of the Python Software Foundation. LEGO is a trademark of the LEGO Group. Other product names belong to their owners.
- **No LEGO assets or trade dress** are included. The visual identity is original.
- **External documentation** listed in [SOURCES.md](SOURCES.md) is not reproduced. Its own license applies to the original work.

## Contributions

By contributing lesson content, you agree that it may be distributed under CC BY 4.0. By contributing source code, you agree that it may be distributed under the MIT License. Do not contribute text, images, or code that you do not have the right to license.

## Accuracy and warranties

The content is educational material provided as-is, without warranty. Python behaviour can change between versions. The browser runtime is pinned, but learners should verify behaviour against the official Python documentation for their own environment.
