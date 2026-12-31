import type { LessonCore } from '../../types';

export const foundationsLessons: LessonCore[] = [
  {
    id: 'what-a-program-is',
    bookId: 'programming-foundations',
    chapterId: 'thinking-in-programs',
    number: 2,
    title: 'What a Program Really Is',
    summary:
      'A program is ordered instructions over data. Learn to see the state, the expressions, and the side effects instead of a wall of text.',
    level: 'beginner',
    durationMinutes: 25,
    objectives: [
      'Describe a program as instructions that transform data in a defined order.',
      'Trace assignment and printing through a short program.',
      'Separate expressions from statements and identify side effects.',
      'Predict the output of sequential Python code.',
    ],
    prerequisites: ['running-python-and-first-steps'],
    skills: ['Program execution', 'State', 'Tracing'],
    stages: {
      understand: [
        {
          kind: 'p',
          text:
            'A program is not magic and it is not a conversation. It is an ordered list of instructions that reads data, changes data, and produces observable effects. Python executes those instructions from top to bottom, one statement at a time.',
        },
        {
          kind: 'p',
          text:
            'The computer does not guess what you meant. It follows the exact instructions you wrote, in order. If an instruction is impossible, the program stops and reports the problem instead of inventing a result.',
        },
        {
          kind: 'code',
          caption: 'A program is a sequence of state changes',
          code: `bricks_per_row = 4
rows = 3
total_bricks = bricks_per_row * rows
print(total_bricks)`,
        },
        { kind: 'output', text: '12' },
        {
          kind: 'h',
          text: 'Three ideas that explain almost every line',
        },
        {
          kind: 'list',
          items: [
            'State: the values your program currently holds. A name is a label attached to an object, not a box that contains the object.',
            'Expression: code that produces a value, such as 4 * 3 or len("brick").',
            'Statement: an instruction that does something, such as assignment, print, return, if, or for.',
          ],
        },
        {
          kind: 'callout',
          tone: 'info',
          title: 'Side effects are the visible part',
          text:
            'Assignment changes state. print writes text to standard output. A program that computed the right number but never displayed, stored, or returned it would be unobservable. Side effects are how a program touches the world.',
        },
      ],
      analyze: [
        {
          kind: 'p',
          text:
            'Trace the program below one line at a time. Write down the value of every name after each line before you read the output. This habit is called a trace table, and it catches errors faster than staring at code.',
        },
        {
          kind: 'code',
          code: `name = "Ada"
score = 10
score = score + 5
print(name, score)`,
        },
        { kind: 'output', text: 'Ada 15' },
        {
          kind: 'table',
          headers: ['Line', 'What changed', 'Current state'],
          rows: [
            ['1', 'name is bound to the string "Ada"', 'name = "Ada"'],
            ['2', 'score is bound to the integer 10', 'name = "Ada", score = 10'],
            ['3', 'the right side is evaluated first (15), then rebound', 'name = "Ada", score = 15'],
            ['4', 'both values are printed, separated by a space', 'unchanged'],
          ],
        },
        {
          kind: 'callout',
          tone: 'warning',
          title: 'One equals sign is not equality',
          text:
            'In Python, = assigns. == compares. The line score = score + 5 means "evaluate the old score plus five, then attach the name score to the result".',
        },
        {
          kind: 'p',
          text:
            'Notice the difference between a string and an expression. Quotation marks make text literal; no quotation marks means Python evaluates the code.',
        },
        {
          kind: 'code',
          code: `print("3 + 4")
print(3 + 4)`,
        },
        {
          kind: 'output',
          text: `3 + 4
7`,
        },
      ],
      build: [
        {
          kind: 'p',
          text:
            'Build a tiny receipt. The goal is not the arithmetic. The goal is to practise choosing names, ordering statements, and making the output readable.',
        },
        {
          kind: 'steps',
          items: [
            { title: 'Name the inputs', text: 'Use names that describe meaning: unit_price, quantity, tax_rate.' },
            { title: 'Compute in a clear order', text: 'Calculate subtotal, then tax, then total. Do not cram everything into one line.' },
            { title: 'Print a readable result', text: 'An f-string lets you place values inside text without manual concatenation.' },
          ],
        },
        {
          kind: 'code',
          caption: 'Editable example: a readable receipt',
          code: `unit_price = 2.5
quantity = 6
tax_rate = 0.2

subtotal = unit_price * quantity
tax = subtotal * tax_rate
total = subtotal + tax

print(f"Subtotal: {subtotal:.2f}")
print(f"Tax: {tax:.2f}")
print(f"Total: {total:.2f}")`,
        },
        { kind: 'output', text: 'Subtotal: 15.00\nTax: 3.00\nTotal: 18.00' },
        {
          kind: 'callout',
          tone: 'tip',
          title: 'Readable code is testable code',
          text:
            'Intermediate values such as subtotal and tax are not clutter. They are checkpoints you can print or test when something looks wrong.',
        },
      ],
      verify: [
        {
          kind: 'p',
          text:
            'Open the exercises below. Predicting output is a real skill: it proves you can simulate the machine instead of guessing. Code exercises run in your browser through Pyodide.',
        },
      ],
    },
    perspectives: {
      beginner:
        'Read every program as a recipe. Ingredients are values, steps are statements, and the finished dish is the output. Trace with a pencil until the order feels obvious.',
      intermediate:
        'Python compiles source to bytecode before execution. You rarely need the bytecode, but knowing it exists explains why syntax errors appear before any line runs while runtime errors appear only on the line that fails.',
      advanced:
        'Statements have semantics that compose: evaluation order, short-circuiting, and side effects. Production bugs often come from a side effect placed where a pure expression was expected, such as mutating a list inside a comprehension or relying on print order across threads.',
    },
    examples: [
      {
        id: 'receipt',
        title: 'Receipt with intermediate values',
        description: 'Run it, then change the quantity and run again.',
        editable: true,
        code: `unit_price = 2.5
quantity = 6
tax_rate = 0.2

subtotal = unit_price * quantity
tax = subtotal * tax_rate
total = subtotal + tax

print(f"Subtotal: {subtotal:.2f}")
print(f"Tax: {tax:.2f}")
print(f"Total: {total:.2f}")`,
        expectedOutput: 'Subtotal: 15.00\nTax: 3.00\nTotal: 18.00',
      },
    ],
    exercises: [
      {
        id: 'wap-mc-1',
        type: 'multiple-choice',
        title: 'Which expression produces a value?',
        prompt: 'Which item is an expression that evaluates to a value other than None?',
        options: ['print(total)', 'total = 5', '4 * 3', 'if total > 0:'],
        correctIndex: 2,
        optionExplanations: [
          'print(total) is a function call expression, but it performs an action and evaluates to None.',
          'An assignment is a statement. It changes state but is not itself a value.',
          '4 * 3 is evaluated to 12, so it is an expression with a useful value.',
          'An if statement chooses a path; it is not an expression.',
        ],
        hints: [
          'An expression can be placed on the right side of an assignment.',
          'A function call can be an expression even when its result is None; the question asks for a non-None value.',
        ],
        solution: '4 * 3',
        explanation:
          'An expression is evaluated to a value. 4 * 3 evaluates to 12. Assignment and if are statements. print(total) is a call expression, but its value is None, so it is not the expression asked for here.',
      },
      {
        id: 'wap-predict-1',
        type: 'predict-output',
        title: 'Predict the output',
        prompt: 'What exactly does this program print? Type only the printed line.',
        code: `x = 2
y = x + 3
print(y * 2)`,
        expectedOutput: '10',
        hints: [
          'Evaluate the right side of each assignment before rebinding the name.',
          'y is 5, then y * 2 is evaluated for print.',
        ],
        solution: '10',
        explanation:
          'x is bound to 2, y is bound to 2 + 3 = 5, and print receives 5 * 2 = 10.',
      },
      {
        id: 'wap-short-1',
        type: 'short-answer',
        title: 'Name the output function',
        prompt: 'Which built-in function writes a value to standard output? Type its name.',
        acceptedAnswers: ['print', 'print()', 'print function'],
        hints: ['You have used it in every example so far.', 'It is a built-in, not a module.'],
        solution: 'print',
        explanation:
          'print is a built-in function. It converts its arguments to text, separates them with spaces, and writes a newline by default.',
      },
      {
        id: 'wap-code-1',
        type: 'code',
        title: 'Build a labelled output',
        prompt:
          'Assign the integer 4 to a variable named bricks, then print exactly: Bricks: 4',
        hints: [
          'Use an f-string: f"Bricks: {bricks}".',
          'The colon and space are part of the required output.',
        ],
        starterCode: `# Create the variable and print the required line
`,
        tests: 'assert bricks == 4, "bricks should be the integer 4"',
        expectedOutput: 'Bricks: 4',
        solution: `bricks = 4
print(f"Bricks: {bricks}")`,
        explanation:
          'The f-string interpolates the value of bricks into the text. The variable must exist before the print statement runs.',
      },
    ],
  },
  {
    id: 'algorithms-precise-steps',
    bookId: 'programming-foundations',
    chapterId: 'thinking-in-programs',
    number: 3,
    title: 'Algorithms: Precise Steps',
    summary:
      'An algorithm is a procedure precise enough for a machine and clear enough for a human. Learn to remove ambiguity and test edge cases before writing code.',
    level: 'beginner',
    durationMinutes: 30,
    objectives: [
      'Define the properties of a correct algorithm: input, output, precision, finiteness, and effectiveness.',
      'Translate an ambiguous task into explicit steps and edge cases.',
      'Trace a linear search and spot off-by-one errors.',
      'Implement a small algorithm with a clear contract.',
    ],
    prerequisites: ['what-a-program-is'],
    skills: ['Algorithms', 'Problem decomposition', 'Edge cases'],
    stages: {
      understand: [
        {
          kind: 'p',
          text:
            'An algorithm is a finite sequence of unambiguous steps that turns an input into an output. "Sort the list nicely" is not an algorithm. "Repeatedly choose the smallest remaining item and append it" is closer, because each step is mechanical.',
        },
        {
          kind: 'list',
          items: [
            'Input: what the procedure receives and what assumptions it may make.',
            'Output: what it promises to produce.',
            'Precision: every step has one reasonable interpretation.',
            'Finiteness: it stops after a bounded number of steps.',
            'Effectiveness: each step is simple enough to actually perform.',
          ],
        },
        {
          kind: 'p',
          text:
            'A useful algorithm also states its edge cases: empty input, one item, duplicates, negative numbers, and values that are not found. Most beginner bugs live at the edges, not in the middle.',
        },
        {
          kind: 'callout',
          tone: 'info',
          title: 'Pseudocode is a thinking tool',
          text:
            'Write the steps in plain language before Python. If you cannot describe the loop in one sentence, the code will be harder to write and much harder to debug.',
        },
      ],
      analyze: [
        {
          kind: 'p',
          text:
            'Linear search checks each item until it finds the target. Trace it on the list below. Count comparisons, not lines of code.',
        },
        {
          kind: 'code',
          code: `def linear_search(items, target):
    for index, item in enumerate(items):
        if item == target:
            return index
    return -1

print(linear_search([4, 8, 15, 16], 15))
print(linear_search([4, 8, 15, 16], 99))`,
        },
        { kind: 'output', text: '2\n-1' },
        {
          kind: 'table',
          headers: ['Call', 'Comparisons', 'Result'],
          rows: [
            ['target = 15', '4, 8, 15 (three comparisons)', '2'],
            ['target = 99', 'all four items, then loop ends', '-1'],
            ['target = 4', 'one comparison', '0'],
          ],
        },
        {
          kind: 'callout',
          tone: 'warning',
          title: 'Off-by-one errors',
          text:
            'If the loop stops at len(items) - 1, the last item is never checked. If it runs to len(items), indexing fails. When an algorithm is wrong at the boundary, test the first and last positions explicitly.',
        },
        {
          kind: 'p',
          text:
            'Also notice the contract: the function returns an index, and -1 means "not found". That choice must be documented, because returning -1 is ambiguous if negative indices are meaningful to callers.',
        },
      ],
      build: [
        {
          kind: 'p',
          text:
            'Build a function that returns the largest number in a non-empty list. State the contract first, then handle the empty case deliberately instead of letting Python raise an unclear error.',
        },
        {
          kind: 'steps',
          items: [
            { title: 'Contract', text: 'Input: a list of numbers. Output: the largest number. Empty input raises ValueError.' },
            { title: 'Invariant', text: 'After each iteration, best is the largest value seen so far.' },
            { title: 'Edge case', text: 'Check for an empty list before assuming the first element exists.' },
          ],
        },
        {
          kind: 'code',
          caption: 'Editable example: maximum with an explicit contract',
          code: `def find_max(numbers):
    if not numbers:
        raise ValueError("find_max requires at least one number")

    best = numbers[0]
    for number in numbers[1:]:
        if number > best:
            best = number
    return best

print(find_max([3, 9, 2, 9]))
print(find_max([-5, -2, -8]))`,
        },
        { kind: 'output', text: '9\n-2' },
        {
          kind: 'callout',
          tone: 'tip',
          title: 'State the invariant',
          text:
            'The loop invariant is the sentence you would use to convince a reviewer the function is correct. If you cannot state it, add a test until you can.',
        },
      ],
      verify: [
        {
          kind: 'p',
          text:
            'The exercises below ask you to reason about algorithm properties, trace a loop, and implement a contract. Code is checked by running real assertions in Pyodide.',
        },
      ],
    },
    perspectives: {
      beginner:
        'Write the steps for a friend who follows instructions literally. Every time they ask "what do you mean?", you found an ambiguity to fix.',
      intermediate:
        'Complexity is part of the contract. Linear search is O(n) comparisons. Saying that out loud prevents you from using it on a million-item list when a set or a sorted structure would be appropriate.',
      advanced:
        'Algorithms are judged by invariants and failure modes, not just by the happy path. A production implementation also considers memory, stability, input mutation, and whether the comparison itself can raise or be expensive.',
    },
    examples: [
      {
        id: 'find-max',
        title: 'Maximum with a clear contract',
        description: 'Change the list to include duplicates or negative numbers.',
        editable: true,
        code: `def find_max(numbers):
    if not numbers:
        raise ValueError("find_max requires at least one number")

    best = numbers[0]
    for number in numbers[1:]:
        if number > best:
            best = number
    return best

print(find_max([3, 9, 2, 9]))`,
        expectedOutput: '9',
      },
    ],
    exercises: [
      {
        id: 'alg-mc-1',
        type: 'multiple-choice',
        title: 'Which property is missing?',
        prompt:
          '"Add up the numbers until it looks about right" fails which algorithmic property most directly?',
        options: ['Input', 'Output', 'Precision', 'Effectiveness'],
        correctIndex: 2,
        optionExplanations: [
          'The procedure receives numbers, so its input is stated.',
          'It promises a sum, so the output is stated.',
          'A stopping rule of "looks about right" has no single mechanical interpretation, so precision is missing.',
          'Adding numbers is an effective step; the problem is the vague stopping condition.',
        ],
        hints: ['The procedure has inputs and produces a sum.', 'The phrase "looks about right" is the clue.'],
        solution:
          'It fails precision. "Looks about right" has no single mechanical interpretation, so two people could stop at different points.',
        explanation:
          'An algorithm must be unambiguous. A vague stopping rule makes the result depend on judgement rather than on defined steps.',
      },
      {
        id: 'alg-predict-1',
        type: 'predict-output',
        title: 'Trace the loop',
        prompt: 'What does this program print? Type only the number.',
        code: `total = 0
for n in [1, 2, 3, 4]:
    total = total + n
print(total)`,
        expectedOutput: '10',
        hints: ['Track total after each iteration: 1, then 3, then 6, then 10.', 'The loop adds every value exactly once.'],
        solution: '10',
        explanation: 'The loop accumulates 1 + 2 + 3 + 4 = 10.',
      },
      {
        id: 'alg-short-1',
        type: 'short-answer',
        title: 'What does -1 mean here?',
        prompt:
          'In the linear_search example, what does the return value -1 represent? Answer in one or two words.',
        acceptedAnswers: ['not found', 'not found.', 'missing', 'no match', 'target not found'],
        hints: ['The loop finished without returning an index.', 'It is a sentinel value for an absent item.'],
        solution: 'not found',
        explanation:
          'The function returns an index when it finds the target. If the loop completes without a match, it returns -1 as a sentinel meaning "not found".',
      },
      {
        id: 'alg-code-1',
        type: 'code',
        title: 'Implement count_above',
        prompt:
          'Write count_above(numbers, threshold) that returns how many numbers are strictly greater than threshold. For an empty list it must return 0.',
        hints: [
          'Start a counter at 0 and loop over the list.',
          'Use a strict comparison: number > threshold.',
          'Return the counter after the loop, not inside it.',
        ],
        starterCode: `def count_above(numbers, threshold):
    # Return the number of values strictly greater than threshold
    pass
`,
        tests: `assert count_above([1, 5, 8], 4) == 2
assert count_above([], 10) == 0
assert count_above([5, 5], 5) == 0
assert count_above([-1, 0, 1], -2) == 3`,
        solution: `def count_above(numbers, threshold):
    count = 0
    for number in numbers:
        if number > threshold:
            count += 1
    return count`,
        explanation:
          'The strict comparison matters: values equal to the threshold are not counted. Returning after the loop ensures every item is inspected, and an empty list naturally returns 0.',
      },
    ],
  },
  {
    id: 'values-types-and-names',
    bookId: 'programming-foundations',
    chapterId: 'data-and-decisions',
    number: 4,
    title: 'Values, Types, and Names',
    summary:
      'Names are labels attached to objects. Types define which operations make sense. Identity and equality are different questions. Get these right and Python stops surprising you.',
    level: 'beginner',
    durationMinutes: 35,
    objectives: [
      'Explain dynamic typing and name binding in Python.',
      'Use int, float, str, bool, and None appropriately.',
      'Distinguish equality (==) from identity (is).',
      'Predict the effect of mutating an object through two names.',
    ],
    prerequisites: ['what-a-program-is'],
    skills: ['Types', 'Name binding', 'Mutability', 'Equality'],
    stages: {
      understand: [
        {
          kind: 'p',
          text:
            'In Python, every value is an object with a type. A name is not a fixed box with a type. A name is a reference to an object, and the same name can later point to a different object of a different type.',
        },
        {
          kind: 'code',
          code: `value = 42
print(type(value).__name__)

value = "forty-two"
print(type(value).__name__)`,
        },
        { kind: 'output', text: 'int\nstr' },
        {
          kind: 'p',
          text:
            'This is dynamic typing: types belong to objects, not to names. Static type checkers can still analyse your code, but at runtime Python checks operations when they execute.',
        },
        {
          kind: 'h',
          text: 'The core scalar types',
        },
        {
          kind: 'table',
          headers: ['Type', 'Examples', 'Typical use'],
          rows: [
            ['int', '0, 7, -12', 'counting, indices, exact arithmetic'],
            ['float', '2.5, 1e-3', 'measurements and approximate arithmetic'],
            ['str', '"brick", "42"', 'text and serialized data'],
            ['bool', 'True, False', 'conditions and flags'],
            ['NoneType', 'None', 'deliberate absence of a value'],
          ],
        },
        {
          kind: 'callout',
          tone: 'warning',
          title: 'Strings that look like numbers are still strings',
          text:
            'The string "42" is not the integer 42. Python will not silently convert it for arithmetic. Use int("42") or float("3.5") when you intentionally convert, and handle invalid input.',
        },
      ],
      analyze: [
        {
          kind: 'p',
          text:
            'Two names can point to the same mutable object. Changing the object through one name is visible through the other. This is aliasing, and it is the source of many "impossible" bugs.',
        },
        {
          kind: 'code',
          code: `first = [1, 2, 3]
second = first
second.append(4)

print(first)
print(first is second)`,
        },
        { kind: 'output', text: '[1, 2, 3, 4]\nTrue' },
        {
          kind: 'p',
          text:
            'If you want an independent list, copy it explicitly. A shallow copy duplicates the outer list but not the objects inside it.',
        },
        {
          kind: 'code',
          code: `first = [1, 2, 3]
second = first.copy()
second.append(4)

print(first)
print(second)
print(first is second, first == second)`,
        },
        { kind: 'output', text: '[1, 2, 3]\n[1, 2, 3, 4]\nFalse False' },
        {
          kind: 'callout',
          tone: 'info',
          title: '== asks a question, is asks a different one',
          text:
            '`==` asks whether two objects are equal in value. `is` asks whether they are the exact same object in memory. Use `is` for `None` and other sentinels. Do not compare booleans with `==` or `is` at all; write `if flag:` or `if not flag:`. Use `==` for ordinary value comparisons.',
        },
      ],
      build: [
        {
          kind: 'p',
          text:
            'Build a small profile formatter. It must convert incoming text to the right types, then produce one predictable line. This is the shape of real data handling: parse, validate, then format.',
        },
        {
          kind: 'steps',
          items: [
            { title: 'Parse', text: 'Convert the age text with int(). Do it once and store the result.' },
            { title: 'Validate', text: 'Reject negative ages with an explicit check.' },
            { title: 'Format', text: 'Use an f-string with a clear label and no hidden conversions.' },
          ],
        },
        {
          kind: 'code',
          caption: 'Editable example: parse and format',
          code: `raw_age = "34"
age = int(raw_age)

if age < 0:
    raise ValueError("age cannot be negative")

print(f"Age: {age} years")`,
        },
        { kind: 'output', text: 'Age: 34 years' },
        {
          kind: 'callout',
          tone: 'tip',
          title: 'Convert at the boundary',
          text:
            'Parse input as soon as it enters your program, then keep the internal value in its natural type. Passing strings around and converting everywhere is how type bugs multiply.',
        },
      ],
      verify: [
        {
          kind: 'p',
          text:
            'The exercises check type reasoning, aliasing, and a conversion function. Run the code exercises to get real interpreter feedback.',
        },
      ],
    },
    perspectives: {
      beginner:
        'Use type(value).__name__ when you are unsure. Print the value and its type together. Guessing is slower than one diagnostic line.',
      intermediate:
        'Immutability is a design tool. Integers, strings, and tuples cannot be changed in place, so sharing them is safe. Lists and dictionaries are mutable, so their ownership must be clear.',
      advanced:
        'CPython caches small integers and interns some strings, so is can appear to work for values it should not be used with. That implementation detail is not a language guarantee. Identity comparisons belong on sentinels and deliberately shared objects.',
    },
    examples: [
      {
        id: 'parse-age',
        title: 'Parse, validate, format',
        description: 'Try a non-numeric string to see the ValueError from int().',
        editable: true,
        code: `raw_age = "34"
age = int(raw_age)

if age < 0:
    raise ValueError("age cannot be negative")

print(f"Age: {age} years")`,
        expectedOutput: 'Age: 34 years',
      },
    ],
    exercises: [
      {
        id: 'types-mc-1',
        type: 'multiple-choice',
        title: 'Which statement is true?',
        prompt: 'Choose the most accurate statement about Python names and types.',
        options: [
          'A name has a fixed type that is chosen when the name is first created.',
          'Types belong to objects; a name can be rebound to an object of a different type.',
          'Python converts strings to numbers automatically during arithmetic.',
          'is and == always produce the same result for numbers and strings.',
        ],
        correctIndex: 1,
        optionExplanations: [
          'A name has no fixed type; it is a reference that can be rebound.',
          'Types belong to objects, and a name can point to a different type later.',
          'Python does not silently convert strings to numbers in arithmetic.',
          'is checks identity, while == checks value equality; they answer different questions.',
        ],
        hints: ['Think about rebinding value from 42 to "forty-two".', 'Dynamic typing is about objects and runtime checks.'],
        solution:
          'Types belong to objects. Names are references that can be rebound to different objects, including objects of different types.',
        explanation:
          'Python is dynamically typed: the object carries the type. Rebinding a name does not require a declaration, and arithmetic does not silently convert strings.',
      },
      {
        id: 'types-predict-1',
        type: 'predict-output',
        title: 'Predict the aliasing result',
        prompt: 'What does this program print? Type the list exactly as Python displays it.',
        code: `a = [1, 2]
b = a
b.append(3)
print(a)`,
        expectedOutput: '[1, 2, 3]',
        hints: ['b = a does not copy the list.', 'Both names reference the same list object.'],
        solution: '[1, 2, 3]',
        explanation:
          'Assignment copies the reference, not the list. append mutates the shared object, so a sees the change.',
      },
      {
        id: 'types-short-1',
        type: 'short-answer',
        title: 'Identity or equality?',
        prompt:
          'Which operator should you use to check whether a value is None? Type the operator.',
        acceptedAnswers: ['is', 'is none'],
        hints: ['None is a singleton sentinel.', 'PEP 8 recommends a specific identity operator for None comparisons.'],
        solution: 'is',
        explanation:
          'Use is None (and is not None). None is a singleton, so identity is the correct and conventional test. == can be overridden by user-defined equality.',
      },
      {
        id: 'types-code-1',
        type: 'code',
        title: 'Implement parse_positive_int',
        prompt:
          'Write parse_positive_int(text) that converts text to an int, raises ValueError for non-numeric input or values below 1, and returns the integer otherwise.',
        hints: [
          'int(text) already raises ValueError for non-numeric text; let it propagate.',
          'Check the numeric value after conversion, not the text.',
          'A value of 0 must be rejected because the contract says positive.',
        ],
        starterCode: `def parse_positive_int(text):
    # Convert, validate, return
    pass
`,
        tests: `assert parse_positive_int("7") == 7
assert parse_positive_int("1") == 1
for bad in ["0", "-3", "abc", ""]:
    try:
        parse_positive_int(bad)
    except ValueError:
        pass
    else:
        raise AssertionError(f"expected ValueError for {bad!r}")`,
        solution: `def parse_positive_int(text):
    value = int(text)
    if value < 1:
        raise ValueError("value must be positive")
    return value`,
        explanation:
          'int(text) handles invalid text. The explicit check enforces the positive part of the contract. Both failure paths raise the same exception type, which keeps the function predictable.',
      },
    ],
  },
  {
    id: 'control-flow',
    bookId: 'programming-foundations',
    chapterId: 'data-and-decisions',
    number: 5,
    title: 'Control Flow: Decisions and Loops',
    summary:
      'Programs become useful when they choose and repeat. Learn conditionals, iteration, truthiness, and the loop invariants that keep repetition correct.',
    level: 'beginner',
    durationMinutes: 40,
    objectives: [
      'Write if, elif, and else branches that cover all intended cases.',
      'Choose between for and while loops based on the stopping condition.',
      'Explain Python truthiness and avoid unnecessary comparisons.',
      'Use break, continue, and range deliberately.',
    ],
    prerequisites: ['values-types-and-names'],
    skills: ['Conditionals', 'Loops', 'Truthiness', 'Iteration'],
    stages: {
      understand: [
        {
          kind: 'p',
          text:
            'Control flow decides which statements run and how often. An if statement selects a branch. A for loop visits items from an iterable. A while loop repeats while a condition remains true.',
        },
        {
          kind: 'code',
          code: `score = 72

if score >= 90:
    band = "advanced"
elif score >= 70:
    band = "intermediate"
else:
    band = "beginner"

print(band)`,
        },
        { kind: 'output', text: 'intermediate' },
        {
          kind: 'callout',
          tone: 'info',
          title: 'Branches are checked in order',
          text:
            'The first true branch wins. If you put the >= 70 check before >= 90, a score of 95 would incorrectly be labelled intermediate. Order your conditions from most specific to least specific, or make them mutually exclusive.',
        },
        {
          kind: 'h',
          text: 'for versus while',
        },
        {
          kind: 'list',
          items: [
            'Use for when you know the collection or the number of repetitions.',
            'Use while when the stopping condition depends on state that changes inside the loop.',
            'Every while loop needs a believable reason to terminate. State that reason in a comment or, better, in the code structure.',
          ],
        },
        {
          kind: 'p',
          text:
            'Python truthiness lets conditions be concise: `0`, `0.0`, `""`, `[]`, `{}`, `set()`, `None`, and `False` are falsy. For built-in values, everything else is truthy. Use this when the question really is "is there anything here?", not as a way to hide a type check.',
        },
      ],
      analyze: [
        {
          kind: 'p',
          text:
            'Trace this loop and count how many times the body runs. Watch the update statement: forgetting it creates an infinite loop.',
        },
        {
          kind: 'code',
          code: `count = 0
while count < 3:
    print("brick", count)
    count += 1
print("done")`,
        },
        {
          kind: 'output',
          text: `brick 0
brick 1
brick 2
done`,
        },
        {
          kind: 'p',
          text:
            'Now compare a for loop over range. range(3) produces 0, 1, 2. The stop value is exclusive, which is convenient for indices but a common source of off-by-one errors.',
        },
        {
          kind: 'code',
          code: `for index in range(3):
    print(index)

for index in range(1, 4):
    print(index)`,
        },
        {
          kind: 'output',
          text: `0
1
2
1
2
3`,
        },
        {
          kind: 'callout',
          tone: 'warning',
          title: 'break and continue change the story',
          text:
            'break exits the nearest loop immediately. continue skips to the next iteration. Both are legitimate, but a loop with many breaks is usually clearer as a function with early returns.',
        },
      ],
      build: [
        {
          kind: 'p',
          text:
            'Build a number classifier with three branches and a loop that applies it to several values. The interesting part is making the branch conditions exhaustive and mutually exclusive.',
        },
        {
          kind: 'steps',
          items: [
            { title: 'Define the categories', text: 'negative, zero, small positive (1-9), and large positive (10+).' },
            { title: 'Order the checks', text: 'Handle negative and zero first, then split positives.' },
            { title: 'Iterate', text: 'Loop over a list of test values and print one labelled result per value.' },
          ],
        },
        {
          kind: 'code',
          caption: 'Editable example: exhaustive classification',
          code: `def classify(number):
    if number < 0:
        return "negative"
    if number == 0:
        return "zero"
    if number < 10:
        return "small positive"
    return "large positive"

for value in [-2, 0, 5, 12]:
    print(value, "->", classify(value))`,
        },
        {
          kind: 'output',
          text: `-2 -> negative
0 -> zero
5 -> small positive
12 -> large positive`,
        },
        {
          kind: 'callout',
          tone: 'tip',
          title: 'Early returns flatten nesting',
          text:
            'Returning as soon as a case is settled avoids deep else blocks. The final return is the default for every remaining case, which is easy to reason about.',
        },
      ],
      verify: [
        {
          kind: 'p',
          text:
            'The exercises include a trace, a truthiness question, and a FizzBuzz-style implementation. FizzBuzz is small, but it exposes condition ordering, modulo arithmetic, and loop range mistakes.',
        },
      ],
    },
    perspectives: {
      beginner:
        'Say the condition out loud as a sentence: "if score is at least 90". Then write exactly that. If the sentence is complicated, split it into a named boolean.',
      intermediate:
        'Prefer iteration over manual index arithmetic. enumerate gives you index and value together; zip walks two sequences in parallel. These remove a whole class of boundary bugs.',
      advanced:
        'Loop invariants are the real correctness tool. For a while loop, prove the condition eventually becomes false. For a for loop, prove the body preserves the property you claim after the loop. Also watch for mutation of the collection you are iterating over.',
    },
    examples: [
      {
        id: 'classify',
        title: 'Exhaustive classifier',
        description: 'Add more values to the list and confirm every case is covered.',
        editable: true,
        code: `def classify(number):
    if number < 0:
        return "negative"
    if number == 0:
        return "zero"
    if number < 10:
        return "small positive"
    return "large positive"

for value in [-2, 0, 5, 12]:
    print(value, "->", classify(value))`,
        expectedOutput: '-2 -> negative\n0 -> zero\n5 -> small positive\n12 -> large positive',
      },
    ],
    exercises: [
      {
        id: 'flow-mc-1',
        type: 'multiple-choice',
        title: 'Why does branch order matter?',
        prompt:
          'Given score = 95, what happens if the first branch is `if score >= 70` followed by `elif score >= 90`?',
        options: [
          'Both branches run and the last result wins.',
          'The >= 90 branch runs because it is more specific.',
          'The >= 70 branch runs and the >= 90 branch is skipped.',
          'Python raises an error because the branches overlap.',
        ],
        correctIndex: 2,
        optionExplanations: [
          'Only one branch of an if/elif chain runs; the last result does not win.',
          'The >= 90 branch is never reached because the earlier condition already matched.',
          'The >= 70 branch matches first, so the elif is skipped even though 95 also satisfies >= 90.',
          'Overlapping conditions are legal; they are a logic problem, not a Python error.',
        ],
        hints: ['Python evaluates elif only when the previous condition was false.', '95 satisfies >= 70.'],
        solution:
          'The >= 70 branch is true, so it runs. The elif is skipped entirely, even though 95 also satisfies >= 90.',
        explanation:
          'Branch selection is first-match. Put the narrowest condition first, or make conditions mutually exclusive.',
      },
      {
        id: 'flow-predict-1',
        type: 'predict-output',
        title: 'Trace the while loop',
        prompt: 'What does this program print? Type the output exactly, using new lines.',
        code: `n = 3
while n > 0:
    print(n)
    n -= 1
print("lift-off")`,
        expectedOutput: '3\n2\n1\nlift-off',
        hints: ['Print happens before the decrement.', 'The loop stops when n is 0.'],
        solution: '3\n2\n1\nlift-off',
        explanation:
          'n takes the values 3, 2, and 1. After the final decrement n becomes 0, the condition fails, and lift-off prints.',
      },
      {
        id: 'flow-short-1',
        type: 'short-answer',
        title: 'Truthiness',
        prompt:
          'For the condition `if items:`, which built-in empty list value makes the branch skip? Type the literal.',
        acceptedAnswers: ['[]'],
        hints: ['An empty collection is falsy.', 'Type the Python literal for an empty list.'],
        solution: '[]',
        explanation:
          'Empty collections are falsy in Python. `if items:` is a concise way to ask whether the collection is non-empty.',
      },
      {
        id: 'flow-code-1',
        type: 'code',
        title: 'Implement fizzbuzz_value',
        prompt:
          'Write fizzbuzz_value(n) returning "FizzBuzz" for multiples of both 3 and 5, "Fizz" for multiples of 3, "Buzz" for multiples of 5, and the number as a string otherwise.',
        hints: [
          'Check the combined case first: n % 15 == 0.',
          'After that, check 3 then 5, or 5 then 3; they are now mutually exclusive.',
          'Return str(n) as the default.',
        ],
        starterCode: `def fizzbuzz_value(n):
    # Return the correct label for n
    pass
`,
        tests: `assert fizzbuzz_value(15) == "FizzBuzz"
assert fizzbuzz_value(9) == "Fizz"
assert fizzbuzz_value(10) == "Buzz"
assert fizzbuzz_value(7) == "7"
assert fizzbuzz_value(30) == "FizzBuzz"`,
        solution: `def fizzbuzz_value(n):
    if n % 15 == 0:
        return "FizzBuzz"
    if n % 3 == 0:
        return "Fizz"
    if n % 5 == 0:
        return "Buzz"
    return str(n)`,
        explanation:
          'The combined case must come first. Once it is handled, the remaining multiples of 3 and 5 are mutually exclusive, so their order no longer matters. The default converts the integer to a string.',
      },
    ],
  },
  {
    id: 'reading-errors-and-debugging',
    bookId: 'programming-foundations',
    chapterId: 'trustworthy-programs',
    number: 7,
    title: 'Reading Errors and Debugging',
    summary:
      'A traceback is evidence, not an insult. Learn to read it from the bottom up, reproduce failures, shrink the problem, and test a hypothesis instead of guessing.',
    level: 'beginner',
    durationMinutes: 35,
    objectives: [
      'Read a Python traceback and identify the failing line and exception type.',
      'Distinguish syntax errors from runtime errors.',
      'Apply a reproduce, minimize, hypothesize, test, fix workflow.',
      'Write a function that fails with a clear, intentional error.',
    ],
    prerequisites: ['first-functions'],
    skills: ['Debugging', 'Exceptions', 'Tracebacks', 'Defensive design'],
    stages: {
      understand: [
        {
          kind: 'p',
          text:
            'When Python hits a problem it cannot continue through, it raises an exception. If nothing handles it, the interpreter prints a traceback and stops. The traceback records the call path and ends with the exception type and message.',
        },
        {
          kind: 'code',
          code: `def divide(a, b):
    return a / b

print(divide(10, 2))
print(divide(10, 0))`,
        },
        {
          kind: 'output',
          text: `5.0
Traceback (most recent call last):
  File "<stdin>", line 4, in <module>
  File "<stdin>", line 2, in divide
ZeroDivisionError: division by zero`,
        },
        {
          kind: 'callout',
          tone: 'info',
          title: 'Read tracebacks from the bottom',
          text:
            'The last line names the exception and explains it. The lines above show where execution was. Start at the bottom, then walk upward to find the line you control.',
        },
        {
          kind: 'h',
          text: 'Two broad failure times',
        },
        {
          kind: 'table',
          headers: ['Failure', 'When it happens', 'Example'],
          rows: [
            ['SyntaxError', 'Before any code runs, while parsing', 'forgot a colon or closing parenthesis'],
            ['Runtime error', 'While the failing statement executes', 'ZeroDivisionError, TypeError, KeyError'],
            ['Logic error', 'Code runs, but the result is wrong', 'off-by-one in a range'],
          ],
        },
        {
          kind: 'p',
          text:
            'Logic errors are the quiet ones. There is no traceback to read. You need a test, an assertion, or a printed intermediate value to expose the wrong assumption.',
        },
      ],
      analyze: [
        {
          kind: 'p',
          text:
            'Classify each error below before running it. Naming the failure is half the fix.',
        },
        {
          kind: 'code',
          code: `# Run each numbered block separately.

# 1
print("brick" + 3)

# 2
items = [1, 2, 3]
print(items[5])

# 3
name = "Ada"
print(nmae)`,
        },
        {
          kind: 'output',
          caption: 'Each failure shown from its own run',
          text: `TypeError: can only concatenate str (not "int") to str
IndexError: list index out of range
NameError: name 'nmae' is not defined`,
        },
        {
          kind: 'list',
          items: [
            'TypeError: an operation received a value of the wrong type.',
            'IndexError: a sequence was indexed outside its valid range.',
            'NameError: a name was used before it was bound in this scope.',
            'KeyError: a dictionary lookup used a key that is not present.',
            'ValueError: a value had the right type but an invalid content, such as int("abc").',
          ],
        },
        {
          kind: 'callout',
          tone: 'warning',
          title: 'Do not catch everything blindly',
          text:
            'A bare except: hides real bugs and can swallow KeyboardInterrupt. Catch the specific exception you can handle, and let unexpected failures surface with their traceback.',
        },
      ],
      build: [
        {
          kind: 'p',
          text:
            'Build a safe division function. It should return a result for valid input and raise a clear ValueError for invalid input. Intentional, specific errors are easier to debug than accidental ones.',
        },
        {
          kind: 'steps',
          items: [
            { title: 'Reproduce', text: 'Write the failing case as a test before changing the function.' },
            { title: 'Decide the contract', text: 'Is division by zero an error, a sentinel, or a default? Pick one and document it.' },
            { title: 'Fail clearly', text: 'Raise ValueError with a message that names the problem.' },
            { title: 'Verify both paths', text: 'Test the normal result and the raised exception.' },
          ],
        },
        {
          kind: 'code',
          caption: 'Editable example: an intentional failure',
          code: `def safe_divide(a, b):
    if b == 0:
        raise ValueError("cannot divide by zero")
    return a / b

print(safe_divide(9, 3))

try:
    safe_divide(9, 0)
except ValueError as error:
    print("handled:", error)`,
        },
        { kind: 'output', text: '3.0\nhandled: cannot divide by zero' },
        {
          kind: 'callout',
          tone: 'tip',
          title: 'The scientific method, in miniature',
          text:
            'Change one thing at a time. Predict what will happen. Run it. Compare the result with the prediction. If you change three things at once, you learn nothing from the result.',
        },
      ],
      verify: [
        {
          kind: 'p',
          text:
            'The exercises test traceback reading, exception classification, and a debugging repair. For the debug exercise, run the tests first to see the real failure before editing.',
        },
      ],
    },
    perspectives: {
      beginner:
        'Copy the last line of the traceback into a search engine along with the operation you attempted. Read the message literally. It usually names the exact type mismatch or missing name.',
      intermediate:
        'A good error message includes what was expected, what was received, and enough context to reproduce it. Raising ValueError("bad input") is technically correct and practically useless.',
      advanced:
        'Separate recoverable from unrecoverable failures. Use custom exception types at module boundaries, preserve the original cause with raise ... from error, and never log secrets from exception payloads. In production, structured logs and traces matter more than print debugging.',
    },
    examples: [
      {
        id: 'safe-divide',
        title: 'Intentional error handling',
        description: 'Remove the guard clause to see the unhandled traceback.',
        editable: true,
        code: `def safe_divide(a, b):
    if b == 0:
        raise ValueError("cannot divide by zero")
    return a / b

print(safe_divide(9, 3))

try:
    safe_divide(9, 0)
except ValueError as error:
    print("handled:", error)`,
        expectedOutput: '3.0\nhandled: cannot divide by zero',
      },
    ],
    exercises: [
      {
        id: 'err-mc-1',
        type: 'multiple-choice',
        title: 'Where do you start reading?',
        prompt: 'A traceback is printed. Where is the most useful starting point?',
        options: [
          'The first line, because it shows the entry point.',
          'The middle, because that is usually your function.',
          'The last line, because it names the exception and message.',
          'The line number of the file, because line numbers are always exact.',
        ],
        correctIndex: 2,
        optionExplanations: [
          'The first line only says that a traceback follows; it does not name the failure.',
          'The middle frames add context, but the diagnosis is at the end.',
          'The final line names the exception type and message, so it is the fastest starting point.',
          'Line numbers are useful, but they are not always exact after generated or transformed code.',
        ],
        hints: ['The message tells you what went wrong.', 'Then walk upward to see where it happened.'],
        solution:
          'Start at the bottom with the exception type and message, then walk upward through the call path to find the line you control.',
        explanation:
          'The final line gives the diagnosis. The frames above give the location and call chain. Starting at the top wastes time on context before you know the failure.',
      },
      {
        id: 'err-predict-1',
        type: 'predict-output',
        title: 'Name the exception',
        prompt: 'What does this program print? Type only the printed line.',
        code: `try:
    int("brick")
except ValueError as error:
    print(type(error).__name__)`,
        expectedOutput: 'ValueError',
        hints: ['The type is correct: it is a string. The content is not numeric.', 'It is not a TypeError.'],
        solution: 'ValueError',
        explanation:
          'int() received a string, which is the right type for parsing, but "brick" is not a valid integer literal. That is a ValueError, and type(error).__name__ prints the class name.',
      },
      {
        id: 'err-short-1',
        type: 'short-answer',
        title: 'Syntax or runtime?',
        prompt:
          'A missing colon after an if condition produces which exception type? Type the name exactly.',
        acceptedAnswers: ['SyntaxError', 'syntax error'],
        hints: ['It happens before any statement runs.', 'The parser catches it.'],
        solution: 'SyntaxError',
        explanation:
          'The parser cannot build a valid syntax tree, so the file never starts executing. Syntax errors are reported during compilation.',
      },
      {
        id: 'err-debug-1',
        type: 'debug',
        title: 'Repair the average function',
        prompt:
          'This function should return the arithmetic mean of a non-empty list. It currently fails the tests. Run the tests, read the failure, and fix it.',
        hints: [
          'Run the tests and read which assertion fails first.',
          'Compare the divisor with the number of items in the list.',
          'Use len(items) as the divisor, not len(items) - 1.',
        ],
        starterCode: `def average(items):
    total = 0
    for item in items:
        total += item
    return total / (len(items) - 1)
`,
        tests: `assert average([2, 4, 6]) == 4
assert average([10]) == 10
assert abs(average([1, 2]) - 1.5) < 1e-9`,
        solution: `def average(items):
    total = 0
    for item in items:
        total += item
    return total / len(items)`,
        explanation:
          'The original divides by len(items) - 1, which is the sample-size correction for a sample standard deviation, not the mean. The mean divides by the number of items.',
      },
    ],
  },
];
