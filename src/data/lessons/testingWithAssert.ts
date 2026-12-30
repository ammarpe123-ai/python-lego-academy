import type { Lesson } from '../../types';

export const testingWithAssertLesson: Lesson = {
  id: 'testing-with-assert',
  bookId: 'python-core',
  chapterId: 'testing-your-work',
  number: 7,
  title: 'Testing Your Work with assert',
  summary:
    'Turn a claim about your code into an executable check. Learn expected versus actual values, edge cases, and why a passing test is evidence rather than proof.',
  level: 'beginner',
  durationMinutes: 30,
  objectives: [
    'Write an assertion that compares an actual result with an expected value.',
    'Read an AssertionError and trace it back to a failing case.',
    'Choose useful test cases, including boundaries and invalid input.',
    'Explain what a passing test does and does not prove.',
  ],
  prerequisites: ['first-functions', 'reading-errors-and-debugging'],
  skills: ['Testing', 'Assertions', 'Edge cases', 'Debugging'],
  analogy:
    'A test is a smoke alarm. You do not look at it all day. It stays quiet while things are fine and sounds immediately when the condition you care about becomes false. A silent alarm does not prove the whole house is safe; it only proves that this one sensor did not trigger.',
  keyTerms: [
    {
      term: 'Test',
      definition:
        'Code that checks another piece of code and reports whether the observed behaviour matches the expectation.',
    },
    {
      term: 'Assertion',
      definition:
        'A statement of a condition that must be true at that point. If it is false, Python raises AssertionError.',
    },
    {
      term: 'assert',
      definition:
        'The Python keyword that performs an assertion: assert condition, optionally followed by a message.',
    },
    {
      term: 'Expected value',
      definition: 'The result the test says should happen, written by the person who wrote the test.',
    },
    {
      term: 'Actual value',
      definition: 'The result the code really produced when the test ran.',
    },
    {
      term: 'Edge case',
      definition:
        'An input at or beyond a boundary, such as an empty list, zero, a negative number, or the first and last valid position.',
    },
    {
      term: 'Regression',
      definition:
        'A bug that reappears after it was previously fixed. A test makes a regression visible immediately.',
    },
  ],
  walkthrough: {
    description: 'This program defines a small function and checks three claims about it.',
    lines: [
      {
        code: 'def add(a, b):',
        explanation: 'The function under test. It has one job: return the sum of its two inputs.',
      },
      {
        code: '    return a + b',
        explanation: 'The implementation. A test cannot tell you this is correct in general; it checks specific cases.',
      },
      {
        code: 'assert add(2, 3) == 5',
        explanation:
          'The left side is the actual value. The right side is the expected value. If they are unequal, Python raises AssertionError and stops.',
      },
      {
        code: 'assert add(-1, 1) == 0',
        explanation:
          'A second case checks positive and negative numbers together. One passing case does not cover this path.',
      },
      {
        code: 'assert add(0, 0) == 0, "zero plus zero should be zero"',
        explanation:
          'The string after the comma is the failure message. It appears only when the assertion fails, and it should explain the intent.',
      },
      {
        code: 'print("All checks passed")',
        explanation:
          'This line runs only because every assertion above was true. If any assertion failed, execution would have stopped before this print.',
      },
    ],
  },
  commonMistakes: [
    {
      mistake: 'Writing assert add(2, 3) without comparing to an expected value.',
      fix: 'An assertion needs a condition that is true or false. Write assert add(2, 3) == 5.',
    },
    {
      mistake: 'Only testing the happy path.',
      fix: 'Add boundaries and invalid input. Bugs cluster at zero, one, empty, duplicates, and the last valid position.',
    },
    {
      mistake: 'Using the same expression on both sides of ==.',
      fix: 'Compare an actual call with a literal expected value computed by hand. Otherwise the test repeats the bug.',
    },
    {
      mistake: 'Assuming a green test suite proves the code is correct.',
      fix: 'Tests check the cases you wrote. They are evidence about those cases, not a proof about every input.',
    },
  ],
  stages: {
    understand: [
      {
        kind: 'p',
        text:
          'A test turns "I think this works" into a claim a machine can check. The claim has three parts: a setup, an action, and an expected result. assert encodes the comparison.',
      },
      {
        kind: 'code',
        code: `def is_even(number):
    return number % 2 == 0

assert is_even(4) is True
assert is_even(7) is False
print("even-number checks passed")`,
      },
      { kind: 'output', text: 'even-number checks passed' },
      {
        kind: 'callout',
        tone: 'info',
        title: 'A test that never fails is suspicious',
        text:
          'If you never see a test fail, you do not yet know it can detect anything. Temporarily break the code, confirm the test fails, then restore the code. That is how you test the test.',
      },
      {
        kind: 'p',
        text:
          'Boundaries matter more than the middle. For a function that classifies scores, test just below, exactly at, and just above each cutoff.',
      },
      {
        kind: 'table',
        headers: ['Kind of case', 'Example for a score classifier', 'Why'],
        rows: [
          ['Typical value', '82', 'shows the normal path'],
          ['Boundary', '90 and 89', 'the cutoff decides two different labels'],
          ['Extreme', '0 and 100', 'checks the ends of the allowed range'],
          ['Invalid', '-1 or "90"', 'documents behaviour outside the contract'],
        ],
      },
    ],
    analyze: [
      {
        kind: 'p',
        text:
          'The function below has a bug. Run the assertions mentally, then decide which one fails first.',
      },
      {
        kind: 'code',
        code: `def average(items):
    return sum(items) / (len(items) - 1)

print(average([2, 4, 6]))
assert average([2, 4, 6]) == 4
print("passed")`,
      },
      {
        kind: 'output',
        text: `6.0
Traceback (most recent call last):
  ...
AssertionError`,
      },
      {
        kind: 'callout',
        tone: 'warning',
        title: 'The first failing assertion stops the program',
        text:
          'Later assertions do not run. Fix and re-run to reveal the next failure. Do not assume the first failure is the only problem.',
      },
      {
        kind: 'p',
        text:
          'The expected value must be independent of the implementation. Writing assert average(items) == sum(items) / len(items) repeats the intended formula, but it can still hide a misunderstanding if the formula itself is wrong. Prefer literal examples you can verify by hand.',
      },
    ],
    build: [
      {
        kind: 'p',
        text:
          'Build a clamp function and a small test set. clamp(value, low, high) returns low when value is below low, high when above high, and the value otherwise.',
      },
      {
        kind: 'steps',
        items: [
          { title: 'State the contract', text: 'Which inputs are allowed? What happens if low is greater than high?' },
          { title: 'Write the function', text: 'Handle the two boundaries and the normal case.' },
          { title: 'Write assertions', text: 'Use literal expected values at, below, and above each boundary.' },
          {
            title: 'Break it on purpose',
            text: 'Change a comparison to confirm the tests fail, then restore it.',
          },
        ],
      },
      {
        kind: 'code',
        caption: 'Editable example: clamp with checks',
        code: `def clamp(value, low, high):
    if value < low:
        return low
    if value > high:
        return high
    return value

assert clamp(5, 0, 10) == 5
assert clamp(-2, 0, 10) == 0
assert clamp(42, 0, 10) == 10
assert clamp(0, 0, 10) == 0
assert clamp(10, 0, 10) == 10
print("clamp checks passed")`,
      },
      { kind: 'output', text: 'clamp checks passed' },
      {
        kind: 'callout',
        tone: 'tip',
        title: 'A failure message should explain intent',
        text:
          'assert clamp(-2, 0, 10) == 0, "values below low should be raised to low" tells the next reader what rule was broken, not merely which numbers differed.',
      },
    ],
    verify: [
      {
        kind: 'p',
        text:
          'The checks ask you to read assertion behaviour, predict a passing run, write a tested function, repair a broken boundary, and write an independent classifier with its own edge cases.',
      },
    ],
  },
  perspectives: {
    beginner:
      'Write one assertion for one case. Run it. If it fails, read the expected and actual values, fix one thing, and run again. Small tests are easier to trust than one giant check.',
    intermediate:
      'Test names and messages should describe behaviour, not implementation. Prefer many focused assertions over one assertion that checks everything. unittest and pytest add structure, reporting, and fixtures on top of plain assert.',
    advanced:
      'Tests are executable specifications with maintenance costs. Cover behaviour at module boundaries, keep tests deterministic, and do not couple them to private implementation details. In production, use a test runner, isolate side effects, and treat a flaky test as a defect.',
  },
  examples: [
    {
      id: 'clamp-tests',
      title: 'clamp and its boundaries',
      description: 'Change a comparison to make a check fail, then restore it.',
      editable: true,
      code: `def clamp(value, low, high):
    if value < low:
        return low
    if value > high:
        return high
    return value

assert clamp(5, 0, 10) == 5, "inside the range stays unchanged"
assert clamp(-2, 0, 10) == 0, "below low is raised"
assert clamp(42, 0, 10) == 10, "above high is lowered"
assert clamp(0, 0, 10) == 0, "low boundary is included"
assert clamp(10, 0, 10) == 10, "high boundary is included"
print("clamp checks passed")`,
      expectedOutput: 'clamp checks passed',
    },
  ],
  exercises: [
    {
      id: 'test-mc-1',
      type: 'multiple-choice',
      title: 'What does assert do?',
      prompt: 'What happens when an assertion condition is false?',
      options: [
        'Python prints a warning and continues.',
        'Python returns None.',
        'Python raises AssertionError and stops unless it is handled.',
        'Python skips the next line.',
      ],
      correctIndex: 2,
      optionExplanations: [
        'An assertion is not a warning. It is an exception.',
        'A false assertion does not produce None.',
        'AssertionError is raised, so execution stops in the current flow.',
        'There is no skipping rule for assertions.',
      ],
      hints: ['An assertion is a claim that must be true.', 'It raises an exception type named after assertion.'],
      solution: 'Python raises AssertionError and stops unless it is handled.',
      explanation:
        'A false assert raises AssertionError. In a test run, that failure is the evidence you need.',
    },
    {
      id: 'test-mc-2',
      type: 'multiple-choice',
      title: 'Which case is missing?',
      prompt:
        'A function grades scores from 0 to 100: below 50 is fail, 50 to 89 is pass, 90 and above is distinction. Tests cover 10, 70, and 95. Which boundary pair is most important to add?',
      options: ['20 and 30', '49 and 50', '60 and 70', '95 and 100'],
      correctIndex: 1,
      optionExplanations: [
        'These are more middle values and do not test a cutoff.',
        '49 and 50 sit either side of the fail/pass boundary, so they catch an off-by-one.',
        'These are both in the pass range and test no boundary.',
        '100 is useful, but 95 already tests distinction; the fail/pass edge is untested.',
      ],
      hints: ['Find the untested cutoff.', 'The cutoffs are 50 and 90.'],
      solution: '49 and 50',
      explanation:
        'The 50 cutoff is untested. 49 should fail and 50 should pass. Testing both makes an off-by-one error visible.',
    },
    {
      id: 'test-predict-1',
      type: 'predict-output',
      title: 'Predict the passing run',
      prompt: 'What does this program print? Type the single line.',
      code: `def is_even(number):
    return number % 2 == 0

assert is_even(4) is True
assert is_even(7) is False
print("even-number checks passed")`,
      expectedOutput: 'even-number checks passed',
      hints: ['Both assertions are true.', 'The print runs only after both checks.'],
      solution: 'even-number checks passed',
      explanation:
        '4 % 2 is 0, so is_even(4) is True. 7 % 2 is 1, so is_even(7) is False. Both assertions pass, so the print runs.',
    },
    {
      id: 'test-short-1',
      type: 'short-answer',
      title: 'Which keyword creates a check?',
      prompt: 'Type the Python keyword used to write a test condition in this lesson.',
      acceptedAnswers: ['assert'],
      hints: ['It is not if.', 'A failing check raises AssertionError.'],
      solution: 'assert',
      explanation: 'assert condition raises AssertionError when the condition is false.',
    },
    {
      id: 'test-code-1',
      type: 'code',
      independent: true,
      title: 'Write and check is_even',
      prompt:
        'Write is_even(number) that returns True when the number is divisible by 2 and False otherwise. The hidden checks include zero and a negative number.',
      hints: ['Use the remainder operator %.', 'Return the comparison itself: number % 2 == 0.'],
      starterCode: `def is_even(number):
    # Return True or False
    pass
`,
      tests: `assert is_even(4) is True
assert is_even(7) is False
assert is_even(0) is True
assert is_even(-3) is False
assert is_even(-4) is True`,
      solution: `def is_even(number):
    return number % 2 == 0`,
      explanation:
        'A number is even when the remainder after division by 2 is zero. The comparison already produces a boolean, so it can be returned directly.',
    },
    {
      id: 'test-debug-1',
      type: 'debug',
      title: 'Repair the pass/fail boundary',
      prompt:
        'passed(score) should return True for a score of 50 or more. It fails the boundary checks. Run them, read the first failure, and repair the comparison.',
      hints: [
        'The failing case is exactly 50.',
        'A score of 50 must pass, so the condition needs to include equality.',
        'Use score >= 50 rather than score > 50.',
      ],
      starterCode: `def passed(score):
    return score > 50
`,
      tests: `assert passed(49) is False
assert passed(50) is True
assert passed(90) is True
assert passed(0) is False`,
      solution: `def passed(score):
    return score >= 50`,
      explanation:
        'The boundary score 50 must count as a pass. The strict > comparison excludes it, so the test at 50 fails. >= includes the boundary while still rejecting 49.',
    },
  ],
  references: [
    {
      title: 'Python Reference: The assert statement',
      url: 'https://docs.python.org/3/reference/simple_stmts.html#the-assert-statement',
      note: 'Exact semantics of assert and AssertionError.',
    },
    {
      title: 'Python Standard Library: unittest',
      url: 'https://docs.python.org/3/library/unittest.html',
      note: 'The standard testing framework built on the same ideas.',
    },
    {
      title: 'The Python Tutorial: Errors and Exceptions',
      url: 'https://docs.python.org/3/tutorial/errors.html',
      note: 'How exceptions stop normal flow.',
    },
  ],
  recap: [
    'A test compares an actual result with an independent expected value.',
    'A false assert raises AssertionError and stops the current run.',
    'Boundary cases expose off-by-one errors that typical values hide.',
    'A passing test is evidence for the cases written, not a proof for all inputs.',
    'Break the code on purpose once to prove the test can fail.',
  ],
  nextSteps: [
    'Add two boundary assertions to the clamp example.',
    'Rewrite one exercise solution with an explicit test function that raises a useful message.',
    'Move to testing frameworks in the Professional Software Engineering outline when that level is authored.',
  ],
};
