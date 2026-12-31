import type { LessonCore } from '../../types';

export const pythonCoreLessons: LessonCore[] = [
  {
    id: 'lists-and-tuples',
    bookId: 'python-core',
    chapterId: 'core-collections',
    number: 2,
    title: 'Lists and Tuples',
    summary:
      'Sequences are the workhorse of Python. Learn indexing, slicing, mutation, copying, and when a tuple is the more honest data structure.',
    level: 'beginner',
    durationMinutes: 35,
    objectives: [
      'Index and slice lists and tuples without off-by-one errors.',
      'Explain the difference between mutating a list and rebinding a name.',
      'Choose between a list and a tuple based on intent.',
      'Use common list methods and unpacking correctly.',
    ],
    prerequisites: ['values-types-and-names'],
    skills: ['Sequences', 'Slicing', 'Mutability', 'Unpacking'],
    stages: {
      understand: [
        {
          kind: 'p',
          text:
            'A list is an ordered, mutable sequence. A tuple is an ordered, immutable sequence. Both support indexing, slicing, iteration, and membership tests. The difference is whether the sequence can change after it is created.',
        },
        {
          kind: 'code',
          code: `bricks = ["red", "yellow", "blue"]
print(bricks[0])
print(bricks[-1])
print(bricks[0:2])
print(len(bricks))`,
        },
        { kind: 'output', text: 'red\nblue\n[\'red\', \'yellow\']\n3' },
        {
          kind: 'table',
          headers: ['Expression', 'Meaning', 'Result for [10, 20, 30, 40]'],
          rows: [
            ['items[0]', 'first item', '10'],
            ['items[-1]', 'last item', '40'],
            ['items[1:3]', 'from index 1 up to but not including 3', '[20, 30]'],
            ['items[:2]', 'first two items', '[10, 20]'],
            ['items[2:]', 'from index 2 to the end', '[30, 40]'],
            ['items[::-1]', 'reversed copy', '[40, 30, 20, 10]'],
          ],
        },
        {
          kind: 'callout',
          tone: 'info',
          title: 'Slicing returns a new list',
          text:
            'A slice copies the selected references into a new list. Changing the slice does not change the original list. Indexing, by contrast, returns the object at that position, which may be shared.',
        },
        {
          kind: 'p',
          text:
            'Use a tuple when the position and count are part of the meaning: a coordinate (x, y), an RGB colour, or a row returned from a database. Use a list when the collection is expected to grow, shrink, or be sorted.',
        },
      ],
      analyze: [
        {
          kind: 'p',
          text:
            'Predict the output before running. The key question is whether each operation mutates the list in place or returns a new object.',
        },
        {
          kind: 'code',
          code: `numbers = [3, 1, 2]
numbers.sort()
print(numbers)

result = numbers.sort()
print(result)

copy = numbers[:]
copy.append(4)
print(numbers)
print(copy)`,
        },
        {
          kind: 'output',
          text: `[1, 2, 3]
None
[1, 2, 3]
[1, 2, 3, 4]`,
        },
        {
          kind: 'callout',
          tone: 'warning',
          title: 'sort returns None',
          text:
            'list.sort() sorts in place and returns None. sorted(list) returns a new sorted list and leaves the original alone. Assigning result = numbers.sort() is a classic bug: result becomes None.',
        },
        {
          kind: 'p',
          text:
            'Tuples support unpacking, which makes their structure explicit. This is clearer than indexing three times and is the usual way to consume fixed-shape data.',
        },
        {
          kind: 'code',
          code: `point = (4, 7)
x, y = point
print(x, y)

first, *rest = [10, 20, 30, 40]
print(first)
print(rest)`,
        },
        { kind: 'output', text: '4 7\n10\n[20, 30, 40]' },
      ],
      build: [
        {
          kind: 'p',
          text:
            'Build two small helpers over a list of scores. The first returns the top n scores without mutating the input. The second returns a tuple of (minimum, maximum), which communicates that exactly two values come back.',
        },
        {
          kind: 'steps',
          items: [
            { title: 'Do not mutate the caller', text: 'Use sorted(scores) rather than scores.sort().' },
            { title: 'Handle n larger than the list', text: 'Slicing already handles this safely.' },
            { title: 'Return a fixed shape', text: 'A tuple is appropriate because the caller always receives exactly two values.' },
          ],
        },
        {
          kind: 'code',
          caption: 'Editable example: non-mutating helpers',
          code: `def top_n(scores, n):
    return sorted(scores, reverse=True)[:n]

def bounds(scores):
    return min(scores), max(scores)

scores = [72, 95, 88]
print(top_n(scores, 2))
print(bounds(scores))
print(scores)`,
        },
        { kind: 'output', text: '[95, 88]\n(72, 95)\n[72, 95, 88]' },
        {
          kind: 'callout',
          tone: 'tip',
          title: 'Copy deliberately',
          text:
            'list(x), x[:], and x.copy() all produce a shallow copy. For nested lists, copy.deepcopy(x) is needed if you intend to mutate the inner objects independently.',
        },
      ],
      verify: [
        {
          kind: 'p',
          text:
            'These exercises test slicing, in-place versus copied operations, and a real helper function. Run the code exercise to check your implementation against assertions.',
        },
      ],
    },
    perspectives: {
      beginner:
        'Remember that indexing starts at 0. The first item is items[0]; the last is items[-1]. The stop value in a slice is excluded, which is why items[0:3] returns three items.',
      intermediate:
        'Lists store references, not values. A shallow copy duplicates the list structure but shares the objects inside. This matters as soon as you have a list of lists.',
      advanced:
        'CPython lists are dynamic arrays with amortised O(1) append and O(n) insert or delete at the front. If you need fast removal from both ends, collections.deque is the right structure. Tuple immutability also makes tuples hashable when their contents are hashable, so they can be dictionary keys.',
    },
    examples: [
      {
        id: 'sequence-helpers',
        title: 'Non-mutating sequence helpers',
        description: 'Check that the original scores list is unchanged after top_n.',
        editable: true,
        code: `def top_n(scores, n):
    return sorted(scores, reverse=True)[:n]

def bounds(scores):
    return min(scores), max(scores)

scores = [72, 95, 88]
print(top_n(scores, 2))
print(bounds(scores))
print(scores)`,
        expectedOutput: '[95, 88]\n(72, 95)\n[72, 95, 88]',
      },
    ],
    exercises: [
      {
        id: 'lists-mc-1',
        type: 'multiple-choice',
        title: 'What does a slice return?',
        prompt: 'For items = [10, 20, 30, 40], what is items[1:3]?',
        options: ['[10, 20]', '[20, 30]', '[20, 30, 40]', '[10, 20, 30]'],
        correctIndex: 1,
        optionExplanations: [
          '[10, 20] would be items[0:2]; the start index is wrong.',
          '[20, 30] includes indices 1 and 2, stopping before index 3.',
          '[20, 30, 40] would be items[1:4]; it includes the stop index.',
          '[10, 20, 30] would be items[0:3]; it starts one position too early.',
        ],
        hints: ['Start at index 1, which is 20.', 'The stop index 3 is excluded.'],
        solution: '[20, 30]',
        explanation:
          'The slice starts at index 1 (20) and stops before index 3, so it includes indices 1 and 2: [20, 30].',
      },
      {
        id: 'lists-predict-1',
        type: 'predict-output',
        title: 'In place or a copy?',
        prompt: 'What does this program print? Type the output exactly.',
        code: `items = [1, 2]
copy = items[:]
copy.append(3)
print(items)
print(copy)`,
        expectedOutput: '[1, 2]\n[1, 2, 3]',
        hints: ['A slice creates a new list.', 'append mutates only the list it is called on.'],
        solution: '[1, 2]\n[1, 2, 3]',
        explanation:
          'items[:] makes a shallow copy. Appending to copy does not affect items, so the two lists diverge.',
      },
      {
        id: 'lists-short-1',
        type: 'short-answer',
        title: 'Which method sorts in place?',
        prompt: 'Name the list method that sorts the list itself and returns None.',
        acceptedAnswers: ['sort', 'sort()', 'list.sort'],
        hints: ['The built-in function is sorted.', 'The method has no return value.'],
        solution: 'sort',
        explanation:
          'list.sort() sorts in place and returns None. sorted(iterable) returns a new list. Mixing them up produces the classic None result.',
      },
      {
        id: 'lists-code-1',
        type: 'code',
        title: 'Implement top_n',
        prompt:
          'Write top_n(scores, n) that returns the n highest scores in descending order without modifying the input list. If n is larger than the list, return all scores.',
        hints: [
          'sorted(scores, reverse=True) returns a new list.',
          'Slicing with [:n] handles n larger than the list without an error.',
          'Do not call scores.sort(). That would mutate the caller.',
        ],
        starterCode: `def top_n(scores, n):
    # Return the n highest scores, descending, without mutating scores
    pass
`,
        tests: `original = [72, 95, 88]
assert top_n(original, 2) == [95, 88]
assert original == [72, 95, 88], "input must not be mutated"
assert top_n([5], 10) == [5]
assert top_n([], 3) == []`,
        solution: `def top_n(scores, n):
    return sorted(scores, reverse=True)[:n]`,
        explanation:
          'sorted() builds a new list, so the input is untouched. reverse=True orders largest first, and the slice selects at most n items.',
      },
    ],
  },
  {
    id: 'dictionaries-and-sets',
    bookId: 'python-core',
    chapterId: 'core-collections',
    number: 3,
    title: 'Dictionaries and Sets',
    summary:
      'Hash-based containers give you fast lookup by key and fast membership tests. Learn their contracts, their costs, and the counting patterns they enable.',
    level: 'beginner',
    durationMinutes: 40,
    objectives: [
      'Create, read, update, and iterate dictionaries safely.',
      'Explain why dictionary keys must be hashable.',
      'Use sets for deduplication and membership tests.',
      'Implement a frequency counter with a dictionary.',
    ],
    prerequisites: ['lists-and-tuples'],
    skills: ['Dictionaries', 'Sets', 'Hashing', 'Counting'],
    stages: {
      understand: [
        {
          kind: 'p',
          text:
            'A dictionary maps unique keys to values. A set stores unique values with no associated value. Both are built on hash tables, which is why average lookup is O(1) rather than O(n).',
        },
        {
          kind: 'code',
          code: `prices = {"brick": 2, "plate": 1, "slope": 3}
print(prices["brick"])
prices["tile"] = 4
print(len(prices))

tags = {"red", "yellow", "red"}
print(sorted(tags))`,
        },
        { kind: 'output', text: "2\n4\n['red', 'yellow']" },
        {
          kind: 'callout',
          tone: 'warning',
          title: 'Keys must be hashable',
          text:
            'Lists and dictionaries cannot be keys because they are mutable; their hash could change. Strings, numbers, tuples of hashable values, and frozenset are valid keys. Mutable values are valid dictionary values.',
        },
        {
          kind: 'h',
          text: 'Lookup without crashing',
        },
        {
          kind: 'table',
          headers: ['Operation', 'Missing key behaviour', 'Use when'],
          rows: [
            ['d[key]', 'raises KeyError', 'the key is required'],
            ['d.get(key)', 'returns None', 'absence is allowed'],
            ['d.get(key, default)', 'returns default', 'you have a sensible fallback'],
            ['key in d', 'returns a bool', 'you only need membership'],
          ],
        },
        {
          kind: 'p',
          text:
            'Since Python 3.7, dictionaries preserve insertion order as a language guarantee. That makes them useful for ordered mappings, but it does not make them sorted.',
        },
      ],
      analyze: [
        {
          kind: 'p',
          text:
            'Count the characters in a word. The pattern is: ask for the current count with a default of zero, add one, and store it back. This is the most common dictionary algorithm in everyday code.',
        },
        {
          kind: 'code',
          code: `word = "brick"
counts = {}

for letter in word:
    counts[letter] = counts.get(letter, 0) + 1

print(counts)
print(counts["r"])
print(counts.get("z", 0))`,
        },
        { kind: 'output', text: "{'b': 1, 'r': 1, 'i': 1, 'c': 1, 'k': 1}\n1\n0" },
        {
          kind: 'callout',
          tone: 'info',
          title: 'Iterate keys, values, or both',
          text:
            'Iterating a dictionary yields keys. Use .values() for values and .items() for key-value pairs. Do not mutate the dictionary size while iterating it; build a new collection instead.',
        },
        {
          kind: 'p',
          text:
            'Sets answer membership and overlap questions directly. The operators mirror mathematical set operations: union, intersection, difference, and symmetric difference.',
        },
        {
          kind: 'code',
          code: `required = {"python", "sql"}
candidate = {"python", "docker", "sql"}

print(sorted(required & candidate))
print(sorted(required - candidate))
print(sorted(candidate - required))`,
        },
        { kind: 'output', text: "['python', 'sql']\n[]\n['docker']" },
      ],
      build: [
        {
          kind: 'p',
          text:
            'Build a word-frequency counter and report the most common words. The interesting decisions are how to normalise words and how to break ties deterministically.',
        },
        {
          kind: 'steps',
          items: [
            { title: 'Normalise', text: 'Lowercase and strip punctuation so "Brick" and "brick" count together.' },
            { title: 'Count', text: 'Use dict.get(word, 0) + 1 or collections.Counter.' },
            { title: 'Sort', text: 'Sort by count descending, then word ascending so ties are stable and predictable.' },
          ],
        },
        {
          kind: 'code',
          caption: 'Editable example: frequency counting',
          code: `from collections import Counter

text = "brick brick plate brick plate tile"
words = text.split()
counts = Counter(words)

for word, count in sorted(counts.items(), key=lambda pair: (-pair[1], pair[0])):
    print(word, count)`,
        },
        {
          kind: 'output',
          text: `brick 3
plate 2
tile 1`,
        },
        {
          kind: 'callout',
          tone: 'tip',
          title: 'Counter is a dictionary',
          text:
            'collections.Counter is a dict subclass designed for counting. It still supports normal dictionary operations, and most_common() is a convenient report helper.',
        },
      ],
      verify: [
        {
          kind: 'p',
          text:
            'The exercises test lookup behaviour, set operations, and a word counter. Pay attention to the normalisation rules in the code exercise; the tests enforce them.',
        },
      ],
    },
    perspectives: {
      beginner:
        'Prefer d.get(key, default) when a missing key is normal. Use d[key] when a missing key means your program has a real bug and should fail loudly.',
      intermediate:
        'Hash collisions are resolved internally, so average O(1) is not a worst-case guarantee. For normal application data the distinction rarely matters, but adversarial keys or badly distributed hashes can degrade performance.',
      advanced:
        'Keys must remain hash-stable while in the dictionary. Mutating an object used as a key breaks lookup invariants. For read-only mapping views use types.MappingProxyType; for immutable sets use frozenset. Also remember that set iteration order is not guaranteed, so sort a set before using it as ordered output.',
    },
    examples: [
      {
        id: 'word-frequency',
        title: 'Word frequency with deterministic ties',
        description: 'Change the text and observe how ties are ordered alphabetically.',
        editable: true,
        code: `from collections import Counter

text = "brick brick plate brick plate tile"
words = text.split()
counts = Counter(words)

for word, count in sorted(counts.items(), key=lambda pair: (-pair[1], pair[0])):
    print(word, count)`,
        expectedOutput: 'brick 3\nplate 2\ntile 1',
      },
    ],
    exercises: [
      {
        id: 'dict-mc-1',
        type: 'multiple-choice',
        title: 'Missing key behaviour',
        prompt: 'Which expression returns 0 instead of raising KeyError when "z" is missing?',
        options: ['counts["z"]', 'counts.get("z")', 'counts.get("z", 0)', 'counts["z", 0]'],
        correctIndex: 2,
        optionExplanations: [
          'Square-bracket lookup raises KeyError when the key is missing.',
          'get without a default returns None, not 0.',
          'get with 0 as the second argument returns 0 when the key is missing.',
          'This looks up a tuple key ("z", 0), which is not the intended fallback.',
        ],
        hints: ['get accepts a second argument.', 'The second argument is the fallback.'],
        solution: 'counts.get("z", 0)',
        explanation:
          'dict.get(key, default) returns the default when the key is absent. counts.get("z") returns None, not 0. counts["z"] raises KeyError.',
      },
      {
        id: 'dict-predict-1',
        type: 'predict-output',
        title: 'Predict the count',
        prompt: 'What does this program print? Type the number.',
        code: `counts = {}
for letter in "brick":
    counts[letter] = counts.get(letter, 0) + 1
print(counts["r"])`,
        expectedOutput: '1',
        hints: ['Each letter appears once.', 'The count starts at 0 and increments once.'],
        solution: '1',
        explanation:
          '"brick" contains one r. The loop increments the count for each occurrence, so counts["r"] is 1.',
      },
      {
        id: 'dict-short-1',
        type: 'short-answer',
        title: 'Which set operator is intersection?',
        prompt: 'Which operator returns the items present in both sets? Type the operator symbol.',
        acceptedAnswers: ['&', '& operator'],
        hints: ['It mirrors a mathematical set operation.', 'The method is called intersection().'],
        solution: '&',
        explanation:
          'The & operator computes set intersection. a.intersection(b) is the equivalent method. | is union, - is difference, and ^ is symmetric difference.',
      },
      {
        id: 'dict-code-1',
        type: 'code',
        title: 'Implement count_words',
        prompt:
          'Write count_words(text) that returns a dictionary mapping each lowercased word to its frequency. Split on whitespace and strip the punctuation characters . , ! ? from each word. Ignore empty results.',
        hints: [
          'Lowercase the whole text first, or each word.',
          'str.strip(".,!?") removes those characters only from the ends.',
          'Use counts.get(word, 0) + 1, and skip empty strings.',
        ],
        starterCode: `def count_words(text):
    # Return a dict of word -> frequency
    pass
`,
        tests: `assert count_words("Brick brick plate") == {"brick": 2, "plate": 1}
assert count_words("Hi, hi! There.") == {"hi": 2, "there": 1}
assert count_words("") == {}
assert count_words("...") == {}`,
        solution: `def count_words(text):
    counts = {}
    for raw in text.lower().split():
        word = raw.strip(".,!?")
        if not word:
            continue
        counts[word] = counts.get(word, 0) + 1
    return counts`,
        explanation:
          'Lowercasing before splitting normalises case. Stripping only the listed punctuation avoids removing internal characters. Skipping empty strings prevents a "" key when the input is only punctuation.',
      },
    ],
  },
  {
    id: 'functions-as-building-blocks',
    bookId: 'python-core',
    chapterId: 'functions-and-modules',
    number: 4,
    title: 'Functions as Building Blocks',
    summary:
      'Functions turn repeated logic into named, testable units. Learn arguments, returns, scope, defaults, and the mutable-default trap that still catches experienced developers.',
    level: 'beginner',
    durationMinutes: 40,
    objectives: [
      'Define functions with clear parameters, return values, and docstrings.',
      'Explain local versus global scope and name resolution.',
      'Avoid the mutable default argument trap.',
      'Write small, pure functions that are easy to test.',
    ],
    prerequisites: ['control-flow'],
    skills: ['Functions', 'Scope', 'Parameters', 'Purity'],
    stages: {
      understand: [
        {
          kind: 'p',
          text:
            'A function packages a computation behind a name. It receives arguments, runs a body, and returns a value. If it reaches the end without a return statement, it returns None.',
        },
        {
          kind: 'code',
          code: `def area(width, height):
    """Return the area of a rectangle."""
    return width * height

print(area(3, 4))
print(area(width=3, height=4))
result = area(3, 4)
print(result)`,
        },
        { kind: 'output', text: '12\n12\n12' },
        {
          kind: 'callout',
          tone: 'info',
          title: 'Parameters versus arguments',
          text:
            'Parameters are the names in the function definition. Arguments are the values supplied by the caller. Python binds arguments to parameters when the function is called.',
        },
        {
          kind: 'h',
          text: 'Scope: where names live',
        },
        {
          kind: 'p',
          text:
            'A name assigned inside a function is local unless declared global or nonlocal. Python resolves names using the LEGB rule: Local, Enclosing, Global, Built-in. Reading a global is allowed; assigning to one requires an explicit declaration.',
        },
        {
          kind: 'code',
          code: `total = 10

def add_to_total(amount):
    total = amount
    return total

print(add_to_total(5))
print(total)`,
        },
        { kind: 'output', text: '5\n10' },
        {
          kind: 'callout',
          tone: 'warning',
          title: 'The mutable default trap',
          text:
            'Default values are evaluated once, when the function is defined. A default list is shared across every call. Use None as the default and create a new list inside the function.',
        },
        {
          kind: 'code',
          code: `def broken(item, bucket=[]):
    bucket.append(item)
    return bucket

print(broken("a"))
print(broken("b"))

def fixed(item, bucket=None):
    if bucket is None:
        bucket = []
    bucket.append(item)
    return bucket

print(fixed("a"))
print(fixed("b"))`,
        },
        { kind: 'output', text: `['a']
['a', 'b']
['a']
['b']` },
      ],
      analyze: [
        {
          kind: 'p',
          text:
            'Read this function and decide whether it is pure. A pure function depends only on its arguments and has no observable side effects. Pure functions are easier to test, cache, and reason about.',
        },
        {
          kind: 'code',
          code: `def add_score(scores, score):
    scores.append(score)
    return scores

def with_score(scores, score):
    return scores + [score]

original = [10]
print(add_score(original, 20))
print(original)

fresh = [10]
print(with_score(fresh, 20))
print(fresh)`,
        },
        { kind: 'output', text: '[10, 20]\n[10, 20]\n[10, 20]\n[10]' },
        {
          kind: 'callout',
          tone: 'info',
          title: 'Both are valid, but the contract differs',
          text:
            'add_score mutates the caller list. with_score returns a new list. Neither is universally better, but the name and docstring must make the behaviour obvious. Hidden mutation is a debugging tax.',
        },
        {
          kind: 'p',
          text:
            'Functions can accept flexible arguments. *args collects extra positional arguments into a tuple, and **kwargs collects extra keyword arguments into a dictionary. Use them when you are forwarding arguments, not as a substitute for a clear signature.',
        },
        {
          kind: 'code',
          code: `def describe(*args, **kwargs):
    print(args)
    print(kwargs)

describe(1, 2, colour="red")`,
        },
        { kind: 'output', text: "(1, 2)\n{'colour': 'red'}" },
      ],
      build: [
        {
          kind: 'p',
          text:
            'Build a small statistics helper. Keep each function focused: one computes the mean, one clamps a value, and one formats a report. Each should be testable without inspecting global state.',
        },
        {
          kind: 'steps',
          items: [
            { title: 'Single responsibility', text: 'mean computes a mean. It does not print, validate a whole dataset, or format text.' },
            { title: 'Validate inputs', text: 'Reject an empty list with a specific ValueError.' },
            { title: 'Compose', text: 'The report function calls the smaller functions instead of reimplementing them.' },
          ],
        },
        {
          kind: 'code',
          caption: 'Editable example: composed helpers',
          code: `def mean(numbers):
    if not numbers:
        raise ValueError("mean requires at least one number")
    return sum(numbers) / len(numbers)

def clamp(value, low, high):
    return max(low, min(value, high))

def report(numbers):
    average = mean(numbers)
    return f"mean={average:.1f}, clamped={clamp(average, 0, 100)}"

print(report([50, 60, 70]))`,
        },
        { kind: 'output', text: 'mean=60.0, clamped=60.0' },
        {
          kind: 'callout',
          tone: 'tip',
          title: 'Test the small functions first',
          text:
            'When a composed function fails, small tested helpers narrow the search. If mean and clamp are already trusted, the bug is in report.',
        },
      ],
      verify: [
        {
          kind: 'p',
          text:
            'The exercises cover scope, the mutable default trap, and a clamp implementation. For the code exercise, make sure your function works with keyword arguments as well as positional ones.',
        },
      ],
    },
    perspectives: {
      beginner:
        'A function should do one thing you can describe without using the word "and". If the description needs "and", consider splitting it.',
      intermediate:
        'Default arguments are part of the public contract. Changing a default can break callers silently. Keyword-only arguments, written after *, make call sites clearer and prevent accidental positional mistakes.',
      advanced:
        'Functions are objects: they can be stored, passed, and decorated. Closures capture enclosing variables by reference, which is why late-binding in loops surprises people. For performance-critical inner loops, local variable lookup is faster than repeated global lookup, but clarity should win until profiling says otherwise.',
    },
    examples: [
      {
        id: 'composed-helpers',
        title: 'Composed statistics helpers',
        description: 'Try an empty list to see the intentional ValueError.',
        editable: true,
        code: `def mean(numbers):
    if not numbers:
        raise ValueError("mean requires at least one number")
    return sum(numbers) / len(numbers)

def clamp(value, low, high):
    return max(low, min(value, high))

def report(numbers):
    average = mean(numbers)
    return f"mean={average:.1f}, clamped={clamp(average, 0, 100)}"

print(report([50, 60, 70]))`,
        expectedOutput: 'mean=60.0, clamped=60.0',
      },
    ],
    exercises: [
      {
        id: 'func-mc-1',
        type: 'multiple-choice',
        title: 'What does a function return by default?',
        prompt: 'A function body reaches the end without a return statement. What does the call evaluate to?',
        options: ['0', 'None', 'An empty string', 'It raises a RuntimeError'],
        correctIndex: 1,
        optionExplanations: [
          '0 is an integer; Python does not use it as the implicit return value.',
          'None is the value Python returns when no return statement executes.',
          'An empty string is still a string, not the implicit result.',
          'Reaching the end of a function is valid and does not raise an error.',
        ],
        hints: ['Python has a specific object for absence of a value.', 'print() also returns this value.'],
        solution: 'None',
        explanation:
          'Functions return None when no return statement executes. That is why result = some_list.sort() gives None.',
      },
      {
        id: 'func-predict-1',
        type: 'predict-output',
        title: 'Scope prediction',
        prompt: 'What does this program print? Type the two lines exactly.',
        code: `value = 10

def change():
    value = 20
    return value

print(change())
print(value)`,
        expectedOutput: '20\n10',
        hints: ['The assignment inside the function creates a local name.', 'The global value is unchanged.'],
        solution: '20\n10',
        explanation:
          'value = 20 inside change creates a local variable. The global value remains 10, so the two prints show 20 and 10.',
      },
      {
        id: 'func-short-1',
        type: 'short-answer',
        title: 'The safe default',
        prompt:
          'What value should you use as the default for an optional list parameter to avoid the shared mutable default trap? Type the literal.',
        acceptedAnswers: ['None', 'none', 'null'],
        hints: ['It represents the absence of a value.', 'Create the list inside the function when the argument is missing.'],
        solution: 'None',
        explanation:
          'Use None as the default, then create a fresh list inside the function when the parameter is None. Defaults are evaluated once at definition time.',
      },
      {
        id: 'func-code-1',
        type: 'code',
        title: 'Implement clamp',
        prompt:
          'Write clamp(value, low, high) that returns value limited to the inclusive range [low, high]. Raise ValueError if low is greater than high.',
        hints: [
          'Check the invalid range first.',
          'max(low, min(value, high)) is a compact correct expression.',
          'The bounds are inclusive: clamp(5, 1, 5) is 5.',
        ],
        starterCode: `def clamp(value, low, high):
    # Return value limited to the inclusive range [low, high]
    pass
`,
        tests: `assert clamp(5, 1, 10) == 5
assert clamp(-2, 0, 100) == 0
assert clamp(250, 0, 100) == 100
assert clamp(5, 1, 5) == 5
try:
    clamp(1, 10, 0)
except ValueError:
    pass
else:
    raise AssertionError("expected ValueError when low > high")`,
        solution: `def clamp(value, low, high):
    if low > high:
        raise ValueError("low must not be greater than high")
    return max(low, min(value, high))`,
        explanation:
          'The range check enforces a coherent contract. min(value, high) caps the upper bound, then max(low, ...) raises anything below the lower bound. Both bounds are inclusive.',
      },
    ],
  },
  {
    id: 'modules-and-the-standard-library',
    bookId: 'python-core',
    chapterId: 'functions-and-modules',
    number: 5,
    title: 'Modules and the Standard Library',
    summary:
      'Stop rewriting what Python already ships. Learn import forms, module boundaries, and a practical tour of math, statistics, json, and pathlib.',
    level: 'beginner',
    durationMinutes: 30,
    objectives: [
      'Use import, from-import, and aliases without polluting namespaces.',
      'Explain the purpose of the __name__ == "__main__" guard.',
      'Use math, statistics, json, and pathlib for common tasks.',
      'Choose a clear module boundary for reusable code.',
    ],
    prerequisites: ['functions-as-building-blocks'],
    skills: ['Modules', 'Standard library', 'JSON', 'File paths'],
    stages: {
      understand: [
        {
          kind: 'p',
          text:
            'A module is a .py file. A package is a directory of modules with an __init__.py in the classic layout. Importing a module runs its top-level code once and binds a module object in your namespace.',
        },
        {
          kind: 'code',
          code: `import math
print(math.sqrt(16))
print(math.pi)

from statistics import mean
print(mean([2, 4, 6]))

import json as serializer
print(serializer.dumps({"bricks": 3}))`,
        },
        { kind: 'output', text: "4.0\n3.141592653589793\n4\n{\"bricks\": 3}" },
        {
          kind: 'table',
          headers: ['Form', 'Binds', 'Prefer when'],
          rows: [
            ['import math', 'the name math', 'the module name is meaningful at the call site'],
            ['from math import sqrt', 'the name sqrt', 'the function is used constantly and the source is obvious'],
            ['import numpy as np', 'the alias np', 'a strong community convention exists'],
            ['from math import *', 'many names', 'almost never: it hides origin and can overwrite names'],
          ],
        },
        {
          kind: 'callout',
          tone: 'warning',
          title: 'Wildcard imports are a trap',
          text:
            'from module import * makes it impossible to tell where a name came from and can silently replace your own names. Import explicitly, even if it takes one more line.',
        },
      ],
      analyze: [
        {
          kind: 'p',
          text:
            'The __main__ guard separates "run this file as a script" from "import this file as a library". Without it, importing the module would execute its demonstration code.',
        },
        {
          kind: 'code',
          code: `def double(value):
    return value * 2

if __name__ == "__main__":
    print(double(21))`,
        },
        { kind: 'output', text: '42' },
        {
          kind: 'p',
          text:
            'When Python runs a file directly, it sets __name__ to "__main__". When the file is imported, __name__ is the module name. The guard is a boundary between library code and script behaviour.',
        },
        {
          kind: 'callout',
          tone: 'info',
          title: 'Name shadowing is silent',
          text:
            'If you define your own json.py, it can shadow the standard library module. Prefer descriptive, project-specific module names and avoid names that collide with common libraries.',
        },
        {
          kind: 'code',
          code: `from math import sqrt

def distance(x1, y1, x2, y2):
    dx = x2 - x1
    dy = y2 - y1
    return sqrt(dx * dx + dy * dy)

print(distance(0, 0, 3, 4))`,
        },
        { kind: 'output', text: '5.0' },
      ],
      build: [
        {
          kind: 'p',
          text:
            'Build a JSON round-trip for a small record. JSON is the lingua franca of APIs and configuration. The important lesson is that serialisation changes types: tuples become lists, and dictionary keys must be strings.',
        },
        {
          kind: 'steps',
          items: [
            { title: 'Create a plain record', text: 'Use only JSON-compatible types: dict, list, str, int, float, bool, None.' },
            { title: 'Serialize', text: 'json.dumps produces a string. json.dump writes to a file.' },
            { title: 'Deserialize', text: 'json.loads parses a string back into Python objects.' },
            { title: 'Verify the round trip', text: 'Compare the parsed structure with the original data.' },
          ],
        },
        {
          kind: 'code',
          caption: 'Editable example: JSON round trip',
          code: `import json

record = {"name": "Ada", "bricks": 12, "active": True}
text = json.dumps(record, indent=2)
print(text)

restored = json.loads(text)
print(restored == record)
print(type(restored).__name__)`,
        },
        {
          kind: 'output',
          text: `{
  "name": "Ada",
  "bricks": 12,
  "active": true
}
True
dict`,
        },
        {
          kind: 'callout',
          tone: 'tip',
          title: 'Know the boundary of the standard library',
          text:
            'The standard library is huge, but it is not a data-science stack. NumPy, Pandas, FastAPI, and PyTorch are third-party packages. Pyodide supports some of them, but not all, and loading them takes time.',
        },
      ],
      verify: [
        {
          kind: 'p',
          text:
            'The exercises test import forms, the __main__ guard, and JSON. The code exercise asks you to normalise a record through a JSON round trip.',
        },
      ],
    },
    perspectives: {
      beginner:
        'Before writing a helper, check whether the standard library already has it. The Python documentation index is organised by topic, and the "batteries included" claim is real.',
      intermediate:
        'Module boundaries are API design. Keep a module focused on one responsibility, expose a small set of names, and avoid importing heavy dependencies at module import time if they are only needed by one command.',
      advanced:
        'Import order affects startup time and circular imports. Lazy imports can break cycles and reduce cold-start cost. In production, pin dependencies, verify hashes where possible, and remember that importing third-party code executes it; dependency trust is part of your security surface.',
    },
    examples: [
      {
        id: 'json-roundtrip',
        title: 'JSON round trip',
        description: 'Add a nested list and observe that tuples would come back as lists.',
        editable: true,
        code: `import json

record = {"name": "Ada", "bricks": 12, "active": True}
text = json.dumps(record, indent=2)
print(text)

restored = json.loads(text)
print(restored == record)
print(type(restored).__name__)`,
        expectedOutput: '{\n  "name": "Ada",\n  "bricks": 12,\n  "active": true\n}\nTrue\ndict',
      },
    ],
    exercises: [
      {
        id: 'mod-mc-1',
        type: 'multiple-choice',
        title: 'What does the guard do?',
        prompt: 'What is the purpose of `if __name__ == "__main__":`?',
        options: [
          'It makes the file run faster when imported.',
          'It runs the block only when the file is executed directly, not when imported.',
          'It marks the file as a package.',
          'It prevents other modules from importing the file.',
        ],
        correctIndex: 1,
        optionExplanations: [
          'The guard controls execution, not import speed.',
          'It runs the block only when the file is executed directly, not when imported.',
          'A package is marked by its directory structure, not by this guard.',
          'Other modules can still import the file; the guard only changes what runs during import.',
        ],
        hints: ['Direct execution sets __name__ to "__main__".', 'Importing sets __name__ to the module name.'],
        solution:
          'The guard runs the block only for direct execution. When the module is imported, the block is skipped.',
        explanation:
          'It separates script behaviour from library definitions, so importing the module does not trigger demonstrations, argument parsing, or side effects.',
      },
      {
        id: 'mod-predict-1',
        type: 'predict-output',
        title: 'Predict the import result',
        prompt: 'What does this program print? Type the number.',
        code: `import math
print(int(math.sqrt(81)))`,
        expectedOutput: '9',
        hints: ['math.sqrt returns a float.', 'int() truncates toward zero.'],
        solution: '9',
        explanation:
          'math.sqrt(81) is 9.0. int(9.0) converts it to the integer 9.',
      },
      {
        id: 'mod-short-1',
        type: 'short-answer',
        title: 'Which module parses JSON?',
        prompt: 'Which standard library module provides dumps and loads for JSON? Type its name.',
        acceptedAnswers: ['json', 'json module'],
        hints: ['It is named after the format.', 'It is in the standard library, no installation needed.'],
        solution: 'json',
        explanation:
          'The json module provides dumps/loads for strings and dump/load for files. It handles the basic JSON-compatible Python types.',
      },
      {
        id: 'mod-code-1',
        type: 'code',
        title: 'Normalise a record through JSON',
        prompt:
          'Write normalise_record(record) that serialises the record with json.dumps, parses it back with json.loads, and returns the parsed dictionary. This simulates what happens when data crosses an API boundary.',
        hints: [
          'Import json at the top of your code.',
          'json.loads(json.dumps(record)) is the round trip.',
          'Return the parsed object, not the JSON string.',
        ],
        starterCode: `import json

def normalise_record(record):
    # Return the record after a JSON round trip
    pass
`,
        tests: `record = {"name": "Ada", "bricks": 12, "active": True, "tags": ["math"]}
result = normalise_record(record)
assert result == record
assert isinstance(result, dict)
assert result is not record
assert normalise_record({"count": 1}) == {"count": 1}`,
        solution: `import json

def normalise_record(record):
    return json.loads(json.dumps(record))`,
        explanation:
          'The round trip produces a new dictionary with JSON-normalised values. It is equal to the original for JSON-compatible data, but it is a distinct object.',
      },
    ],
  },
];
