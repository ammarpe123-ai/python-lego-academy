# Seven-level learning path

The curriculum is a sequence, not a pile of books. Each level states what it assumes, what the learner must demonstrate before moving on, and how to revise when stuck. Status labels come from the content model, not from marketing copy.

| Level | Name | Prerequisite | Books | Authored status |
| --- | --- | --- | --- | --- |
| 0 | First Steps | None | Programming Foundations | 7 complete lessons |
| 1 | Core Python | Level 0 | Python Core | 7 complete lessons |
| 2 | Objects and Data Modelling | Level 1 | Object-Oriented Python | 4 complete lessons |
| 3 | Advanced Python and Algorithms | Level 2 | Advanced Python, Algorithms & Data Structures | 5 complete lessons |
| 4 | Professional and Backend Engineering | Level 3 | Professional Software Engineering, Backend Engineering | Outline only |
| 5 | Data and Machine Learning Engineering | Level 4 | Data Engineering, Machine Learning | Outline only |
| 6 | AI, Deep Learning and Senior Practice | Level 5 | Deep Learning, AI Engineering, Senior Engineering Laboratory | Outline only |

A level is **complete** only when every authored lesson in it has been mastered. Mastery means every exercise in the lesson has passed. Reading, practice, and mastery are separate states.

## Level 0: First Steps

Assumes no programming experience. Defines every new term in the lesson guide, uses everyday analogies, and avoids CPython, bytecode, virtual-machine, and threading internals. Code is short and runs in the browser.

| # | Lesson | Focus | Exercises |
| --- | --- | --- | --- |
| 1 | Run Python and Print Your First Line | Code, interpreter, `print`, strings, comments, syntax errors | 7 |
| 2 | What a Program Really Is | State, expressions, statements, side effects, trace tables | 6 |
| 3 | Algorithms: Precise Steps | Precision, finiteness, edge cases, pseudocode, linear search | 6 |
| 4 | Values, Types, and Names | `int`, `float`, `str`, `bool`, `None`, conversion, identity | 6 |
| 5 | Control Flow: Decisions and Loops | Conditions, branches, `for`, `while`, `break`, `continue` | 6 |
| 6 | First Functions: Name a Job | Definition, call, parameters, return, scope | 7 |
| 7 | Reading Errors and Debugging | Tracebacks, exception types, reproduction, fixing | 5 |

Gate: master every authored Level 0 lesson, including an independent program and a debugging repair.

## Level 1: Core Python

Assumes Level 0. Extends the core language with collections, modules, files, exceptions, and executable tests.

| # | Lesson | Focus | Exercises |
| --- | --- | --- | --- |
| 1 | Strings in Depth | Indexing, slicing, methods, immutability, f-strings | 7 |
| 2 | Lists and Tuples | Mutation, slicing, sorting, copying, unpacking | 6 |
| 3 | Dictionaries and Sets | Keys, values, membership, deduplication, counting | 6 |
| 4 | Functions as Building Blocks | Scope, defaults, mutable-default trap, composition | 6 |
| 5 | Modules and the Standard Library | Imports, namespaces, JSON, main guard, shadowing | 6 |
| 6 | Files and Failures | `with`, modes, encoding, `try`/`except`, `raise` | 7 |
| 7 | Testing Your Work with assert | Expected vs actual, boundaries, failure messages, limits of tests | 6 |

Gate: master every authored Level 1 lesson by passing every exercise in all seven lessons. Reading progress is tracked separately.

## Level 2: Objects and Data Modelling

Assumes Level 1. All four lessons are authored directly in Persian.

| # | Lesson | Focus | Exercises |
| --- | --- | --- | --- |
| 1 | Objects: State and Behavior | Classes, instances, `self`, `__init__`, instance state, invariants | 5 |
| 2 | Composition and Inheritance | Composition, delegation, dependency injection, inheritance, `super()` | 8 |
| 3 | The Python Data Model | `__str__`, `__repr__`, `__len__`, `__bool__`, iteration, equality, hashing, operators, context managers | 8 |
| 4 | Designing with Dataclasses | `default_factory`, `__post_init__`, `InitVar`, frozen values, field policy, domain boundaries | 8 |

Gate: design and implement a small domain model with invariants and passing tests. The four authored lessons are the complete content for this level; mastery still requires passing every exercise and the capstone work described in the gate.

## Level 3: Advanced Python and Algorithms (started)

Assumes Level 2. The first five lessons in Book 4 are authored directly in Persian; the final chapter is an outline.

| # | Lesson | Focus | Exercises |
| --- | --- | --- | --- |
| 1 | Generators: Produce Data on Demand | `yield`, lazy evaluation, pipelines, `itertools`, resource cleanup | 8 |
| 2 | Decorators: Extend Behavior Without Rewriting the Core | Higher-order functions, closures, `functools.wraps`, parameterized decorators | 8 |
| 3 | Context Managers: Own the Resource Lifecycle | `__enter__`/`__exit__`, `contextlib`, suppression, `ExitStack` | 8 |
| 4 | Type Hints and Protocols | Annotations, Generic, Protocol, TypedDict, narrowing, runtime validation | 8 |
| 5 | Concurrency and Async I/O | Coroutines, gather, TaskGroup, timeout, cancellation, semaphores | 8 |

Gate: build and test a generator-based data pipeline, a decorator package, a multi-resource context manager, a typed Protocol-based notification system, and a bounded async service checker. In this release, five lessons are written; completing them is the first step toward the Level 3 gate, not completion of the whole level.

## Exercise model

Every authored lesson contains multiple-choice, predict-output, short-answer, code, and debug exercises, plus at least one independent task. Multiple-choice questions do not use "all of the above" or trick wording. Code and debug tasks run real Python assertions. Predict-output tasks are compared with a real execution and report the first differing line.

## What is not authored

Level 2 has four complete lessons. Level 3 has five complete lessons and the final Book 4 chapter is an outline. Levels 4-6 have book and chapter outlines, stated goals, mastery gates, and revision guidance. They have no published lessons, exercises, or assessments. The UI labels outlined chapters as planned and unavailable levels as unavailable rather than implying content exists.

## Next authoring priorities

1. Level 1 revision: translate the seven English lessons into Persian and add focused practice for f-string formatting and exception chaining.
2. Level 3: complete decorators, context managers, typing, protocols, concurrency, and complexity.
3. Add a tested domain-model capstone that crosses the four Level 2 chapters.
4. Cross-level capstone checkpoints with written design review.
