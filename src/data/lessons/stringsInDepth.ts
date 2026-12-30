import type { Lesson } from '../../types';

export const stringsInDepthLesson: Lesson = {
  id: 'strings-in-depth',
  bookId: 'python-core',
  chapterId: 'core-collections',
  number: 1,
  title: 'Strings in Depth',
  summary:
    'Text is a sequence of characters. Learn indexing, slicing, methods, f-strings, and why strings are immutable, using predictable small examples.',
  level: 'beginner',
  durationMinutes: 35,
  objectives: [
    'Index and slice a string without off-by-one errors.',
    'Use common string methods and explain what each returns.',
    'Format values with f-strings instead of fragile concatenation.',
    'Explain why a string cannot be changed in place and what to do instead.',
  ],
  prerequisites: ['values-types-and-names'],
  skills: ['Strings', 'Slicing', 'Methods', 'Formatting'],
  analogy:
    'A string is a row of letter tiles glued to a board. You can read any tile by its position, and you can copy a range of tiles onto a new board. You cannot swap one tile on the original board; you build a new board instead.',
  keyTerms: [
    {
      term: 'String',
      definition: 'An ordered sequence of characters, written inside quotes.',
    },
    {
      term: 'Index',
      definition: 'A position in a sequence. Python indexes start at 0, and -1 means the last item.',
    },
    {
      term: 'Slice',
      definition:
        'A new string made from a start index up to, but not including, a stop index: text[start:stop].',
    },
    {
      term: 'Method',
      definition:
        'A function that belongs to a value, called with a dot: text.upper(). Methods do not change an immutable string; they return a new one.',
    },
    {
      term: 'Immutable',
      definition: 'Cannot be changed after creation. Strings are immutable in Python.',
    },
    {
      term: 'f-string',
      definition:
        'A formatted string literal. Put f before the quote and place expressions inside braces: f"Hello, {name}".',
    },
    {
      term: 'Whitespace',
      definition: 'Characters that create space, such as spaces, tabs, and newlines. strip removes it from both ends.',
    },
  ],
  walkthrough: {
    description: 'Every line uses the same short string so the positions are easy to check.',
    lines: [
      {
        code: 'name = "Python"',
        explanation: 'The string has six characters. Positions are 0 through 5 from the left, or -1 through -6 from the right.',
      },
      {
        code: 'print(name[0])',
        explanation: 'Index 0 is the first character, P. Indexing returns a one-character string.',
      },
      {
        code: 'print(name[-1])',
        explanation: 'A negative index counts from the end. -1 is the last character, n.',
      },
      {
        code: 'print(name[0:3])',
        explanation:
          'The slice starts at 0 and stops before 3, so it returns characters 0, 1, and 2: Pyt. The stop index is excluded.',
      },
      {
        code: 'print(name.upper())',
        explanation:
          'upper is a method. It returns a new string with uppercase letters. name itself is unchanged because strings are immutable.',
      },
      {
        code: 'print(name)',
        explanation: 'This proves the original is unchanged. The method returned a new string; it did not edit the old one.',
      },
      {
        code: 'print(f"{name} has {len(name)} letters")',
        explanation:
          'An f-string inserts values into text. len(name) runs inside the braces and produces 6, so the result is: Python has 6 letters.',
      },
    ],
  },
  commonMistakes: [
    {
      mistake: 'Using text[6] on a six-character string.',
      fix: 'Valid indexes are 0 to 5. The last index is len(text) - 1, or simply -1.',
    },
    {
      mistake: 'Expecting text[0:3] to include index 3.',
      fix: 'The stop index is excluded. Use 0:4 when you need four characters.',
    },
    {
      mistake: 'Trying text[0] = "J" to change the first letter.',
      fix: 'Strings are immutable. Build a new string: "J" + text[1:].',
    },
    {
      mistake: 'Writing text.upper without parentheses.',
      fix: 'Without parentheses you refer to the method object, not its result. Call it: text.upper().',
    },
  ],
  stages: {
    understand: [
      {
        kind: 'p',
        text:
          'A string stores characters in order. Order is what makes indexing and slicing possible. The first character is at index 0, not 1, because the index is an offset from the start.',
      },
      {
        kind: 'table',
        headers: ['Expression', 'Meaning', 'Result for "Brick"'],
        rows: [
          ['text[0]', 'first character', 'B'],
          ['text[-1]', 'last character', 'k'],
          ['text[1:4]', 'indexes 1, 2, 3', 'ric'],
          ['text[:2]', 'start to index 1', 'Br'],
          ['text[2:]', 'index 2 to the end', 'ick'],
          ['len(text)', 'number of characters', '5'],
        ],
      },
      {
        kind: 'callout',
        tone: 'info',
        title: 'A slice is a new string',
        text:
          'Slicing builds a new string from selected characters. The original remains untouched. This is safe to do often, because strings never change underneath you.',
      },
      {
        kind: 'p',
        text:
          'Methods such as upper, lower, strip, replace, split, and join return new values. Read the return value; do not assume the original changed.',
      },
      {
        kind: 'code',
        code: `raw = "  Ada Lovelace  "
print(raw.strip())
print(raw.strip().upper())
print(raw.split())`,
      },
      { kind: 'output', text: "Ada Lovelace\nADA LOVELACE\n['Ada', 'Lovelace']" },
    ],
    analyze: [
      {
        kind: 'p',
        text:
          'Predict the two lines. Decide whether each operation returns a new string or describes positions in the existing one.',
      },
      {
        kind: 'code',
        code: `word = "brick"
print(word[0:2] + word[-2:])
print(word.replace("b", "B"))`,
      },
      { kind: 'output', text: 'brck\nBrick' },
      {
        kind: 'table',
        headers: ['Step', 'Value', 'Why'],
        rows: [
          ['word[0:2]', 'br', 'indexes 0 and 1'],
          ['word[-2:]', 'ck', 'last two characters'],
          ['concatenation', 'brck', 'the two new strings joined'],
          ['replace', 'Brick', 'a new string with b replaced by B'],
        ],
      },
      {
        kind: 'callout',
        tone: 'warning',
        title: 'replace does not edit in place',
        text:
          'word.replace("b", "B") returns a new string. If you do not store or print the result, the change appears to do nothing. This is a direct consequence of immutability.',
      },
      {
        kind: 'p',
        text:
          'f-strings are the safest way to build text from values. They convert numbers to text and keep the surrounding sentence readable.',
      },
    ],
    build: [
      {
        kind: 'p',
        text:
          'Build a function that turns a full name into initials. It must handle extra spaces and a single name without crashing.',
      },
      {
        kind: 'steps',
        items: [
          {
            title: 'Normalise first',
            text: 'strip removes surrounding whitespace; split separates words on any run of whitespace.',
          },
          {
            title: 'Take the first letter of each part',
            text: 'part[0] is safe only if the part is non-empty, which split guarantees.',
          },
          {
            title: 'Join the letters',
            text: 'Use "".join(...) to combine characters without extra spaces.',
          },
          {
            title: 'Decide the edge case',
            text: 'For an empty string, return an empty string and document that choice.',
          },
        ],
      },
      {
        kind: 'code',
        caption: 'Editable example: initials',
        code: `def initials(full_name):
    parts = full_name.split()
    if not parts:
        return ""
    return "".join(part[0].upper() for part in parts)

print(initials("ada lovelace"))
print(initials("  grace   hopper "))
print(initials(""))`,
      },
      { kind: 'output', text: 'AL\nGH' },
      {
        kind: 'callout',
        tone: 'tip',
        title: 'Read the empty third line',
        text:
          'The third call prints an empty line because the function returns an empty string. That is deliberate. An empty result is easier for callers to handle than a crash.',
      },
    ],
    verify: [
      {
        kind: 'p',
        text:
          'The checks cover slicing, output prediction, method names, formatting, a repair, and an independent normaliser. Type predictions exactly; trailing whitespace alone is ignored.',
      },
    ],
  },
  perspectives: {
    beginner:
      'Count positions starting at 0. The stop of a slice is excluded. When a method seems to do nothing, print its return value and check whether the original is immutable.',
    intermediate:
      'Strings are sequences, so they support iteration, membership, and slicing. split and join are the main tools for turning text into words and back. f-strings call str() on values.',
    advanced:
      'String concatenation in a loop can be quadratic because each new string allocates. For large text, collect parts and join once. Unicode means indexing counts code points, not user-perceived characters; grapheme handling needs a library.',
  },
  examples: [
    {
      id: 'string-initials',
      title: 'Initials from a messy name',
      description: 'Add more names and confirm the edge case still behaves.',
      editable: true,
      code: `def initials(full_name):
    parts = full_name.split()
    if not parts:
        return ""
    return "".join(part[0].upper() for part in parts)

print(initials("ada lovelace"))
print(initials("  grace   hopper "))
print(initials(""))`,
      expectedOutput: 'AL\nGH',
    },
  ],
  exercises: [
    {
      id: 'str-mc-1',
      type: 'multiple-choice',
      title: 'What is text[1:3]?',
      prompt: 'For text = "Bricks", what is text[1:3]?',
      options: ['"Br"', '"ri"', '"ric"', '"rick"'],
      correctIndex: 1,
      optionExplanations: [
        '"Br" is text[0:2].',
        'Index 1 is r and index 2 is i. The stop index 3 is excluded.',
        '"ric" would require text[1:4].',
        '"rick" would require text[1:5].',
      ],
      hints: ['Start at index 1.', 'The stop index is not included.'],
      solution: '"ri"',
      explanation:
        'The slice includes indexes 1 and 2 but not 3: r and i, giving "ri".',
    },
    {
      id: 'str-mc-2',
      type: 'multiple-choice',
      title: 'Which claim about strings is true?',
      prompt: 'Which statement is true in Python?',
      options: [
        'Strings can be changed in place with assignment to an index.',
        'A string method such as upper changes the original string.',
        'Strings are immutable, so methods return new strings.',
        'Two strings with the same characters are always the same length in memory.',
      ],
      correctIndex: 2,
      optionExplanations: [
        'Assigning to an index raises TypeError because strings are immutable.',
        'upper returns a new string; the original is unchanged.',
        'Immutability means operations return new strings, which is the safe mental model.',
        'This claims implementation detail that is false and irrelevant to learners.',
      ],
      hints: ['Try text[0] = "x" if you want to see the error.', 'Methods return values.'],
      solution: 'Strings are immutable, so methods return new strings.',
      explanation:
        'Strings cannot be modified after creation. Methods such as upper, replace, and strip return new strings, and the original stays the same.',
    },
    {
      id: 'str-predict-1',
      type: 'predict-output',
      title: 'Predict the two lines',
      prompt: 'What does this program print? Type both lines exactly.',
      code: `word = "brick"
print(word[0:2] + word[-2:])
print(word.replace("b", "B"))`,
      expectedOutput: 'brck\nBrick',
      hints: ['word[0:2] is br and word[-2:] is ck.', 'replace returns a new string.'],
      solution: 'brck\nBrick',
      explanation:
        'The slice pieces join to brck. replace returns a new string with the first b capitalised, giving Brick.',
    },
    {
      id: 'str-short-1',
      type: 'short-answer',
      title: 'Which method removes outer whitespace?',
      prompt: 'Name the string method that removes whitespace from both ends.',
      acceptedAnswers: ['strip', 'strip()', 'str.strip'],
      hints: ['It does not remove whitespace in the middle.', 'The name suggests peeling off the outside.'],
      solution: 'strip',
      explanation:
        'str.strip removes leading and trailing whitespace by default. It returns a new string.',
    },
    {
      id: 'str-code-1',
      type: 'code',
      title: 'Write initials',
      prompt:
        'Write initials(full_name) that returns the uppercase first letter of each whitespace-separated word. Return an empty string for an empty or whitespace-only name. Do not leave extra spaces in the result.',
      hints: [
        'split() with no argument handles repeated spaces.',
        'Build a list of first letters, then join with "".join(...).',
        'Check the empty case before using parts[0].',
      ],
      starterCode: `def initials(full_name):
    # Return the initials
    pass
`,
      tests: `assert initials("ada lovelace") == "AL"
assert initials("  grace   hopper ") == "GH"
assert initials("") == ""
assert initials("   ") == ""
assert initials("lin") == "L"`,
      solution: `def initials(full_name):
    parts = full_name.split()
    if not parts:
        return ""
    return "".join(part[0].upper() for part in parts)`,
      explanation:
        'split produces the words, a generator expression takes each first letter, and join combines them without separators. The guard handles empty input.',
    },
    {
      id: 'str-debug-1',
      type: 'debug',
      title: 'Repair the label maker',
      prompt:
        'The function should return a label such as "ADA (3)". It fails the checks. Run them, read the first failure, and repair it.',
      hints: [
        'Look at the slice applied to clean.',
        'A slice removes characters. The label should keep the whole cleaned name.',
        'Return the cleaned name itself, followed by the length.',
      ],
      starterCode: `def short_label(name):
    clean = name.strip().upper()
    return clean[:-1] + " (" + str(len(clean)) + ")"
`,
      tests: `assert short_label("ada") == "ADA (3)"
assert short_label(" lin ") == "LIN (3)"
assert short_label("builder") == "BUILDER (7)"`,
      solution: `def short_label(name):
    clean = name.strip().upper()
    return clean + " (" + str(len(clean)) + ")"`,
      explanation:
        'clean[:-1] drops the last character, so the label loses a letter. Returning clean keeps the whole name. The length is calculated after cleaning, so surrounding spaces are not counted.',
    },
    {
      id: 'str-code-2',
      type: 'code',
      independent: true,
      title: 'Independent: tidy a username',
      prompt:
        'Write tidy_username(raw) that strips surrounding whitespace, lowercases the result, replaces internal spaces with underscores, and returns the cleaned text. An empty or whitespace-only input must return "".',
      hints: [
        'strip first, then lower.',
        'replace(" ", "_") replaces each space.',
        'Check for an empty string before returning.',
      ],
      starterCode: `def tidy_username(raw):
    # Return the cleaned username
    pass
`,
      tests: `assert tidy_username("  Ada Lovelace ") == "ada_lovelace"
assert tidy_username("GRACE   HOPPER") == "grace___hopper"
assert tidy_username("   ") == ""
assert tidy_username("Lin") == "lin"`,
      solution: `def tidy_username(raw):
    clean = raw.strip().lower()
    if not clean:
        return ""
    return clean.replace(" ", "_")`,
      explanation:
        'Stripping removes the outer padding, lowercasing normalises case, and replace turns each remaining internal space into an underscore. The guard returns an empty string for blank input.',
    },
  ],
  references: [
    {
      title: 'The Python Tutorial: Strings',
      url: 'https://docs.python.org/3/tutorial/introduction.html#strings',
      note: 'Official introduction to indexing, slicing, and immutability.',
    },
    {
      title: 'Python Standard Library: Text Sequence Type str',
      url: 'https://docs.python.org/3/library/stdtypes.html#text-sequence-type-str',
      note: 'Reference for strip, replace, split, join, and other methods.',
    },
    {
      title: 'Python Reference: Formatted string literals',
      url: 'https://docs.python.org/3/reference/lexical_analysis.html#f-strings',
      note: 'The exact rules for f-strings.',
    },
  ],
  recap: [
    'Strings are ordered sequences indexed from 0; -1 is the last character.',
    'Slices exclude the stop index and return a new string.',
    'String methods return new values because strings are immutable.',
    'f-strings insert values into text without manual concatenation.',
    'split and join convert between text and lists of words.',
  ],
  nextSteps: [
    'Rewrite one concatenation chain as an f-string.',
    'Predict the result of a slice before running it in the Lab.',
    'Continue to Lists and Tuples to compare immutable text with mutable sequences.',
  ],
};
