import type { Lesson } from '../../types';

export const firstFunctionsLesson: Lesson = {
  id: 'first-functions',
  bookId: 'programming-foundations',
  chapterId: 'reusable-steps',
  number: 6,
  title: 'First Functions: Name a Job',
  summary:
    'A function is a named job with inputs and one result. Learn to define one, call it, pass values in, and return a value out.',
  level: 'beginner',
  durationMinutes: 30,
  objectives: [
    'Distinguish defining a function from calling it.',
    'Pass arguments into parameters and return a value.',
    'Explain why print and return are not the same thing.',
    'Write and repair a small function that another program can reuse.',
  ],
  prerequisites: ['control-flow', 'values-types-and-names'],
  skills: ['Functions', 'Parameters', 'Return values', 'Reuse'],
  analogy:
    'A function is a labelled tool in a workshop. The label says what job it does. You hand it materials (arguments), it does the work, and it hands back a finished part (the return value). If the tool only shouts the answer across the room, that is print. If it hands you the part, that is return.',
  keyTerms: [
    {
      term: 'Function',
      definition: 'A named block of code that performs one job and can be used again by its name.',
    },
    {
      term: 'Definition',
      definition:
        'The code that creates a function. It starts with def, names the function, and lists its parameters. Defining a function does not run its body.',
    },
    {
      term: 'Call',
      definition: 'Using a function by writing its name followed by parentheses, for example greet("Ada").',
    },
    {
      term: 'Parameter',
      definition: 'A name inside the function definition that receives a value when the function is called.',
    },
    {
      term: 'Argument',
      definition: 'The actual value supplied in a call. In greet("Ada"), "Ada" is the argument.',
    },
    {
      term: 'return',
      definition:
        'A statement that ends the function and hands a value back to the caller. Code after return in that function does not run.',
    },
    {
      term: 'Return value',
      definition: 'The value a call produces. It can be printed, stored in a variable, or passed to another function.',
    },
    {
      term: 'Keyword',
      definition: 'A reserved word with special meaning, such as def and return. You cannot use it as a name.',
    },
  ],
  walkthrough: {
    description: 'This program defines one function and then uses it twice.',
    lines: [
      {
        code: 'def greet(name):',
        explanation:
          'def starts a definition. greet is the function name. name is the parameter that will receive a value later. The colon says a block follows.',
      },
      {
        code: '    message = "Hello, " + name',
        explanation:
          'The indented line is the function body. It joins the text Hello, with whatever name holds.',
      },
      {
        code: '    return message',
        explanation:
          'return hands the string back to whoever called the function. It does not display anything by itself.',
      },
      {
        code: 'first = greet("Ada")',
        explanation:
          'The call passes "Ada" as the argument. name becomes "Ada", the body builds "Hello, Ada", and that value is stored in first.',
      },
      {
        code: 'print(first)',
        explanation: 'print now displays the returned value. Calling the function alone would produce no visible output.',
      },
      {
        code: 'print(greet("Lin"))',
        explanation:
          'The same function runs again with a different argument. A function is reusable: one definition, many calls.',
      },
    ],
  },
  commonMistakes: [
    {
      mistake: 'Forgetting the parentheses: first = greet',
      fix: 'A function name without parentheses refers to the function itself, not its result. Use greet("Ada").',
    },
    {
      mistake: 'Using print inside a function when the caller needs the value.',
      fix: 'return the value. print only writes text; return makes the value available to the rest of the program.',
    },
    {
      mistake: 'Forgetting to return, so the call produces None.',
      fix: 'A function without return gives back None. Add return result at the end of the body.',
    },
    {
      mistake: 'Indenting the body incorrectly or not at all.',
      fix: 'The body must be indented consistently, usually four spaces. Python uses indentation to know what belongs to the function.',
    },
  ],
  stages: {
    understand: [
      {
        kind: 'p',
        text:
          'A function packages a job. It has a name, zero or more inputs, a body, and usually one output. Packaging matters because you can test it once and then reuse it without copying the code.',
      },
      {
        kind: 'list',
        items: [
          'Definition: writes the recipe. Creating it does not cook anything.',
          'Call: asks for the job to be done now, with specific inputs.',
          'Parameter: the name used inside the recipe for an input.',
          'Argument: the real value supplied at the call.',
          'Return value: the result handed back to the caller.',
        ],
      },
      {
        kind: 'callout',
        tone: 'info',
        title: 'print is not return',
        text:
          'print shows a value on screen and gives back None. return gives a value to the caller and produces no screen output. If another line needs the result, you need return.',
      },
      {
        kind: 'code',
        code: `def double(number):
    return number * 2

print(double(5))
print(double(5) + 1)`,
      },
      { kind: 'output', text: '10\n11' },
      {
        kind: 'p',
        text:
          'The second print can add 1 because double(5) produces the number 10. If double had only printed, the result would be None and the addition would fail.',
      },
    ],
    analyze: [
      {
        kind: 'p',
        text:
          'Trace the calls. Write down the value of each parameter and the value returned before you read the output.',
      },
      {
        kind: 'code',
        code: `def add(a, b):
    return a + b

total = add(3, 4)
print(total)
print(add(total, 10))`,
      },
      { kind: 'output', text: '7\n17' },
      {
        kind: 'table',
        headers: ['Call', 'Values inside', 'Returns'],
        rows: [
          ['add(3, 4)', 'a = 3, b = 4', '7'],
          ['add(total, 10) with total = 7', 'a = 7, b = 10', '17'],
        ],
      },
      {
        kind: 'callout',
        tone: 'warning',
        title: 'Arguments are matched by position',
        text:
          'In add(3, 4), 3 goes to a and 4 goes to b. Swapping them changes the meaning when the parameters are not interchangeable. Later you will see keyword arguments, which name each value at the call.',
      },
      {
        kind: 'p',
        text:
          'A function can call another function. This is composition: small, testable jobs combined into a larger behaviour.',
      },
    ],
    build: [
      {
        kind: 'p',
        text:
          'Build a scoring helper. It receives a score, decides a label, and returns the label so the caller can print or store it.',
      },
      {
        kind: 'steps',
        items: [
          { title: 'Name the job', text: 'describe_score says what it does, not how it does it.' },
          { title: 'Choose one input', text: 'The score parameter receives a number on each call.' },
          {
            title: 'Return exactly one result',
            text: 'Return a string. Let the caller decide whether to print it.',
          },
          {
            title: 'Test the boundaries',
            text: 'Check below, on, and above each cutoff rather than only the middle.',
          },
        ],
      },
      {
        kind: 'code',
        caption: 'Editable example: describe_score',
        code: `def describe_score(score):
    if score >= 90:
        return "excellent"
    if score >= 70:
        return "good"
    if score >= 50:
        return "passing"
    return "needs practice"

for value in [95, 82, 50, 49]:
    print(value, describe_score(value))`,
      },
      {
        kind: 'output',
        text: '95 excellent\n82 good\n50 passing\n49 needs practice',
      },
      {
        kind: 'callout',
        tone: 'tip',
        title: 'One job, one return value',
        text:
          'A function that returns a label is easy to test. A function that prints a label while also saving a file is hard to test because it has several effects. Keep the first functions small and predictable.',
      },
    ],
    verify: [
      {
        kind: 'p',
        text:
          'These checks ask you to read a call, predict a return value, complete a function, repair one, and write an independent helper. Code and prediction checks run real Python in your browser.',
      },
    ],
  },
  perspectives: {
    beginner:
      'Think of the function name as a button. The parameters are the sockets, the arguments are the plugs, and the return value is what comes out of the machine.',
    intermediate:
      'Functions create a local scope. Parameters and body variables exist only during the call unless returned or saved. A function without an explicit return produces None.',
    advanced:
      'Good functions have a narrow contract, no hidden global state, and an obvious failure mode. Pure functions are easiest to test. Mixing I/O with calculation makes both harder to verify and reuse.',
  },
  examples: [
    {
      id: 'first-describe-score',
      title: 'A function with a clear contract',
      description: 'Change a value in the list and predict the new label.',
      editable: true,
      code: `def describe_score(score):
    if score >= 90:
        return "excellent"
    if score >= 70:
        return "good"
    if score >= 50:
        return "passing"
    return "needs practice"

for value in [95, 82, 50, 49]:
    print(value, describe_score(value))`,
      expectedOutput: '95 excellent\n82 good\n50 passing\n49 needs practice',
    },
  ],
  exercises: [
    {
      id: 'fn-mc-1',
      type: 'multiple-choice',
      title: 'Definition or call?',
      prompt: 'Which line calls a function rather than defining one?',
      options: ['def greet(name):', 'greet("Ada")', 'return "Hello"', 'def greet():'],
      correctIndex: 1,
      optionExplanations: [
        'def begins a definition. The body does not run yet.',
        'A name followed by parentheses supplies an argument, so this is a call.',
        'return appears inside a definition and ends a call.',
        'This is another definition, this time with no parameters.',
      ],
      hints: ['A call has no def and supplies real values.', 'Look for parentheses with an argument.'],
      solution: 'greet("Ada")',
      explanation:
        'def creates the function. A call uses the name later with parentheses and arguments.',
    },
    {
      id: 'fn-mc-2',
      type: 'multiple-choice',
      title: 'What does a missing return give?',
      prompt: 'What does a function without any return statement produce when called?',
      options: ['0', 'an empty string', 'None', 'an error'],
      correctIndex: 2,
      optionExplanations: [
        '0 is a number. Python does not assume a number default.',
        'An empty string is still a string value, not the default.',
        'Python functions return None when no return statement provides a value.',
        'The call is valid; the result is simply None.',
      ],
      hints: ['Python has a special value for “no value”.', 'You have seen it in the list.sort() lesson.'],
      solution: 'None',
      explanation:
        'A function without return completes and produces None. That is why storing the result of a function that only prints gives None.',
    },
    {
      id: 'fn-predict-1',
      type: 'predict-output',
      title: 'Trace two calls',
      prompt: 'What does this program print? Type both lines.',
      code: `def add(a, b):
    return a + b

total = add(3, 4)
print(total)
print(add(total, 10))`,
      expectedOutput: '7\n17',
      hints: ['The first call returns 7.', 'The second call uses total, which is 7.'],
      solution: '7\n17',
      explanation:
        'add(3, 4) returns 7 and total stores it. add(7, 10) returns 17, which the second print displays.',
    },
    {
      id: 'fn-short-1',
      type: 'short-answer',
      title: 'Which keyword hands a value back?',
      prompt: 'Type the Python keyword that ends a function and gives a value to the caller.',
      acceptedAnswers: ['return'],
      hints: ['It is not print.', 'The keyword appears inside the function body.'],
      solution: 'return',
      explanation:
        'return hands a value back to the caller. print only displays text and returns None.',
    },
    {
      id: 'fn-code-1',
      type: 'code',
      title: 'Complete double',
      prompt: 'Write double(number) that returns the number multiplied by 2.',
      hints: ['Use the * operator.', 'Return the calculation rather than printing it.'],
      starterCode: `def double(number):
    # Return twice the number
    pass
`,
      tests: `assert double(4) == 8
assert double(-3) == -6
assert double(0) == 0`,
      solution: `def double(number):
    return number * 2`,
      explanation:
        'The function receives one parameter and returns number * 2. The caller can print, store, or combine that value.',
    },
    {
      id: 'fn-debug-1',
      type: 'debug',
      title: 'Repair a function that returns None',
      prompt:
        'This function should return a greeting, but the checks fail. Run them, read the result, and repair the function.',
      hints: [
        'Inside the function, message is built correctly.',
        'Nothing hands message back to the caller.',
      ],
      starterCode: `def greeting(name):
    message = "Hello, " + name

print(greeting("Ada"))`,
      tests: `assert greeting("Ada") == "Hello, Ada"
assert greeting("Lin") == "Hello, Lin"`,
      expectedOutput: 'Hello, Ada',
      solution: `def greeting(name):
    message = "Hello, " + name
    return message

print(greeting("Ada"))`,
      explanation:
        'Without return, the call produces None, so the comparison fails and print displays None. Adding return message hands the string to the caller.',
    },
    {
      id: 'fn-code-2',
      type: 'code',
      independent: true,
      title: 'Independent: describe a temperature',
      prompt:
        'Write describe_temperature(celsius) that returns "freezing" for values at or below 0, "cold" for values up to and including 15, "mild" up to and including 25, and "hot" above 25. Return a string in every case.',
      hints: [
        'Check freezing first, then cold, then mild, then the default.',
        'Use <= for the upper bound of each range.',
        'Return, do not print, so the hidden checks can compare the value.',
      ],
      starterCode: `def describe_temperature(celsius):
    # Return the correct label
    pass
`,
      tests: `assert describe_temperature(-5) == "freezing"
assert describe_temperature(0) == "freezing"
assert describe_temperature(15) == "cold"
assert describe_temperature(16) == "mild"
assert describe_temperature(25) == "mild"
assert describe_temperature(26) == "hot"`,
      solution: `def describe_temperature(celsius):
    if celsius <= 0:
        return "freezing"
    if celsius <= 15:
        return "cold"
    if celsius <= 25:
        return "mild"
    return "hot"`,
      explanation:
        'Each branch handles the values not caught by earlier branches. Because the checks are ordered, a value of 0 is freezing and 26 falls through to hot.',
    },
  ],
  references: [
    {
      title: 'The Python Tutorial: Defining Functions',
      url: 'https://docs.python.org/3/tutorial/controlflow.html#defining-functions',
      note: 'Official introduction to def, parameters, and return.',
    },
    {
      title: 'Python Built-in Functions: print',
      url: 'https://docs.python.org/3/library/functions.html#print',
      note: 'Why print returns None.',
    },
    {
      title: 'PEP 8: Function names',
      url: 'https://peps.python.org/pep-0008/#function-and-variable-names',
      note: 'Naming conventions for readable functions.',
    },
  ],
  recap: [
    'def defines a function; a call runs it.',
    'Arguments fill parameters in order.',
    'return hands a value back; print only displays one.',
    'A function without return produces None.',
    'Small functions with one clear job are easier to test and reuse.',
  ],
  nextSteps: [
    'Rewrite one long block from an earlier lesson as two small functions.',
    'Explain the difference between print and return without looking at this page.',
    'Continue to the debugging lesson to learn how failures are reported inside functions.',
  ],
};
