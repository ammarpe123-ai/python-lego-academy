import type { Lesson } from '../../types';

export const filesAndExceptionsLesson: Lesson = {
  id: 'files-and-exceptions',
  bookId: 'python-core',
  chapterId: 'files-and-failures',
  number: 6,
  title: 'Files and Failures',
  summary:
    'Read and write text files safely with with, then handle predictable failures with try and except without hiding real bugs.',
  level: 'beginner',
  durationMinutes: 40,
  objectives: [
    'Open a text file for reading and writing with an explicit encoding.',
    'Use a with block so the file is closed even when an error occurs.',
    'Catch a specific exception and explain why a bare except is dangerous.',
    'Write a function that converts text to a number with a documented fallback.',
  ],
  prerequisites: ['modules-and-the-standard-library', 'reading-errors-and-debugging'],
  skills: ['Files', 'Context managers', 'Exceptions', 'Data validation'],
  analogy:
    'A file is a library book. Opening it borrows the book, and closing it returns the book. A with block is the librarian who guarantees the book is returned even if you drop it on the way out. An exception is the alarm that sounds when the book is missing.',
  keyTerms: [
    {
      term: 'File path',
      definition:
        'The name and location of a file, such as "notes.txt" or "data/scores.csv".',
    },
    {
      term: 'Mode',
      definition:
        'How a file is opened: "r" reads, "w" writes and replaces existing content, "a" appends, and "x" creates a new file and fails if it exists.',
    },
    {
      term: 'Encoding',
      definition:
        'The rule that maps bytes to characters. Use encoding="utf-8" for portable text files.',
    },
    {
      term: 'Context manager',
      definition:
        'An object used with with that runs setup and guaranteed cleanup. An open file is a context manager that closes itself.',
    },
    {
      term: 'Exception',
      definition:
        'An object that represents a failure while the program runs, such as FileNotFoundError or ValueError.',
    },
    {
      term: 'try / except',
      definition:
        'A block that attempts code and handles named exception types if they occur. Unmatched exceptions still stop the program.',
    },
    {
      term: 'raise',
      definition:
        'A statement that creates and reports an exception deliberately, often with a clear message.',
    },
    {
      term: 'finally',
      definition:
        'A block that always runs after try and except, whether the attempt succeeded or failed.',
    },
  ],
  walkthrough: {
    description: 'This program writes two lines, reads them back, and converts text to a number.',
    lines: [
      {
        code: 'path = "bricks_notes.txt"',
        explanation: 'A string holds the file path. In the browser lab this is a virtual file inside Pyodide.',
      },
      {
        code: 'with open(path, "w", encoding="utf-8") as handle:',
        explanation:
          'open receives the path, the write mode, and the encoding. with guarantees the file is closed when the block ends, even if writing raises an error.',
      },
      {
        code: '    handle.write("red\\nblue\\n")',
        explanation:
          'write sends characters to the file. The \\n escape sequences create line breaks. Nothing appears on screen yet.',
      },
      {
        code: 'with open(path, encoding="utf-8") as handle:',
        explanation:
          'The mode defaults to "r", so this opens for reading. Opening a missing file here would raise FileNotFoundError.',
      },
      {
        code: '    print(handle.read().strip())',
        explanation:
          'read returns the whole file as one string. strip removes the final newline so the printed result is tidy.',
      },
      {
        code: 'try:',
        explanation:
          'The try block contains the operation that may fail. Only predictable failures belong here.',
      },
      {
        code: '    number = int("thirty")',
        explanation: 'int can parse numeric text. "thirty" has the right type but invalid content, so it raises ValueError.',
      },
      {
        code: 'except ValueError as error:',
        explanation:
          'This catches only ValueError. An unrelated bug, such as a misspelled name, still stops the program and shows its traceback.',
      },
      {
        code: '    print("Could not parse:", error)',
        explanation: 'The caught exception is available as error, so the message can explain exactly what failed.',
      },
    ],
  },
  commonMistakes: [
    {
      mistake: 'Using open without a with block and forgetting close.',
      fix: 'Use with open(...) as handle:. It closes the file even when an exception interrupts the block.',
    },
    {
      mistake: 'Opening with "w" when you meant to read, which truncates the file.',
      fix: 'Use "r" for reading, or omit the mode because "r" is the default. Choose "a" to append.',
    },
    {
      mistake: 'Writing or reading text without specifying an encoding.',
      fix: 'Pass encoding="utf-8" explicitly so the file behaves the same on different machines.',
    },
    {
      mistake: 'Catching every exception with a bare except.',
      fix: 'Catch the specific type you can handle. Let unexpected failures surface with their traceback.',
    },
  ],
  stages: {
    understand: [
      {
        kind: 'p',
        text:
          'Programs lose variables when they stop. Files keep text after the program ends. That makes files the simplest form of persistence, and also a source of new failures: the file may be missing, unreadable, or in an unexpected format.',
      },
      {
        kind: 'table',
        headers: ['Mode', 'Read?', 'Write?', 'If the file exists', 'If it does not exist'],
        rows: [
          ['"r"', 'yes', 'no', 'starts at the beginning', 'FileNotFoundError'],
          ['"w"', 'no', 'yes', 'erases existing content', 'creates it'],
          ['"a"', 'no', 'yes', 'adds at the end', 'creates it'],
          ['"x"', 'no', 'yes', 'FileExistsError', 'creates it'],
        ],
      },
      {
        kind: 'callout',
        tone: 'danger',
        title: '"w" deletes what was there',
        text:
          'Opening an existing file with "w" immediately truncates it. There is no recycle bin. If the data matters, read it first, write to a temporary file, or append with "a".',
      },
      {
        kind: 'p',
        text:
          'Failures at a file boundary are normal, not exceptional events that should crash a whole application. Catch the specific exception you can recover from.',
      },
      {
        kind: 'code',
        code: `try:
    with open("missing.txt", encoding="utf-8") as handle:
        text = handle.read()
except FileNotFoundError:
    text = ""
print(repr(text))`,
      },
      { kind: 'output', text: "''" },
    ],
    analyze: [
      {
        kind: 'p',
        text:
          'Predict the output. Decide which exception type is caught and which lines run.',
      },
      {
        kind: 'code',
        code: `def parse(text):
    try:
        return int(text)
    except ValueError:
        return None

print(parse("12"))
print(parse("twelve"))
print(parse(" 7 "))`,
      },
      { kind: 'output', text: '12\nNone\n7' },
      {
        kind: 'table',
        headers: ['Call', 'What happens', 'Result'],
        rows: [
          ['parse("12")', 'int succeeds', '12'],
          ['parse("twelve")', 'ValueError caught', 'None'],
          ['parse(" 7 ")', 'int ignores surrounding whitespace', '7'],
        ],
      },
      {
        kind: 'callout',
        tone: 'warning',
        title: 'None is a decision',
        text:
          'Returning None for invalid text is a contract. It is not the only valid choice. A default value, a raised error, or a result object may suit other callers better. Document the choice.',
      },
      {
        kind: 'p',
        text:
          'A try block should be as small as possible. Wrapping fifty lines in one try hides which line failed and can catch errors you did not intend to handle.',
      },
    ],
    build: [
      {
        kind: 'p',
        text:
          'Build two small helpers: one writes text to a path, the other reads it back. A third helper converts text to an integer with a default.',
      },
      {
        kind: 'steps',
        items: [
          {
            title: 'Write with an explicit encoding',
            text: 'Use "w" and encoding="utf-8". The with block closes the file.',
          },
          {
            title: 'Read with an explicit encoding',
            text: 'Use "r" so a missing file raises a clear FileNotFoundError.',
          },
          {
            title: 'Catch only what you can handle',
            text: 'safe_int catches ValueError and returns the default. It does not catch every exception.',
          },
          {
            title: 'Test the failure path',
            text: 'A function is not tested until both the normal and the failing input have been checked.',
          },
        ],
      },
      {
        kind: 'code',
        caption: 'Editable example: write, read, and convert',
        code: `def save_text(path, text):
    with open(path, "w", encoding="utf-8") as handle:
        handle.write(text)

def load_text(path):
    with open(path, encoding="utf-8") as handle:
        return handle.read()

def safe_int(text, default=0):
    try:
        return int(text)
    except ValueError:
        return default

path = "bricks_demo.txt"
save_text(path, "red\\nblue\\n")
print(load_text(path).strip())
print(safe_int("12"), safe_int("oops", -1))`,
      },
      { kind: 'output', text: 'red\nblue\n12 -1' },
      {
        kind: 'callout',
        tone: 'tip',
        title: 'Cleanup is the point of with',
        text:
          'Even if handle.write raises, leaving the with block closes the file. That is why the with form is preferred over calling open and close separately.',
      },
    ],
    verify: [
      {
        kind: 'p',
        text:
          'The checks create temporary files, so they do not depend on files left by earlier runs. They cover reading, writing, a missing-file failure, a repair, and an independent parser.',
      },
    ],
  },
  perspectives: {
    beginner:
      'Use with open(path, encoding="utf-8") as handle for reading and with open(path, "w", encoding="utf-8") as handle for writing. Catch one named exception at a time.',
    intermediate:
      'File objects are iterable by line. pathlib offers Path objects with read_text and write_text. Context managers can be written for any resource that needs cleanup, not only files.',
    advanced:
      'Durability requires more than a successful write: flush, fsync, and atomic replacement matter for crash safety. Encoding, newline translation, and partial reads are real production concerns. Never swallow exceptions without logging them.',
  },
  examples: [
    {
      id: 'files-roundtrip',
      title: 'A file round trip',
      description: 'Change the text, run again, and confirm the file content is replaced.',
      editable: true,
      code: `def save_text(path, text):
    with open(path, "w", encoding="utf-8") as handle:
        handle.write(text)

def load_text(path):
    with open(path, encoding="utf-8") as handle:
        return handle.read()

def safe_int(text, default=0):
    try:
        return int(text)
    except ValueError:
        return default

path = "bricks_demo.txt"
save_text(path, "red\\nblue\\n")
print(load_text(path).strip())
print(safe_int("12"), safe_int("oops", -1))`,
      expectedOutput: 'red\nblue\n12 -1',
    },
  ],
  exercises: [
    {
      id: 'files-mc-1',
      type: 'multiple-choice',
      title: 'Why use with?',
      prompt: 'What does a with block guarantee for an open file?',
      options: [
        'The file is closed when the block ends, even if an error occurs.',
        'The file is stored in the browser cache.',
        'The file cannot be read by other programs.',
        'The content is encrypted.',
      ],
      correctIndex: 0,
      optionExplanations: [
        'with runs cleanup on exit, including the exception path, so the file is closed.',
        'with has nothing to do with caching. It manages a resource lifetime.',
        'with does not lock the file against other programs.',
        'with does not encrypt anything.',
      ],
      hints: ['Think about what happens when an exception interrupts the block.', 'It manages a resource.'],
      solution: 'The file is closed when the block ends, even if an error occurs.',
      explanation:
        'An open file is a context manager. Leaving the with block closes it whether the block succeeded or raised an exception.',
    },
    {
      id: 'files-mc-2',
      type: 'multiple-choice',
      title: 'Which exception for a missing file?',
      prompt: 'Which exception does open("missing.txt", encoding="utf-8") raise?',
      options: ['ValueError', 'KeyError', 'FileNotFoundError', 'TypeError'],
      correctIndex: 2,
      optionExplanations: [
        'ValueError is about a value with the right type but invalid content.',
        'KeyError is about a missing dictionary key.',
        'FileNotFoundError is the specific OSError subclass for a missing path.',
        'TypeError is about an operation on the wrong type.',
      ],
      hints: ['The name is descriptive.', 'Reading a path that does not exist is a specific OS error.'],
      solution: 'FileNotFoundError',
      explanation:
        'Opening a missing path in read mode raises FileNotFoundError, a subclass of OSError. Catch that type when absence is acceptable.',
    },
    {
      id: 'files-predict-1',
      type: 'predict-output',
      title: 'Predict the parse results',
      prompt: 'What does this program print? Type all three lines.',
      code: `def parse(text):
    try:
        return int(text)
    except ValueError:
        return None

print(parse("12"))
print(parse("twelve"))
print(parse(" 7 "))`,
      expectedOutput: '12\nNone\n7',
      hints: [
        'int ignores surrounding spaces.',
        'Invalid text raises ValueError, which is caught.',
        'print(None) displays None.',
      ],
      solution: '12\nNone\n7',
      explanation:
        'The valid numbers convert, the invalid text is caught and returns None, and surrounding whitespace does not stop int from parsing 7.',
    },
    {
      id: 'files-short-1',
      type: 'short-answer',
      title: 'Which keyword guarantees cleanup?',
      prompt: 'Type the keyword that starts a block guaranteeing a file is closed.',
      acceptedAnswers: ['with'],
      hints: ['It is followed by open(...) as ...:', 'It is not try.'],
      solution: 'with',
      explanation:
        'A with statement enters a context manager and guarantees its exit code runs, which closes the file.',
    },
    {
      id: 'files-code-1',
      type: 'code',
      title: 'Write and read text',
      prompt:
        'Write save_text(path, text) that writes text with UTF-8 encoding, and load_text(path) that returns the file content. Use with blocks.',
      hints: [
        'Use mode "w" for writing and "r" for reading.',
        'Pass encoding="utf-8" in both calls.',
        'load_text must return the result of read, not print it.',
      ],
      starterCode: `def save_text(path, text):
    # Write the text to the path
    pass

def load_text(path):
    # Return the file content
    pass
`,
      tests: `import tempfile, os
folder = tempfile.mkdtemp()
path = os.path.join(folder, "sample.txt")
save_text(path, "red\\nblue")
assert load_text(path) == "red\\nblue"
save_text(path, "replaced")
assert load_text(path) == "replaced"`,
      solution: `def save_text(path, text):
    with open(path, "w", encoding="utf-8") as handle:
        handle.write(text)

def load_text(path):
    with open(path, encoding="utf-8") as handle:
        return handle.read()`,
      explanation:
        'save_text opens with "w", writes, and lets the with block close the file. load_text opens with the default read mode and returns read().',
    },
    {
      id: 'files-debug-1',
      type: 'debug',
      title: 'Repair the reader',
      prompt:
        'first_line(path) should return the first line of a text file without its newline. It fails the checks. Run them, read the failure, and repair the mode.',
      hints: [
        'Look at the mode passed to open.',
        'The letter w means write and erase, not read.',
        'Reading needs r, which is also the default.',
      ],
      starterCode: `def first_line(path):
    with open(path, "w", encoding="utf-8") as handle:
        return handle.readline().rstrip("\\n")
`,
      tests: `import tempfile, os
folder = tempfile.mkdtemp()
path = os.path.join(folder, "lines.txt")
with open(path, "w", encoding="utf-8") as handle:
    handle.write("first\\nsecond\\n")
assert first_line(path) == "first"`,
      solution: `def first_line(path):
    with open(path, encoding="utf-8") as handle:
        return handle.readline().rstrip("\\n")`,
      explanation:
        'Opening a file with "w" truncates it and does not support reading. The default "r" mode opens it for reading, and readline returns the first line including the newline, which rstrip removes.',
    },
    {
      id: 'files-code-2',
      type: 'code',
      independent: true,
      title: 'Independent: safe integer parsing',
      prompt:
        'Write safe_int(text, default) that returns int(text) when the text is a valid integer, and returns default when int raises ValueError. Do not catch unrelated exceptions.',
      hints: [
        'Put only int(text) inside try.',
        'Catch ValueError as error.',
        'Return the default in the except block.',
      ],
      starterCode: `def safe_int(text, default):
    # Return an integer or the default
    pass
`,
      tests: `assert safe_int("12", 0) == 12
assert safe_int("-3", 0) == -3
assert safe_int("oops", 0) == 0
assert safe_int("oops", -1) == -1
assert safe_int(" 8 ", 0) == 8`,
      solution: `def safe_int(text, default):
    try:
        return int(text)
    except ValueError:
        return default`,
      explanation:
        'Only a ValueError means the text cannot be parsed. Letting other exceptions surface keeps programming mistakes visible.',
    },
  ],
  references: [
    {
      title: 'The Python Tutorial: Reading and Writing Files',
      url: 'https://docs.python.org/3/tutorial/inputoutput.html#reading-and-writing-files',
      note: 'Official guidance on open, modes, and with.',
    },
    {
      title: 'Python Built-in Functions: open',
      url: 'https://docs.python.org/3/library/functions.html#open',
      note: 'Exact mode and encoding behaviour.',
    },
    {
      title: 'The Python Tutorial: Errors and Exceptions',
      url: 'https://docs.python.org/3/tutorial/errors.html',
      note: 'try, except, else, finally, and raise.',
    },
  ],
  recap: [
    'Use with open(...) so files close even when an error occurs.',
    'Choose the mode deliberately; "w" erases existing content.',
    'Specify encoding="utf-8" for portable text.',
    'Catch specific exception types, not everything.',
    'Test both the success and failure paths of a function that can fail.',
  ],
  nextSteps: [
    'Extend load_text to return a list of stripped lines.',
    'Add a FileNotFoundError path to load_text and decide what callers should receive.',
    'Continue to Testing Your Work and turn those decisions into executable checks.',
  ],
};
