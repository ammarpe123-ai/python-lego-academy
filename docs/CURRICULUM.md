# Curriculum map

> The long-term planning reference is [`CURRICULUM_MASTER_ROADMAP.md`](CURRICULUM_MASTER_ROADMAP.md). A title in that roadmap is not an authored lesson and does not imply integration into the site; authored counts below come only from lessons actually wired into the curriculum.

The roadmap has twelve books across seven levels. Books 1-3 are complete in content in this release; Book 4 starts with five complete Level 3 lessons. Together they publish twenty-three complete lessons and one hundred fifty-six graded exercises. The other eight books have real chapter outlines but no lesson content yet; Book 4's final chapter is also outlined only.

Status meanings:

- **Authored**: every published lesson is complete and tested.
- **Outline**: the chapter structure is planned; no lesson is published.

| # | Book | Level | Chapters | Authored lessons | Status |
| --- | --- | --- | ---: | ---: | --- |
| 1 | Programming Foundations | Level 0: First Steps | 4 | 7 | Authored |
| 2 | Python Core | Level 1: Core Python | 4 | 7 | Authored |
| 3 | Object-Oriented Python | Level 2: Objects and Data Modelling | 4 | 4 | Authored |
| 4 | Advanced Python | Level 3: Advanced Python and Algorithms | 5 | 5 | Authored (partial) |
| 5 | Algorithms & Data Structures | Level 3: Advanced Python and Algorithms | 5 | 0 | Outline |
| 6 | Professional Software Engineering | Level 4: Professional and Backend Engineering | 5 | 0 | Outline |
| 7 | Backend Engineering | Level 4: Professional and Backend Engineering | 5 | 0 | Outline |
| 8 | Data Engineering | Level 5: Data and Machine Learning Engineering | 4 | 0 | Outline |
| 9 | Machine Learning | Level 5: Data and Machine Learning Engineering | 4 | 0 | Outline |
| 10 | Deep Learning | Level 6: AI, Deep Learning and Senior Practice | 4 | 0 | Outline |
| 11 | AI Engineering | Level 6: AI, Deep Learning and Senior Practice | 4 | 0 | Outline |
| 12 | Senior Engineering Laboratory | Level 6: AI, Deep Learning and Senior Practice | 4 | 0 | Outline |

## Book 1: Programming Foundations

**Tagline:** Think in precise, testable steps.

**Skills:** Computational thinking, algorithms, control flow, debugging.

| Chapter | Lessons |
| --- | --- |
| 1. Thinking in Programs | Run Python and Print Your First Line; What a Program Really Is; Algorithms: Precise Steps |
| 2. Data and Decisions | Values, Types, and Names; Control Flow: Decisions and Loops |
| 3. Reusable Steps | First Functions: Name a Job |
| 4. Trustworthy Programs | Reading Errors and Debugging |

Every lesson has eight graded exercises: concept checks, a predict-output task checked by a real run, a short-answer task, code writing, a debugging repair, and an independent task.

## Book 2: Python Core

**Tagline:** Use the language with intent, not by accident.

**Skills:** Collections, functions, modules, iteration, data modelling.

| Chapter | Lessons |
| --- | --- |
| 1. Core Collections | Strings in Depth; Lists and Tuples; Dictionaries and Sets |
| 2. Functions and Modules | Functions as Building Blocks; Modules and the Standard Library |
| 3. Files and Failures | Files and Exceptions |
| 4. Testing Your Work | Testing Your Work with assert |

Every lesson has eight graded exercises: concept checks, a predict-output task checked by a real run, a short-answer task, code writing, a debugging repair, and an independent task.

## Books 4-12: chapter outlines

These outlines are commitments about sequence, not claims of finished lessons.

### Book 3: Object-Oriented Python (complete in content)

All four Level 2 lessons are authored and tested. They are written directly in Persian and cover classes, instances, `self`, `__init__`, instance state, invariants, composition, delegation, dependency injection, inheritance, `super()`, the Python data model, dunder methods, iteration, equality and hashing, dataclasses, validation, frozen value objects, and real assertion-based exercises:

1. Objects and Classes — authored
2. Composition and Inheritance — authored
3. The Python Data Model — authored
4. Designing with Dataclasses — authored

### Book 4: Advanced Python (partial)

The first five lessons are authored and tested in Persian. **Generators** covers `yield`, lazy evaluation, pipelines, `itertools`, and resource cleanup. **Decorators** covers higher-order functions, closures, `functools.wraps`, parameterized decorators, and design limits. **Context Managers** covers `__enter__`/`__exit__`, `contextlib`, exception suppression, and `ExitStack`. **Typing and Protocols** covers annotations, Generic, Protocol, TypedDict, narrowing, and runtime validation. **Concurrency and Async I/O** covers coroutines, gather, TaskGroup, timeouts, cancellation, semaphores, and thread/process choices. The final chapter remains an outline:

1. Iterators and Generators — authored
2. Decorators and Context Managers — both lessons authored
3. Typing and Protocols — authored
4. Concurrency and Async I/O — authored
5. Metaprogramming and Performance

### Book 5: Algorithms & Data Structures

1. Complexity Analysis
2. Arrays, Lists, Stacks, Queues
3. Hashing and Trees
4. Graphs
5. Sorting, Searching, and DP

### Book 6: Professional Software Engineering

1. Requirements and Design
2. Testing and TDD
3. Packaging and CI
4. Review and Maintainability
5. Production Debugging

### Book 7: Backend Engineering

1. HTTP and REST
2. FastAPI Fundamentals
3. Persistence and Transactions
4. Auth and Security
5. Deployment and Reliability

### Book 8: Data Engineering

1. Data Modelling and SQL
2. Batch Pipelines
3. Streaming and Orchestration
4. Data Quality and Governance

### Book 9: Machine Learning

1. Framing ML Problems
2. Supervised Learning
3. Evaluation and Leakage
4. Features and Pipelines

### Book 10: Deep Learning

1. Tensors and Autograd
2. Training Neural Networks
3. Architecture Families
4. Regularisation and Transfer

### Book 11: AI Engineering

1. LLM App Architecture
2. Retrieval and Embeddings
3. Evaluation and Guardrails
4. Agents and Operations

### Book 12: Senior Engineering Laboratory

1. System Design Studio
2. Reliability and Incidents
3. Technical Leadership
4. Capstone Platform

## Learning loop

Every authored lesson uses the same four stages:

1. **Understand** builds the mental model before syntax.
2. **Analyze** reads real code and asks what the machine will do.
3. **Build** writes or assembles a working example.
4. **Verify** proves understanding with graded exercises.

A learner can read a stage and mark it complete. Reading completion requires all four stages. Mastery requires every exercise in the lesson to pass. Opening a lesson awards neither.

## Exercise types

| Type | What the learner does | How it is checked |
| --- | --- | --- |
| Concept check | Chooses one option | Exact option index |
| Predict output | Types the expected printed output | Full normalised output comparison |
| Short answer | Types a term or short phrase | Normalised comparison against accepted answers |
| Code | Writes a program or function | Executes hidden assertions and optional expected output |
| Debug | Repairs a broken program | Executes hidden assertions after the repair |

Hints are progressive. A solution unlocks after two recorded attempts, after all hints are shown, or after a pass.

## Authoring standard for new lessons

A new lesson is not ready to publish until it has:

- a title, summary, level, duration, and at least one skill;
- at least three objectives and any prerequisites;
- non-empty content for all four stages;
- at least one worked example with expected output where output is meaningful;
- an everyday analogy, at least four defined key terms, and a line-by-line walkthrough;
- at least two common mistakes with fixes, a recap, next steps, and two official Python references;
- beginner, intermediate, and advanced perspectives;
- at least one exercise of each type, at least one debugging repair, and at least one independent task, all with hints, a solution, and an explanation;
- multiple-choice questions with correct option indices and, where provided, feedback for every option;
- code exercises with executable tests, not source-text matching;
- a successful run of `npm test`, including the Python content execution suite;
- correct links from `curriculum.ts` and the lesson registry.

The curriculum tests enforce the structural requirements automatically.
