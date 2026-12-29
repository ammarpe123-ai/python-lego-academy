import type { Book } from '../types';

/**
 * The full 12-book roadmap. Books 1 and 2 contain authored lessons in this release.
 * Every other book has a real chapter outline, but no lesson content yet.
 * `status` is deliberately honest so the UI never claims more than exists.
 */
export const books: Book[] = [
  {
    id: 'programming-foundations',
    number: 1,
    title: 'Programming Foundations',
    tagline: 'Think in precise, testable steps.',
    level: 'beginner',
    status: 'authored',
    summary:
      'The mental model under every language: programs as instructions over data, algorithms as precise procedures, control flow, and debugging as a disciplined habit.',
    skills: ['Computational thinking', 'Algorithms', 'Control flow', 'Debugging'],
    chapters: [
      {
        id: 'thinking-in-programs',
        number: 1,
        title: 'Thinking in Programs',
        summary: 'What a program is, and how to turn a vague task into an unambiguous procedure.',
        lessonIds: ['what-a-program-is', 'algorithms-precise-steps'],
      },
      {
        id: 'data-and-decisions',
        number: 2,
        title: 'Data and Decisions',
        summary: 'Values, types, names, conditions, and loops: the raw material of every program.',
        lessonIds: ['values-types-and-names', 'control-flow'],
      },
      {
        id: 'trustworthy-programs',
        number: 3,
        title: 'Trustworthy Programs',
        summary: 'Read tracebacks, reason about failure, and debug without guessing.',
        lessonIds: ['reading-errors-and-debugging'],
      },
    ],
  },
  {
    id: 'python-core',
    number: 2,
    title: 'Python Core',
    tagline: 'Use the language with intent, not by accident.',
    level: 'beginner',
    status: 'authored',
    summary:
      'The working core of Python: lists, tuples, dictionaries, sets, functions, modules, and the standard library. Enough to build real, readable programs.',
    skills: ['Collections', 'Functions', 'Modules', 'Iteration', 'Data modelling'],
    chapters: [
      {
        id: 'core-collections',
        number: 1,
        title: 'Core Collections',
        summary: 'Choose the right container and understand the cost of that choice.',
        lessonIds: ['lists-and-tuples', 'dictionaries-and-sets'],
      },
      {
        id: 'functions-and-modules',
        number: 2,
        title: 'Functions and Modules',
        summary: 'Package logic into reusable units and lean on the standard library.',
        lessonIds: ['functions-as-building-blocks', 'modules-and-the-standard-library'],
      },
    ],
  },
  {
    id: 'object-oriented-python',
    number: 3,
    title: 'Object-Oriented Python',
    tagline: 'Model a domain, not a hierarchy diagram.',
    level: 'intermediate',
    status: 'outline',
    summary:
      'Objects as bundles of state and behaviour, the Python data model, composition, protocols, and pragmatic class design.',
    skills: ['Classes', 'Composition', 'Data model', 'Protocols', 'Dataclasses'],
    chapters: [
      {
        id: 'objects-and-classes',
        number: 1,
        title: 'Objects and Classes',
        summary: 'Instance state, class state, methods, constructors, and invariants.',
        lessonIds: [],
      },
      {
        id: 'composition-and-inheritance',
        number: 2,
        title: 'Composition and Inheritance',
        summary: 'When to delegate, when to subtype, and when inheritance is the wrong tool.',
        lessonIds: [],
      },
      {
        id: 'python-data-model',
        number: 3,
        title: 'The Python Data Model',
        summary: 'Dunder methods, operator overloading, iteration, and context management.',
        lessonIds: [],
      },
      {
        id: 'designing-with-dataclasses',
        number: 4,
        title: 'Designing with Dataclasses',
        summary: 'Immutable value objects, validation, and domain boundaries.',
        lessonIds: [],
      },
    ],
  },
  {
    id: 'advanced-python',
    number: 4,
    title: 'Advanced Python',
    tagline: 'Write Python that other Python developers trust.',
    level: 'advanced',
    status: 'outline',
    summary:
      'Generators, decorators, context managers, type annotations, async I/O, and the performance techniques that matter in production.',
    skills: ['Generators', 'Decorators', 'Typing', 'Async I/O', 'Performance'],
    chapters: [
      {
        id: 'iterators-and-generators',
        number: 1,
        title: 'Iterators and Generators',
        summary: 'Lazy evaluation, the iterator protocol, and generator pipelines.',
        lessonIds: [],
      },
      {
        id: 'decorators-and-context-managers',
        number: 2,
        title: 'Decorators and Context Managers',
        summary: 'Wrap behaviour cleanly and manage resources deterministically.',
        lessonIds: [],
      },
      {
        id: 'typing-and-protocols',
        number: 3,
        title: 'Typing and Protocols',
        summary: 'Static analysis that pays for itself, structural typing, and generic boundaries.',
        lessonIds: [],
      },
      {
        id: 'concurrency-and-async',
        number: 4,
        title: 'Concurrency and Async I/O',
        summary: 'Threads, processes, asyncio, and the GIL without folklore.',
        lessonIds: [],
      },
      {
        id: 'metaprogramming-and-performance',
        number: 5,
        title: 'Metaprogramming and Performance',
        summary: 'Descriptors, profiling, caching, and when not to be clever.',
        lessonIds: [],
      },
    ],
  },
  {
    id: 'algorithms-and-data-structures',
    number: 5,
    title: 'Algorithms & Data Structures',
    tagline: 'Measure the cost before you optimise.',
    level: 'intermediate',
    status: 'outline',
    summary:
      'Complexity analysis, core data structures, graphs, sorting, searching, and dynamic programming with implementation in Python.',
    skills: ['Complexity', 'Data structures', 'Graphs', 'Sorting', 'Dynamic programming'],
    chapters: [
      {
        id: 'complexity',
        number: 1,
        title: 'Complexity Analysis',
        summary: 'Big-O, amortised cost, and empirical measurement.',
        lessonIds: [],
      },
      {
        id: 'linear-structures',
        number: 2,
        title: 'Arrays, Lists, Stacks, Queues',
        summary: 'Contiguous memory, linked nodes, and the operations each structure makes cheap.',
        lessonIds: [],
      },
      {
        id: 'hashing-and-trees',
        number: 3,
        title: 'Hashing and Trees',
        summary: 'Hash tables, binary search trees, heaps, and balanced trees.',
        lessonIds: [],
      },
      {
        id: 'graphs',
        number: 4,
        title: 'Graphs',
        summary: 'Representation, traversal, shortest paths, and topological order.',
        lessonIds: [],
      },
      {
        id: 'sorting-search-dp',
        number: 5,
        title: 'Sorting, Searching, and DP',
        summary: 'Divide and conquer, binary search invariants, and overlapping subproblems.',
        lessonIds: [],
      },
    ],
  },
  {
    id: 'professional-software-engineering',
    number: 6,
    title: 'Professional Software Engineering',
    tagline: 'Deliver change safely, repeatedly.',
    level: 'intermediate',
    status: 'outline',
    summary:
      'Requirements, design, automated testing, packaging, CI/CD, code review, and the operational habits that keep software maintainable.',
    skills: ['Testing', 'CI/CD', 'Packaging', 'Code review', 'Maintainability'],
    chapters: [
      {
        id: 'requirements-and-design',
        number: 1,
        title: 'Requirements and Design',
        summary: 'Turn ambiguous requests into testable acceptance criteria and simple designs.',
        lessonIds: [],
      },
      {
        id: 'testing-and-tdd',
        number: 2,
        title: 'Testing and TDD',
        summary: 'Unit, integration, property-based tests, and the test pyramid.',
        lessonIds: [],
      },
      {
        id: 'packaging-and-ci',
        number: 3,
        title: 'Packaging and CI',
        summary: 'pyproject.toml, virtual environments, reproducible builds, and pipelines.',
        lessonIds: [],
      },
      {
        id: 'review-and-maintainability',
        number: 4,
        title: 'Review and Maintainability',
        summary: 'Small diffs, readable names, refactoring safely, and review culture.',
        lessonIds: [],
      },
      {
        id: 'production-debugging',
        number: 5,
        title: 'Production Debugging',
        summary: 'Logs, metrics, traces, and incident-ready diagnostics.',
        lessonIds: [],
      },
    ],
  },
  {
    id: 'backend-engineering',
    number: 7,
    title: 'Backend Engineering',
    tagline: 'Build services that stay correct under load.',
    level: 'advanced',
    status: 'outline',
    summary:
      'HTTP, API design, FastAPI, persistence, authentication, deployment, and reliability for Python services.',
    skills: ['HTTP', 'REST', 'FastAPI', 'SQL', 'Auth', 'Reliability'],
    chapters: [
      {
        id: 'http-and-rest',
        number: 1,
        title: 'HTTP and REST',
        summary: 'Methods, status codes, idempotency, versioning, and resource modelling.',
        lessonIds: [],
      },
      {
        id: 'fastapi-fundamentals',
        number: 2,
        title: 'FastAPI Fundamentals',
        summary: 'Routing, validation with Pydantic, dependency injection, and OpenAPI.',
        lessonIds: [],
      },
      {
        id: 'persistence-and-transactions',
        number: 3,
        title: 'Persistence and Transactions',
        summary: 'SQL, ORMs, migrations, indexes, and transactional boundaries.',
        lessonIds: [],
      },
      {
        id: 'auth-and-security',
        number: 4,
        title: 'Auth and Security',
        summary: 'Sessions, tokens, password storage, authorization, and common API attacks.',
        lessonIds: [],
      },
      {
        id: 'deployment-and-reliability',
        number: 5,
        title: 'Deployment and Reliability',
        summary: 'Containers, health checks, retries, timeouts, and graceful degradation.',
        lessonIds: [],
      },
    ],
  },
  {
    id: 'data-engineering',
    number: 8,
    title: 'Data Engineering',
    tagline: 'Move data without losing trust in it.',
    level: 'advanced',
    status: 'outline',
    summary:
      'Relational modelling, batch and streaming pipelines, orchestration, data quality, and governance with the Python data stack.',
    skills: ['SQL', 'Pipelines', 'Pandas', 'Orchestration', 'Data quality'],
    chapters: [
      {
        id: 'data-modelling-and-sql',
        number: 1,
        title: 'Data Modelling and SQL',
        summary: 'Normalisation, keys, joins, window functions, and analytical queries.',
        lessonIds: [],
      },
      {
        id: 'batch-pipelines',
        number: 2,
        title: 'Batch Pipelines',
        summary: 'Extract, transform, load; idempotency; partitioning; and backfills.',
        lessonIds: [],
      },
      {
        id: 'streaming-and-orchestration',
        number: 3,
        title: 'Streaming and Orchestration',
        summary: 'Event streams, scheduling, dependencies, and exactly-once claims.',
        lessonIds: [],
      },
      {
        id: 'data-quality-and-governance',
        number: 4,
        title: 'Data Quality and Governance',
        summary: 'Contracts, validation, lineage, privacy, and retention.',
        lessonIds: [],
      },
    ],
  },
  {
    id: 'machine-learning',
    number: 9,
    title: 'Machine Learning',
    tagline: 'Generalise, then prove it honestly.',
    level: 'advanced',
    status: 'outline',
    summary:
      'Problem framing, supervised learning with scikit-learn, evaluation without leakage, and reproducible pipelines.',
    skills: ['ML framing', 'scikit-learn', 'Evaluation', 'Feature engineering'],
    chapters: [
      {
        id: 'ml-framing',
        number: 1,
        title: 'Framing ML Problems',
        summary: 'Labels, baselines, decision thresholds, and the cost of mistakes.',
        lessonIds: [],
      },
      {
        id: 'supervised-learning',
        number: 2,
        title: 'Supervised Learning',
        summary: 'Linear and logistic regression, trees, ensembles, and regularisation.',
        lessonIds: [],
      },
      {
        id: 'evaluation-and-leakage',
        number: 3,
        title: 'Evaluation and Leakage',
        summary: 'Cross-validation, metrics, calibration, and data leakage traps.',
        lessonIds: [],
      },
      {
        id: 'features-and-pipelines',
        number: 4,
        title: 'Features and Pipelines',
        summary: 'Preprocessing, imputation, encoding, and reproducible model pipelines.',
        lessonIds: [],
      },
    ],
  },
  {
    id: 'deep-learning',
    number: 10,
    title: 'Deep Learning',
    tagline: 'Understand the gradients you ship.',
    level: 'expert',
    status: 'outline',
    summary:
      'Tensors, autograd, training dynamics, architecture families, and transfer learning with PyTorch.',
    skills: ['Tensors', 'Autograd', 'Training', 'Architectures', 'Transfer learning'],
    chapters: [
      {
        id: 'tensors-and-autograd',
        number: 1,
        title: 'Tensors and Autograd',
        summary: 'Shapes, broadcasting, computation graphs, and backpropagation.',
        lessonIds: [],
      },
      {
        id: 'training-neural-networks',
        number: 2,
        title: 'Training Neural Networks',
        summary: 'Losses, optimisers, learning rates, batches, and debugging training runs.',
        lessonIds: [],
      },
      {
        id: 'architecture-families',
        number: 3,
        title: 'Architecture Families',
        summary: 'CNNs, sequence models, attention, and transformers.',
        lessonIds: [],
      },
      {
        id: 'regularisation-and-transfer',
        number: 4,
        title: 'Regularisation and Transfer',
        summary: 'Overfitting controls, augmentation, pretraining, and fine-tuning.',
        lessonIds: [],
      },
    ],
  },
  {
    id: 'ai-engineering',
    number: 11,
    title: 'AI Engineering',
    tagline: 'Ship AI systems that survive contact with users.',
    level: 'expert',
    status: 'outline',
    summary:
      'LLM application architecture, retrieval, evaluation, guardrails, agents, and the operational economics of AI products.',
    skills: ['LLM apps', 'Retrieval', 'Evaluation', 'Guardrails', 'Agents'],
    chapters: [
      {
        id: 'llm-app-architecture',
        number: 1,
        title: 'LLM App Architecture',
        summary: 'Prompts, context windows, structured outputs, caching, and fallbacks.',
        lessonIds: [],
      },
      {
        id: 'retrieval-and-embeddings',
        number: 2,
        title: 'Retrieval and Embeddings',
        summary: 'Chunking, vector search, hybrid retrieval, and grounding.',
        lessonIds: [],
      },
      {
        id: 'evaluation-and-guardrails',
        number: 3,
        title: 'Evaluation and Guardrails',
        summary: 'Offline and online evaluation, red teaming, and safety controls.',
        lessonIds: [],
      },
      {
        id: 'agents-and-operations',
        number: 4,
        title: 'Agents and Operations',
        summary: 'Tool use, state machines, cost, latency, and observability.',
        lessonIds: [],
      },
    ],
  },
  {
    id: 'senior-engineering-laboratory',
    number: 12,
    title: 'Senior Engineering Laboratory',
    tagline: 'Make technical decisions with consequences.',
    level: 'expert',
    status: 'outline',
    summary:
      'A studio for senior practice: system design, reliability, technical leadership, and an end-to-end capstone.',
    skills: ['System design', 'Reliability', 'Leadership', 'Architecture'],
    chapters: [
      {
        id: 'system-design-studio',
        number: 1,
        title: 'System Design Studio',
        summary: 'Requirements, constraints, trade-offs, and written design review.',
        lessonIds: [],
      },
      {
        id: 'reliability-and-incidents',
        number: 2,
        title: 'Reliability and Incidents',
        summary: 'SLOs, failure modes, incident command, and blameless retrospectives.',
        lessonIds: [],
      },
      {
        id: 'technical-leadership',
        number: 3,
        title: 'Technical Leadership',
        summary: 'Mentoring, decision records, scope control, and stakeholder communication.',
        lessonIds: [],
      },
      {
        id: 'capstone',
        number: 4,
        title: 'Capstone Platform',
        summary: 'Design, build, test, deploy, and operate a complete Python system.',
        lessonIds: [],
      },
    ],
  },
];

export const booksById = new Map(books.map((book) => [book.id, book]));

export function getBook(bookId: string): Book | undefined {
  return booksById.get(bookId);
}

export const AUTHORED_BOOK_COUNT = books.filter((book) => book.status === 'authored').length;
export const TOTAL_CHAPTERS = books.reduce((sum, book) => sum + book.chapters.length, 0);
