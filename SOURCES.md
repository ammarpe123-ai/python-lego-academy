# Sources and attribution

This project uses official primary references for technical accuracy. No documentation text, book chapter, course transcript, or proprietary lesson content is reproduced. Lesson prose, examples, and exercises are original.

All URLs below were checked for an HTTP 200 response on 2026-12-29. Licenses describe the upstream work; they do not transfer to this project's original content.

## Python language and standard library

| Reference | URL | Publisher | License / attribution | Used for |
| --- | --- | --- | --- | --- |
| The Python Tutorial | https://docs.python.org/3/tutorial/ | Python Software Foundation | PSF License | Language fundamentals, control flow, errors, modules |
| The Python Language Reference | https://docs.python.org/3/reference/ | Python Software Foundation | PSF License | Execution model, statements, expressions |
| The Python Data Model | https://docs.python.org/3/reference/datamodel.html | Python Software Foundation | PSF License | Objects, identity, types, special methods |
| Built-in Types | https://docs.python.org/3/library/stdtypes.html | Python Software Foundation | PSF License | Lists, tuples, dicts, sets, strings, truthiness |
| Built-in Functions | https://docs.python.org/3/library/functions.html | Python Software Foundation | PSF License | `print`, `int`, `len`, `range`, `enumerate`, `sorted` |
| Errors and Exceptions | https://docs.python.org/3/tutorial/errors.html | Python Software Foundation | PSF License | Tracebacks, exception handling, debugging lessons |
| Modules | https://docs.python.org/3/tutorial/modules.html | Python Software Foundation | PSF License | Imports, module structure, `__name__` |
| `json` module | https://docs.python.org/3/library/json.html | Python Software Foundation | PSF License | Serialisation lesson example |
| `statistics` module | https://docs.python.org/3/library/statistics.html | Python Software Foundation | PSF License | Mean/median example |
| `pathlib` module | https://docs.python.org/3/library/pathlib.html | Python Software Foundation | PSF License | Standard-library module example |
| `functools` module | https://docs.python.org/3/library/functools.html | Python Software Foundation | PSF License | Decorators and `functools.wraps` |
| `contextlib` module | https://docs.python.org/3/library/contextlib.html | Python Software Foundation | PSF License | Context managers and `ExitStack` |
| `tempfile` module | https://docs.python.org/3/library/tempfile.html | Python Software Foundation | PSF License | Safe temporary resources |
| `time` module | https://docs.python.org/3/library/time.html | Python Software Foundation | PSF License | `perf_counter` timing examples |
| `typing` module | https://docs.python.org/3/library/typing.html | Python Software Foundation | PSF License | Type hints, Protocol, TypedDict, Generic |
| `collections.abc` | https://docs.python.org/3/library/collections.abc.html | Python Software Foundation | PSF License | Iterable, Sequence, Mapping contracts |
| `asyncio` | https://docs.python.org/3/library/asyncio.html | Python Software Foundation | PSF License | Coroutines and event loop |
| `asyncio` tasks | https://docs.python.org/3/library/asyncio-task.html | Python Software Foundation | PSF License | Task, gather, TaskGroup, timeout |
| `asyncio` synchronization | https://docs.python.org/3/library/asyncio-sync.html | Python Software Foundation | PSF License | Semaphore and coordination |
| `concurrent.futures` | https://docs.python.org/3/library/concurrent.futures.html | Python Software Foundation | PSF License | Thread and process executors |
| Reading and writing files | https://docs.python.org/3/tutorial/inputoutput.html#reading-and-writing-files | Python Software Foundation | PSF License | File modes, encoding, and `with` |
| The `assert` statement | https://docs.python.org/3/reference/simple_stmts.html#the-assert-statement | Python Software Foundation | PSF License | Testing lesson semantics |
| `unittest` framework | https://docs.python.org/3/library/unittest.html | Python Software Foundation | PSF License | Next steps after plain assertions |
| Python time complexity wiki | https://wiki.python.org/moin/TimeComplexity | Python Software Foundation | PSF License | Algorithm-cost references |
| Python license | https://docs.python.org/3/license.html | Python Software Foundation | PSF License | Attribution reference |

## Python enhancement proposals

| Reference | URL | Publisher | License / attribution | Used for |
| --- | --- | --- | --- | --- |
| PEP 8: Style Guide for Python Code | https://peps.python.org/pep-0008/ | Python Software Foundation | Public domain per PEP header | Naming and readability guidance |
| PEP 20: The Zen of Python | https://peps.python.org/pep-0020/ | Python Software Foundation | Public domain per PEP header | Design principles referenced in lessons |
| PEP 257: Docstring Conventions | https://peps.python.org/pep-0257/ | Python Software Foundation | Public domain per PEP header | Function documentation guidance |

## Browser Python runtime

| Reference | URL | Publisher | License / attribution | Used for |
| --- | --- | --- | --- | --- |
| Pyodide documentation | https://pyodide.org/en/stable/ | Pyodide project | Mozilla Public License 2.0 | Runtime integration, API behaviour, limitations |
| Pyodide Web Worker guide | https://pyodide.org/en/stable/usage/webworker.html | Pyodide project | Mozilla Public License 2.0 | Worker execution model |
| Pyodide 0.27.7 module | https://cdn.jsdelivr.net/pyodide/v0.27.7/full/pyodide.mjs | Pyodide project via jsDelivr | Mozilla Public License 2.0 | Pinned runtime loaded at run time |

## Frontend and build

| Reference | URL | Publisher | License / attribution | Used for |
| --- | --- | --- | --- | --- |
| Vite guide | https://vite.dev/guide/ | Vite team | MIT | Build setup and project structure |
| Vite static deployment guide | https://vite.dev/guide/static-deploy.html | Vite team | MIT | GitHub Pages base path |
| React documentation | https://react.dev/learn | Meta / React team | MIT | Component and state patterns |
| React Router 7 HashRouter API | https://reactrouter.com/api/declarative-routers/HashRouter | Remix Software | MIT | Static-host-safe routing |
| TypeScript documentation | https://www.typescriptlang.org/docs/ | Microsoft | Apache License 2.0 | Type system and configuration |
| Vitest guide | https://vitest.dev/guide/ | Vitest team | MIT | Test runner configuration |

## Web platform and accessibility

| Reference | URL | Publisher | License / attribution | Used for |
| --- | --- | --- | --- | --- |
| MDN: Window.localStorage | https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage | Mozilla | CC BY-SA 2.5 for prose; code samples CC0 | Storage detection and failure handling |
| MDN: Web Workers API | https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API | Mozilla | CC BY-SA 2.5 for prose; code samples CC0 | Worker lifecycle and termination |
| MDN: WebAssembly | https://developer.mozilla.org/en-US/docs/WebAssembly | Mozilla | CC BY-SA 2.5 for prose; code samples CC0 | Runtime isolation claims |
| MDN: ARIA tab role | https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Roles/tab_role | Mozilla | CC BY-SA 2.5 for prose; code samples CC0 | Lesson stage tabs |
| WCAG 2.2 | https://www.w3.org/TR/WCAG22/ | W3C | W3C Document License | Accessibility targets |
| GitHub Pages documentation | https://docs.github.com/en/pages | GitHub | CC BY 4.0 | Deployment configuration |

## Roadmap references

These references ground the topics named in Books 3-12. They are not reproduced in the current authored lessons.

| Reference | URL | Publisher | License / attribution | Used for |
| --- | --- | --- | --- | --- |
| FastAPI documentation | https://fastapi.tiangolo.com/ | Sebastián Ramírez | MIT | Backend Engineering outline |
| NumPy documentation | https://numpy.org/doc/stable/ | NumPy developers | BSD 3-Clause | Data and ML outlines |
| Pandas documentation | https://pandas.pydata.org/docs/ | Pandas developers | BSD 3-Clause | Data Engineering outline |
| scikit-learn documentation | https://scikit-learn.org/stable/documentation.html | scikit-learn developers | BSD 3-Clause | Machine Learning outline |
| PyTorch documentation | https://pytorch.org/docs/stable/index.html | PyTorch Foundation | BSD 3-Clause | Deep Learning outline |

## Licensing references

| Reference | URL | Publisher | License / attribution | Used for |
| --- | --- | --- | --- | --- |
| Creative Commons BY 4.0 | https://creativecommons.org/licenses/by/4.0/ | Creative Commons | CC BY 4.0 | Lesson content license |
| MIT License | https://opensource.org/license/mit | Open Source Initiative | MIT | Application code license |

## Trademarks

Python is a trademark of the Python Software Foundation. LEGO is a trademark of the LEGO Group. Other product names are trademarks of their respective owners. This project is independent, is not affiliated with or endorsed by any of these organisations, and uses no LEGO marks, assets, or trade dress.
