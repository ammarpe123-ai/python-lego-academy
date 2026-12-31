import type { Lesson } from '../../types';

export const runningPythonLesson: Lesson = {
  id: 'running-python-and-first-steps',
  bookId: 'programming-foundations',
  chapterId: 'thinking-in-programs',
  number: 1,
  title: 'Run Python and Print Your First Line',
  summary:
    'Start with no assumptions. Write one instruction at a time, run it, and read what Python sends back. This lesson defines every word it uses.',
  level: 'beginner',
  durationMinutes: 25,
  objectives: [
    'Explain what Python, a program, code, and an interpreter are, in plain language.',
    'Run a one-line program and predict what appears on screen.',
    'Use print with text and with a calculation.',
    'Recognise a comment and a simple syntax error without panicking.',
  ],
  prerequisites: [],
  skills: ['Running code', 'print', 'Strings', 'Reading errors'],
  analogy:
    'A program is a written recipe. Python is the cook that follows it exactly. print is the moment the cook puts a plate on the table so you can see the result. If the recipe has a word the cook cannot read, the cook stops before cooking anything.',
  keyTerms: [
    {
      term: 'Python',
      definition:
        'A programming language: a carefully defined way of writing instructions that a computer can follow.',
    },
    {
      term: 'Code',
      definition: 'The text you write in a programming language. Code is read by a machine, not only by people.',
    },
    {
      term: 'Program',
      definition: 'A saved set of code that performs a job when it is run.',
    },
    {
      term: 'Interpreter',
      definition:
        'The program that reads your Python code and performs it. When people say "run Python", an interpreter is doing the work.',
    },
    {
      term: 'Function',
      definition:
        'A named action that can be reused. A function receives values in parentheses and does a job with them.',
    },
    {
      term: 'print',
      definition:
        'A built-in Python function that displays values as text. You call it by writing print followed by parentheses.',
    },
    {
      term: 'String',
      definition:
        'A piece of text. In Python a string is written inside quotes, for example "Hello" or \'Hello\'.',
    },
    {
      term: 'Argument',
      definition: 'A value you put inside a function’s parentheses so the function has something to work with.',
    },
    {
      term: 'Variable',
      definition:
        'A name attached to a value. After name = "Sam", the name name refers to the text "Sam". The = sign is not a question.',
    },
    {
      term: 'Operator',
      definition:
        'A symbol that combines values into a new value. The + operator joins two strings or adds two numbers.',
    },
    {
      term: 'Comment',
      definition: 'A note for humans. Python ignores everything from the # symbol to the end of that line.',
    },
    {
      term: 'Syntax error',
      definition:
        'A mistake in the shape of the code, such as a missing quote. Python reports it before running anything.',
    },
    {
      term: 'Traceback',
      definition:
        'The report Python shows when code fails. It names the file, the line, and the error type. Read the last line first.',
    },
  ],
  walkthrough: {
    description: 'Read each line, then say aloud what Python will do with it.',
    lines: [
      {
        code: 'print("Hello, world!")',
        explanation:
          'print is the function name. The text inside the quotes is one argument. Python displays Hello, world! without the quotes.',
      },
      {
        code: '# This line is a note for a human.',
        explanation:
          'The # starts a comment. Python skips the whole line, so it produces no output and cannot break the program with a typo inside the note.',
      },
      {
        code: 'print("I am learning Python.")',
        explanation:
          'A second string and a second print. Instructions run from top to bottom, so this line appears after the first one.',
      },
      {
        code: 'print(2 + 3)',
        explanation:
          'The argument is a calculation, not a string. Python works out 2 + 3 first, then prints the result: 5.',
      },
      {
        code: 'print("2 + 3")',
        explanation:
          'Quotes change the meaning completely. This prints the characters 2 + 3 exactly, because the text is a string rather than a calculation.',
      },
    ],
  },
  commonMistakes: [
    {
      mistake: 'Using a smart quote or forgetting the closing quote: print(“Hello)',
      fix: 'Use straight quotes on both sides: print("Hello"). A missing quote produces a SyntaxError.',
    },
    {
      mistake: 'Writing Print or PRINT instead of print.',
      fix: 'Python is case-sensitive. Function names must match exactly, including capital letters.',
    },
    {
      mistake: 'Expecting print("2 + 3") to calculate 5.',
      fix: 'Quotes make text. Remove the quotes around the whole expression when you want a calculation.',
    },
    {
      mistake: 'Panicking at a traceback and changing several lines at once.',
      fix: 'Read the last line first. It names the problem. Change one thing, run again, and compare with your prediction.',
    },
  ],
  stages: {
    understand: [
      {
        kind: 'p',
        text:
          'This course does not assume you have programmed before. A computer does only what an instruction says, in the order it is written. It does not guess your intention. Learning to write those instructions precisely is the whole skill.',
      },
      {
        kind: 'p',
        text:
          'The first instruction you need is print. It takes a value and displays it. A value can be text in quotes, a number, or a calculation.',
      },
      {
        kind: 'code',
        caption: 'One instruction',
        code: 'print("Hello, world!")',
      },
      { kind: 'output', text: 'Hello, world!' },
      {
        kind: 'callout',
        tone: 'info',
        title: 'Why start with print?',
        text:
          'A program that changes something you cannot see is hard to learn from. print makes the result visible, so you can compare what you expected with what really happened.',
      },
      {
        kind: 'p',
        text:
          'Text in quotes is called a string. A number without quotes is a number. The same characters mean different things depending on the quotes.',
      },
      {
        kind: 'code',
        code: `print("2 + 3")
print(2 + 3)`,
      },
      { kind: 'output', text: '2 + 3\n5' },
    ],
    analyze: [
      {
        kind: 'p',
        text:
          'Read this program before running it. How many lines appear? What exactly is on each line?',
      },
      {
        kind: 'code',
        code: `print("Brick one")
print("Brick two")
print(1 + 1)`,
      },
      { kind: 'output', text: 'Brick one\nBrick two\n2' },
      {
        kind: 'table',
        headers: ['Line', 'What Python does', 'Visible result'],
        rows: [
          ['1', 'displays the string Brick one', 'Brick one'],
          ['2', 'displays the string Brick two', 'Brick two'],
          ['3', 'calculates 1 + 1, then displays the number', '2'],
        ],
      },
      {
        kind: 'callout',
        tone: 'warning',
        title: 'The screen only shows output',
        text:
          'Variables and calculations can exist without any visible result. If you want to inspect a value while learning, print it. Silence is not proof that the value is correct.',
      },
      {
        kind: 'p',
        text:
          'Comments are for people. They do not run. Use them to record why code exists, not to restate what the next line obviously does.',
      },
    ],
    build: [
      {
        kind: 'p',
        text:
          'Build a two-line greeting. The first line creates a variable: a name attached to a value. The second line joins text to that value with the + operator.',
      },
      {
        kind: 'code',
        code: 'name = "Sam"',
      },
      {
        kind: 'p',
        text:
          'Read = as “is attached to”, not “equals”. The name name now refers to the string "Sam". Nothing is printed yet, because assignment creates a value without displaying it.',
      },
      {
        kind: 'steps',
        items: [
          {
            title: 'Create the name',
            text: 'A name is written on the left of = . The value is written on the right.',
          },
          {
            title: 'Join text',
            text: 'The + operator joins two strings into a new string. It does not add spaces for you.',
          },
          {
            title: 'Print the result',
            text: 'Wrap the joined value in print so you can see it.',
          },
        ],
      },
      {
        kind: 'code',
        caption: 'Editable example: greeting',
        code: `name = "Sam"
print("Hello, " + name + "!")
print("Welcome to Python.")`,
      },
      { kind: 'output', text: 'Hello, Sam!\nWelcome to Python.' },
      {
        kind: 'callout',
        tone: 'tip',
        title: 'Predict before you run',
        text:
          'Say the output aloud before pressing Run. If your prediction and the real output differ, you have found a precise misunderstanding. That is more useful than seeing the right answer by accident.',
      },
    ],
    verify: [
      {
        kind: 'p',
        text:
          'The exercises start with reading code, then move to writing and repairing it. Use the hints before the solution. Code checks run real Python in your browser.',
      },
    ],
  },
  perspectives: {
    beginner:
      'Write one line, run it, read the output. Then add the next line. Short cycles build confidence faster than copying a long program you cannot explain.',
    intermediate:
      'Python is case-sensitive, indentation matters later, and strings are a sequence of characters. print converts values to text and separates multiple arguments with a space by default.',
    advanced:
      'print writes to standard output, which can be redirected. In production code, structured logging usually replaces print because it carries levels, timestamps, and context. The beginner habit still matters: make behaviour observable so you can test it.',
  },
  examples: [
    {
      id: 'first-greeting',
      title: 'A first greeting',
      description: 'Run it, then change the name and run again.',
      editable: true,
      code: `name = "Sam"
print("Hello, " + name + "!")
print("Welcome to Python.")`,
      expectedOutput: 'Hello, Sam!\nWelcome to Python.',
    },
  ],
  exercises: [
    {
      id: 'first-mc-1',
      type: 'multiple-choice',
      title: 'Which line is a comment?',
      prompt: 'Which line does Python ignore completely?',
      options: [
        'print("# not a comment")',
        '# explain the next step',
        'print("Hello")',
        'name = "Ada"',
      ],
      correctIndex: 1,
      optionExplanations: [
        'Inside quotes the # is ordinary text, so Python prints it. It is not a comment.',
        'A # outside quotes starts a comment, and the rest of the line is ignored.',
        'This is a normal function call and it runs.',
        'This assignment runs and binds a name.',
      ],
      hints: ['Look for a # that is not inside quotes.', 'Inside a string, # is just a character.'],
      solution: '# explain the next step',
      explanation:
        'A comment begins with # outside a string. Python ignores the rest of that line. Inside quotes, # is ordinary text.',
    },
    {
      id: 'first-mc-2',
      type: 'multiple-choice',
      title: 'What is a string?',
      prompt: 'Which value is a string?',
      options: ['42', '3.5', '"42"', 'True'],
      correctIndex: 2,
      optionExplanations: [
        '42 without quotes is an integer.',
        '3.5 without quotes is a floating-point number.',
        '"42" is text because it is inside quotes, even though it looks numeric.',
        'True is a boolean value, not a string.',
      ],
      hints: ['Look for quotation marks.', 'Digits inside quotes are still text.'],
      solution: '"42"',
      explanation:
        'Quotes make a string. "42" is text, while 42 is an integer. That difference matters as soon as you do arithmetic or input validation.',
    },
    {
      id: 'first-predict-1',
      type: 'predict-output',
      title: 'Quotes change the answer',
      prompt: 'What exactly does this program print? Type both lines.',
      code: `print("2 + 3")
print(2 + 3)`,
      expectedOutput: '2 + 3\n5',
      hints: [
        'The first line has quotes around the whole expression.',
        'The second line asks Python to calculate.',
      ],
      solution: '2 + 3\n5',
      explanation:
        'The first print receives a string and displays it unchanged. The second receives a calculation, so Python evaluates 2 + 3 before printing 5.',
    },
    {
      id: 'first-short-1',
      type: 'short-answer',
      title: 'Which symbol starts a comment?',
      prompt: 'Type the single character that starts a Python comment.',
      acceptedAnswers: ['#', 'hash', 'hashtag', 'number sign'],
      hints: ['It appears at the start of a note line.', 'It is not a slash.'],
      solution: '#',
      explanation:
        'The # character starts a comment. Everything after it on that line is ignored by Python.',
    },
    {
      id: 'first-code-1',
      type: 'code',
      title: 'Print two exact lines',
      prompt:
        'Write a program that prints exactly these two lines, in this order: `Hello, world!` and `Ready to build.`',
      hints: [
        'Use two print calls, one per line.',
        'Spelling, punctuation, and capital letters must match exactly.',
      ],
      starterCode: `# Print the two required lines
`,
      tests: 'assert True',
      expectedOutput: 'Hello, world!\nReady to build.',
      solution: `print("Hello, world!")
print("Ready to build.")`,
      explanation:
        'Each print call writes one line. The exact text inside the quotes becomes the visible output, so punctuation and capital letters matter.',
    },
    {
      id: 'first-debug-1',
      type: 'debug',
      title: 'Repair the missing quote',
      prompt:
        'This program cannot run because a quote is missing. Run the checks, read the error, and fix only that problem.',
      hints: [
        'A string needs a quote at the start and at the end.',
        'The closing quote after the exclamation mark is missing.',
      ],
      starterCode: `print("Hello, world!)`,
      tests: 'assert True',
      expectedOutput: 'Hello, world!',
      solution: `print("Hello, world!")`,
      explanation:
        'A SyntaxError happens before any line runs. The string was never closed, so Python could not understand the shape of the code.',
    },
    {
      id: 'first-code-2',
      type: 'code',
      independent: true,
      title: 'Independent: a personal sign',
      prompt:
        'Create a variable named language with the value "Python". Then print exactly: I am learning Python',
      hints: [
        'Assign the string to language on one line.',
        'Join three pieces: "I am learning " + language.',
      ],
      starterCode: `# Create language, then print the required sentence
`,
      tests: `assert language == "Python", "language should be the string Python"`,
      expectedOutput: 'I am learning Python',
      solution: `language = "Python"
print("I am learning " + language)`,
      explanation:
        'The variable stores the string, and + joins it to the text before it. The space after learning is part of the first string.',
    },
  ],
  references: [
    {
      title: 'The Python Tutorial: Using the Python Interpreter',
      url: 'https://docs.python.org/3/tutorial/interpreter.html',
      note: 'Official documentation for running Python.',
    },
    {
      title: 'Python Built-in Functions: print',
      url: 'https://docs.python.org/3/library/functions.html#print',
      note: 'The exact behaviour of print, including separators and line endings.',
    },
    {
      title: 'Python Language Reference: Lexical analysis',
      url: 'https://docs.python.org/3/reference/lexical_analysis.html',
      note: 'Comments, strings, and the rules the parser follows.',
    },
  ],
  recap: [
    'A program is a sequence of instructions. Python runs them from top to bottom.',
    'print displays values so you can compare expectations with reality.',
    'Text in quotes is a string; numbers without quotes can be calculated.',
    'A # starts a comment, which Python ignores.',
    'A syntax error stops the program before any instruction runs.',
  ],
  nextSteps: [
    'Change the greeting example and predict the output before running it.',
    'Continue to "What a Program Really Is" to separate state, expressions, and side effects.',
    'Open the Python Lab and run a single print line of your own.',
  ],
};
