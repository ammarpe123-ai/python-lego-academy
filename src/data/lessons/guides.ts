import type { LessonGuide } from '../../types';

/**
 * Required teaching guide for the nine lessons authored before the guide schema
 * existed. Kept separate so the lesson bodies stay focused on stage content.
 */
export const lessonGuides: Record<string, LessonGuide> = {
  'what-a-program-is': {
    analogy:
      'A program is a numbered recipe. The ingredients are values, each step is a statement, the cook follows the steps in order, and print is the moment a plate reaches the table so you can see what happened.',
    keyTerms: [
      { term: 'Statement', definition: 'One instruction in a program, such as an assignment, print, if, or for.' },
      { term: 'Expression', definition: 'Code that produces a value, such as 4 * 3 or len("brick").' },
      { term: 'Name binding', definition: 'Attaching a name to a value with =. The name is a label, not a box that contains the value.' },
      { term: 'State', definition: 'All the values the program currently holds in its names and objects.' },
      { term: 'Side effect', definition: 'A visible change, such as printing text, writing a file, or changing a mutable object.' },
      { term: 'Evaluation order', definition: 'The order Python follows, usually left to right and top to bottom, when working out values.' },
      { term: 'Trace table', definition: 'A table that records each name and value after every line so you can verify a program by hand.' },
    ],
    walkthrough: {
      description: 'Trace this program before reading the explanations.',
      lines: [
        { code: 'bricks_per_row = 4', explanation: 'The right side is 4. The name bricks_per_row is attached to that integer.' },
        { code: 'rows = 3', explanation: 'A second name is attached to 3. The first name is unaffected.' },
        { code: 'total_bricks = bricks_per_row * rows', explanation: 'Python looks up both names, multiplies 4 by 3, and attaches total_bricks to the result, 12.' },
        { code: 'print(total_bricks)', explanation: 'print receives 12 and writes it to standard output followed by a newline.' },
      ],
    },
    commonMistakes: [
      { mistake: 'Thinking a name is a box that holds a value.', fix: 'A name is a label attached to an object. Two names can label the same object.' },
      { mistake: 'Using one = when you mean comparison.', fix: '= assigns. == compares. score = 5 changes state; score == 5 asks a question.' },
      { mistake: 'Expecting print("3 + 4") to calculate.', fix: 'Quotes make a string. print(3 + 4) calculates first.' },
      { mistake: 'Assuming a correct calculation was saved or shown.', fix: 'Check whether the result was assigned, returned, or printed. Otherwise it is invisible.' },
    ],
    recap: [
      'A program is ordered instructions over data.',
      'A name is a label attached to an object, not a container.',
      'Expressions produce values; statements perform actions.',
      'print is a side effect that makes a value observable.',
      'A trace table exposes wrong assumptions about order and state.',
    ],
    nextSteps: [
      'Write a three-line program and trace it in a table before running it.',
      'Change an example and predict the output before pressing Run.',
      'Continue to Algorithms: Precise Steps to turn a task into unambiguous steps.',
    ],
    references: [
      { title: 'The Python Tutorial: An Informal Introduction', url: 'https://docs.python.org/3/tutorial/introduction.html', note: 'Official first programs and expressions.' },
      { title: 'Python Reference: Execution model', url: 'https://docs.python.org/3/reference/executionmodel.html', note: 'How names and scopes are bound.' },
      { title: 'Python Built-in Functions: print', url: 'https://docs.python.org/3/library/functions.html#print', note: 'Output behaviour.' },
    ],
  },
  'algorithms-precise-steps': {
    analogy:
      'An algorithm is a set of directions precise enough that a stranger could follow them without asking a question, short enough to finish, and complete enough to handle a closed road.',
    keyTerms: [
      { term: 'Algorithm', definition: 'A finite sequence of unambiguous steps that turns an input into an output.' },
      { term: 'Input and output', definition: 'What the procedure receives and what it promises to produce.' },
      { term: 'Precision', definition: 'Every step has exactly one reasonable interpretation.' },
      { term: 'Finiteness', definition: 'The procedure stops after a bounded number of steps.' },
      { term: 'Edge case', definition: 'An unusual input near a boundary, such as empty, one item, duplicate, or not found.' },
      { term: 'Pseudocode', definition: 'Plain-language steps that describe the algorithm before Python syntax is chosen.' },
      { term: 'Invariant', definition: 'A statement that stays true after every iteration of a loop.' },
      { term: 'Linear search', definition: 'Check each item in order until the target is found or the input ends.' },
    ],
    walkthrough: {
      description: 'A linear search returns an index or -1. The contract matters as much as the loop.',
      lines: [
        { code: 'def linear_search(items, target):', explanation: 'The function receives a sequence and the value to find. Its contract is index or -1.' },
        { code: '    for index, item in enumerate(items):', explanation: 'enumerate supplies each item together with its position, so no manual counter is needed.' },
        { code: '        if item == target:', explanation: 'Comparison is exact. Strings and numbers are not interchangeable here.' },
        { code: '            return index', explanation: 'A match ends the function immediately with the position.' },
        { code: '    return -1', explanation: 'If the loop finishes, no item matched. -1 is the documented not-found result.' },
      ],
    },
    commonMistakes: [
      { mistake: 'Describing a goal instead of steps: "sort it properly".', fix: 'Name the operation at each step, for example choose the smallest remaining item and append it.' },
      { mistake: 'Forgetting the not-found result.', fix: 'Decide what happens when no item matches and document it.' },
      { mistake: 'Stopping one index too early or indexing one past the end.', fix: 'Test the first and last positions explicitly.' },
      { mistake: 'Not testing empty input or duplicates.', fix: 'List edge cases before coding, then turn them into assertions.' },
    ],
    recap: [
      'An algorithm needs input, output, precise steps, finiteness, and effectiveness.',
      'Edge cases belong in the design, not only in the tests.',
      'A return value must have a documented meaning for every path.',
      'An invariant explains why a loop is correct.',
      'Linear search is O(n): it may inspect every item.',
    ],
    nextSteps: [
      'Write pseudocode for finding the smallest item, then implement it.',
      'Add an empty-input assertion to a search function.',
      'Continue to Values, Types, and Names to see how data shapes the steps.',
    ],
    references: [
      { title: 'The Python Tutorial: More Control Flow Tools', url: 'https://docs.python.org/3/tutorial/controlflow.html', note: 'Loops, enumerate, and range.' },
      { title: 'Python Built-in Functions: enumerate', url: 'https://docs.python.org/3/library/functions.html#enumerate', note: 'Position and value together.' },
      { title: 'Python Standard Library: Time complexity', url: 'https://wiki.python.org/moin/TimeComplexity', note: 'Costs of core operations.' },
    ],
  },
  'values-types-and-names': {
    analogy:
      'A name is a sticky label, not a jar. You can move the same label to another object, and two labels can sit on the same object. Changing the object is different from moving a label.',
    keyTerms: [
      { term: 'Value', definition: 'A piece of data, such as 42, 3.5, "Ada", or True.' },
      { term: 'Type', definition: 'The kind of a value, which decides which operations make sense.' },
      { term: 'int and float', definition: 'Whole numbers and numbers with a decimal point.' },
      { term: 'str', definition: 'Text made of characters.' },
      { term: 'bool', definition: 'A truth value: True or False.' },
      { term: 'None', definition: 'A special value that means no value; its type is NoneType.' },
      { term: 'Equality and identity', definition: '== asks whether values are equal; is asks whether two names refer to the same object.' },
      { term: 'Type conversion', definition: 'Building a value of another type, such as int("42") or str(42).' },
    ],
    walkthrough: {
      description: 'Watch labels move and values stay fixed.',
      lines: [
        { code: 'raw = "42"', explanation: 'raw is bound to a string. The digits are text, not a number.' },
        { code: 'age = int(raw)', explanation: 'int parses the string and produces a new integer object, 42. raw still refers to the string.' },
        { code: 'next_age = age + 1', explanation: 'Addition produces 43. next_age is attached to that new integer; age is unchanged.' },
        { code: 'print(next_age, age == 42)', explanation: 'print receives two values and separates them with a space: 43 True.' },
        { code: 'label = age', explanation: 'label and age now refer to the same object. No copy is made.' },
      ],
    },
    commonMistakes: [
      { mistake: 'Adding a string and a number: "42" + 1.', fix: 'Convert first: int("42") + 1. The types must support the operation.' },
      { mistake: 'Using is to compare text or numbers.', fix: 'Use == for value equality. is checks object identity and is rarely the right question.' },
      { mistake: 'Expecting int("4.5") to work.', fix: 'int does not parse a decimal string. Use float("4.5") or int(float("4.5")) deliberately.' },
      { mistake: 'Assuming assignment copies a mutable object.', fix: 'Assignment binds a label. Copying requires an explicit copy operation.' },
    ],
    recap: [
      'Every value has a type, and the type determines valid operations.',
      'Conversion is explicit; Python does not silently turn "42" into 42.',
      'Names are labels attached to objects.',
      '== compares values; is compares identity.',
      'None represents the absence of a value.',
    ],
    nextSteps: [
      'Add two conversion functions and test invalid input.',
      'Use type() and repr() in the Lab to inspect values.',
      'Continue to Control Flow to choose between paths using booleans.',
    ],
    references: [
      { title: 'The Python Tutorial: Numbers and Strings', url: 'https://docs.python.org/3/tutorial/introduction.html#numbers', note: 'Core value types.' },
      { title: 'Python Standard Library: Built-in Types', url: 'https://docs.python.org/3/library/stdtypes.html', note: 'Truth testing and comparison rules.' },
      { title: 'PEP 8: Names to avoid', url: 'https://peps.python.org/pep-0008/#names-to-avoid', note: 'Readable naming conventions.' },
    ],
  },
  'control-flow': {
    analogy:
      'A branch is a railway switch: exactly one track is taken. A loop is a circular track with an exit condition. break leaves through the nearest exit; continue skips the rest of this lap.',
    keyTerms: [
      { term: 'Condition', definition: 'An expression evaluated as true or false to choose a path.' },
      { term: 'Boolean', definition: 'A value that is either True or False.' },
      { term: 'Truthiness', definition: 'How non-boolean values behave in a condition; empty collections and 0 are falsy.' },
      { term: 'Branch', definition: 'One path through if, elif, and else.' },
      { term: 'for loop', definition: 'Iteration over the items of an iterable.' },
      { term: 'while loop', definition: 'Iteration that continues while a condition remains true.' },
      { term: 'break and continue', definition: 'break exits the loop; continue jumps to the next iteration.' },
      { term: 'Short-circuit', definition: 'and and or stop evaluating as soon as the result is known.' },
    ],
    walkthrough: {
      description: 'Ordered branches and a while loop that must make progress.',
      lines: [
        { code: 'def classify(number):', explanation: 'The function chooses one label for a number.' },
        { code: '    if number < 0:', explanation: 'The first true branch wins. Later branches are not considered.' },
        { code: '        return "negative"', explanation: 'return ends the function immediately.' },
        { code: '    if number == 0:', explanation: 'This condition is only reached when the first was false.' },
        { code: '        return "zero"', explanation: 'Zero is handled before positive values.' },
        { code: '    return "positive"', explanation: 'The default covers every remaining value. No case is left unlabelled.' },
      ],
    },
    commonMistakes: [
      { mistake: 'Putting a broad condition before a narrow one.', fix: 'Order branches from narrowest to broadest, or make them mutually exclusive.' },
      { mistake: 'Using = inside a condition.', fix: 'Use == to compare. Assignment inside a condition is usually a bug.' },
      { mistake: 'Writing a while loop that never changes the condition.', fix: 'Ensure the body makes progress toward the exit, and test with a small count.' },
      { mistake: 'Assuming range(1, 5) includes 5.', fix: 'range stops before its end value. Use range(1, 6) for 1 through 5.' },
    ],
    recap: [
      'Branch selection is first-match.',
      'elif is only evaluated when earlier conditions were false.',
      'for iterates over values; while repeats while a condition holds.',
      'break and continue change loop control, not the condition.',
      'Empty collections and 0 are falsy.',
    ],
    nextSteps: [
      'Rewrite a nested if as early returns.',
      'Trace a while loop with a trace table, including the final failing check.',
      'Continue to Reading Errors and Debugging for failures inside loops.',
    ],
    references: [
      { title: 'The Python Tutorial: if Statements', url: 'https://docs.python.org/3/tutorial/controlflow.html#if-statements', note: 'Branching basics.' },
      { title: 'Python Reference: Truth value testing', url: 'https://docs.python.org/3/library/stdtypes.html#truth-value-testing', note: 'Which values are falsy.' },
      { title: 'The Python Tutorial: for and while loops', url: 'https://docs.python.org/3/tutorial/controlflow.html#for-statements', note: 'Iteration and range.' },
    ],
  },
  'reading-errors-and-debugging': {
    analogy:
      'A traceback is a smoke alarm plus a building map. The last line says what triggered the alarm. The frames above show which rooms the signal passed through on the way out.',
    keyTerms: [
      { term: 'Exception', definition: 'An object that represents a failure during execution.' },
      { term: 'Traceback', definition: 'The report of the call path that led to an unhandled exception.' },
      { term: 'Frame', definition: 'One entry in a traceback, showing a file, line, and function.' },
      { term: 'Syntax error', definition: 'A failure while parsing, before any code runs.' },
      { term: 'Runtime error', definition: 'A failure while a statement executes.' },
      { term: 'Logic error', definition: 'The program runs but produces the wrong result; there is no traceback.' },
      { term: 'raise', definition: 'A statement that deliberately signals an exception.' },
      { term: 'try / except', definition: 'A block that handles named exception types instead of stopping.' },
    ],
    walkthrough: {
      description: 'Read the failing program from the bottom of the traceback upward.',
      lines: [
        { code: 'def divide(a, b):', explanation: 'A small function with two parameters.' },
        { code: '    return a / b', explanation: 'Division is the operation that can fail when b is zero.' },
        { code: 'print(divide(10, 2))', explanation: 'This call completes normally and prints 5.0.' },
        { code: 'print(divide(10, 0))', explanation: 'This call raises ZeroDivisionError. Execution leaves both frames and never returns to print.' },
        { code: 'except ZeroDivisionError:', explanation: 'A caller could handle this specific exception and choose a fallback value.' },
      ],
    },
    commonMistakes: [
      { mistake: 'Reading a traceback from the top.', fix: 'Start at the last line for the diagnosis, then use the frames above for location.' },
      { mistake: 'Catching every exception with a bare except.', fix: 'Catch the specific exception you can handle and let the rest surface.' },
      { mistake: 'Changing several lines and rerunning once.', fix: 'Change one thing, predict the effect, then rerun. Otherwise you learn nothing.' },
      { mistake: 'Treating a logic error as a syntax problem.', fix: 'If the code runs, use assertions and intermediate prints to expose the wrong value.' },
    ],
    recap: [
      'A traceback records the call path and ends with the exception type and message.',
      'Syntax errors happen before execution; runtime errors happen at a statement.',
      'Logic errors need tests or observability because Python does not report them.',
      'Catch specific exceptions, never everything by default.',
      'Reproduce, minimise, hypothesise, test, then fix.',
    ],
    nextSteps: [
      'Trigger three different exception types and read each last line.',
      'Add an assertion that would catch a logic error before it ships.',
      'Continue to Lists and Tuples and debug an in-place mutation mistake.',
    ],
    references: [
      { title: 'The Python Tutorial: Errors and Exceptions', url: 'https://docs.python.org/3/tutorial/errors.html', note: 'Tracebacks, raising, and handling.' },
      { title: 'Python Standard Library: Built-in Exceptions', url: 'https://docs.python.org/3/library/exceptions.html', note: 'The exception hierarchy.' },
      { title: 'Python Reference: The try statement', url: 'https://docs.python.org/3/reference/compound_stmts.html#the-try-statement', note: 'Exact try/except/else/finally semantics.' },
    ],
  },
  'lists-and-tuples': {
    analogy:
      'A list is a whiteboard row you can erase, insert, and reorder. A tuple is a sealed parts list: the order and count are part of the design, and you make a new list rather than edit the sealed one.',
    keyTerms: [
      { term: 'Sequence', definition: 'An ordered collection that supports indexing, slicing, and iteration.' },
      { term: 'Index', definition: 'A position in a sequence, starting at 0; -1 is the last position.' },
      { term: 'Slice', definition: 'A new list or tuple made from a start up to, but not including, a stop index.' },
      { term: 'Mutable', definition: 'Can be changed in place after creation. Lists are mutable.' },
      { term: 'Tuple', definition: 'An immutable ordered sequence, useful for fixed-shape data.' },
      { term: 'Shallow copy', definition: 'A new outer sequence that still shares the objects inside it.' },
      { term: 'Unpacking', definition: 'Assigning the items of a sequence to several names in one statement.' },
      { term: 'In place', definition: 'An operation that changes the existing object instead of returning a new one.' },
    ],
    walkthrough: {
      description: 'The central question is whether an operation returns a new list or mutates the existing one.',
      lines: [
        { code: 'numbers = [3, 1, 2]', explanation: 'A list object is created and attached to numbers.' },
        { code: 'numbers.sort()', explanation: 'sort mutates the list in place. It returns None.' },
        { code: 'result = numbers.sort()', explanation: 'This does not sort a copy. It calls sort again and stores None in result.' },
        { code: 'copy = numbers[:]', explanation: 'A slice creates a new outer list. The integer objects inside are shared, which is safe because integers are immutable.' },
        { code: 'copy.append(4)', explanation: 'append mutates only copy. numbers is unaffected.' },
      ],
    },
    commonMistakes: [
      { mistake: 'Assigning result = numbers.sort().', fix: 'sort returns None. Use sorted(numbers) when you need a new sorted list.' },
      { mistake: 'Expecting a slice to include its stop index.', fix: 'The stop is excluded. Use items[1:3] for two items at indexes 1 and 2.' },
      { mistake: 'Assuming a shallow copy duplicates nested lists.', fix: 'Use copy.deepcopy when inner objects must be independent.' },
      { mistake: 'Trying to append to a tuple.', fix: 'Tuples are immutable. Build a new tuple or use a list.' },
    ],
    recap: [
      'Lists are mutable sequences; tuples are immutable sequences.',
      'Indexes start at 0 and -1 means the last item.',
      'Slices return a new sequence and exclude the stop index.',
      'sort mutates and returns None; sorted returns a new list.',
      'Copying is shallow unless you copy the nested objects too.',
    ],
    nextSteps: [
      'Write a function that returns a new list without mutating its input.',
      'Test first and last positions explicitly.',
      'Continue to Dictionaries and Sets for lookup by key and membership.',
    ],
    references: [
      { title: 'The Python Tutorial: Data Structures', url: 'https://docs.python.org/3/tutorial/datastructures.html', note: 'Lists, tuples, and slicing.' },
      { title: 'Python Standard Library: Sequence Types', url: 'https://docs.python.org/3/library/stdtypes.html#sequence-types-list-tuple-range', note: 'Methods and operations.' },
      { title: 'Python Standard Library: copy', url: 'https://docs.python.org/3/library/copy.html', note: 'Shallow versus deep copy.' },
    ],
  },
  'dictionaries-and-sets': {
    analogy:
      'A dictionary is a bank of labelled drawers: each label is unique and opens exactly one drawer. A set is a guest list with no duplicates and no seating order.',
    keyTerms: [
      { term: 'Mapping', definition: 'A collection that maps keys to values. A dictionary is the built-in mapping.' },
      { term: 'Key', definition: 'The label used to look up a value; keys must be hashable and unique.' },
      { term: 'Value', definition: 'The data stored under a key.' },
      { term: 'Hashable', definition: 'Able to produce a stable hash and compare by equality, which is required for keys and set items.' },
      { term: 'Set', definition: 'An unordered collection of unique hashable items.' },
      { term: 'Membership test', definition: 'Checking whether an item is present, usually with in.' },
      { term: 'Deduplication', definition: 'Removing repeated values, often by converting to a set.' },
      { term: 'Counter', definition: 'A collections class that counts occurrences by key.' },
    ],
    walkthrough: {
      description: 'Counting words shows why dictionaries fit frequency problems.',
      lines: [
        { code: 'text = "brick brick plate"', explanation: 'A string of words with a repeated value.' },
        { code: 'counts = {}', explanation: 'An empty dictionary is created. It currently maps nothing.' },
        { code: 'for word in text.split():', explanation: 'split produces the words in order, including the duplicate.' },
        { code: '    counts[word] = counts.get(word, 0) + 1', explanation: 'get returns 0 when the key is absent, so the first occurrence becomes 1. Later occurrences increment the stored value.' },
        { code: 'print(sorted(counts.items()))', explanation: 'items returns key-value pairs; sorted orders them deterministically for display.' },
      ],
    },
    commonMistakes: [
      { mistake: 'Reading a missing key with counts[word].', fix: 'Use counts.get(word, default), or check with in, or catch KeyError deliberately.' },
      { mistake: 'Using a list as a dictionary key.', fix: 'Lists are unhashable. Use a tuple when the key is a fixed sequence.' },
      { mistake: 'Expecting sets to preserve insertion order.', fix: 'Sets are unordered. Sort or use a list when order matters.' },
      { mistake: 'Assuming dict iteration order is random.', fix: 'Dictionaries preserve insertion order, but do not rely on order for meaning unless the contract says so.' },
    ],
    recap: [
      'Dictionaries map unique hashable keys to values.',
      'get supplies a default instead of raising KeyError.',
      'Sets store unique items and make membership tests fast.',
      'Iteration over a dictionary yields keys unless you ask for items or values.',
      'Counter is a dictionary specialised for counting.',
    ],
    nextSteps: [
      'Count words while ignoring case and punctuation.',
      'Compare a set intersection with a manual loop.',
      'Continue to Functions as Building Blocks to package the counting logic.',
    ],
    references: [
      { title: 'The Python Tutorial: Dictionaries', url: 'https://docs.python.org/3/tutorial/datastructures.html#dictionaries', note: 'Core mapping operations.' },
      { title: 'Python Standard Library: Mapping Types', url: 'https://docs.python.org/3/library/stdtypes.html#mapping-types-dict', note: 'get, items, and views.' },
      { title: 'Python Standard Library: collections.Counter', url: 'https://docs.python.org/3/library/collections.html#collections.Counter', note: 'Counting patterns.' },
    ],
  },
  'functions-as-building-blocks': {
    analogy:
      'A function is a machine with an input hopper and an output chute. Default arguments are factory settings. A mutable default is a shared lunchbox that every visitor keeps adding to.',
    keyTerms: [
      { term: 'Function', definition: 'A named, reusable block of behaviour.' },
      { term: 'Parameter and argument', definition: 'A parameter is the name in the definition; an argument is the value supplied by a call.' },
      { term: 'Return value', definition: 'The value a call produces for the caller.' },
      { term: 'Scope', definition: 'The region where a name is visible. Function locals exist only during a call.' },
      { term: 'Local and global', definition: 'Local names are created inside a function; global names live at module level.' },
      { term: 'Default argument', definition: 'A parameter value used when the caller omits that argument.' },
      { term: 'Mutable default trap', definition: 'A default list or dictionary is created once and shared across calls, so changes leak.' },
      { term: 'Pure function', definition: 'A function whose result depends only on its arguments and which has no side effects.' },
    ],
    walkthrough: {
      description: 'A function with a default and a clear return contract.',
      lines: [
        { code: 'def clamp(value, low, high):', explanation: 'Three parameters describe the value and its allowed range.' },
        { code: '    if value < low:', explanation: 'The lower boundary is checked first.' },
        { code: '        return low', explanation: 'Returning immediately keeps the branches independent.' },
        { code: '    if value > high:', explanation: 'The upper boundary is checked next.' },
        { code: '        return high', explanation: 'Exactly one return runs for each call.' },
        { code: '    return value', explanation: 'The normal case returns the original value unchanged.' },
      ],
    },
    commonMistakes: [
      { mistake: 'Using a mutable default: def add(item, bucket=[]).', fix: 'Use None as the default and create a new list inside the function.' },
      { mistake: 'Printing inside a function when callers need the value.', fix: 'Return it. Printing is a side effect, not a result.' },
      { mistake: 'Assuming a function can modify a caller variable by assigning to its name.', fix: 'Assignment inside a function creates a local name. Return the new value.' },
      { mistake: 'Writing one function that validates, calculates, prints, and saves.', fix: 'Split responsibilities so each function can be tested in isolation.' },
    ],
    recap: [
      'Parameters receive arguments positionally or by keyword.',
      'return hands a value back; a function without return gives None.',
      'Local scope keeps temporary names from leaking.',
      'Never use a mutable object as a default value.',
      'Small, pure functions are easiest to test and compose.',
    ],
    nextSteps: [
      'Refactor a repeated calculation into one function.',
      'Write a test for the empty and boundary cases of clamp.',
      'Continue to Modules and the Standard Library to reuse code across files.',
    ],
    references: [
      { title: 'The Python Tutorial: Defining Functions', url: 'https://docs.python.org/3/tutorial/controlflow.html#defining-functions', note: 'Parameters, return, and defaults.' },
      { title: 'Python Tutorial: Default Argument Values', url: 'https://docs.python.org/3/tutorial/controlflow.html#default-argument-values', note: 'The mutable default warning.' },
      { title: 'PEP 8: Function definitions', url: 'https://peps.python.org/pep-0008/#function-and-variable-names', note: 'Naming and layout conventions.' },
    ],
  },
  'modules-and-the-standard-library': {
    analogy:
      'A module is a labelled toolbox. import borrows one toolbox under its own name. from-import takes one tool out. A wildcard import tips the whole toolbox onto the floor, where names are easy to lose.',
    keyTerms: [
      { term: 'Module', definition: 'A Python file whose definitions can be imported by other code.' },
      { term: 'import', definition: 'A statement that loads a module and binds a name to it.' },
      { term: 'Namespace', definition: 'The mapping of names to objects in a scope.' },
      { term: 'Standard library', definition: 'The modules shipped with Python, from json to pathlib.' },
      { term: 'from-import', definition: 'Importing specific names from a module into the current namespace.' },
      { term: 'Alias', definition: 'An alternative local name for an imported module, as in import json as j.' },
      { term: 'Main guard', definition: 'if __name__ == "__main__": code that runs only when the file is executed directly.' },
      { term: 'Shadowing', definition: 'Replacing a name, often accidentally, with another object such as a local json.py file.' },
    ],
    walkthrough: {
      description: 'A JSON round trip shows the value of an explicit module boundary.',
      lines: [
        { code: 'import json', explanation: 'The standard-library json module is loaded and bound to the name json.' },
        { code: 'data = {"bricks": 3, "colour": "red"}', explanation: 'A dictionary holds structured data in memory.' },
        { code: 'text = json.dumps(data)', explanation: 'dumps converts the dictionary to JSON text, suitable for a file or network message.' },
        { code: 'print(text)', explanation: 'The text is displayed with JSON quoting and braces.' },
        { code: 'restored = json.loads(text)', explanation: 'loads parses the text back into Python values. Types are reconstructed according to JSON rules.' },
      ],
    },
    commonMistakes: [
      { mistake: 'Naming your own file json.py or random.py.', fix: 'Rename it. Your file shadows the standard-library module and breaks imports.' },
      { mistake: 'Using from module import *.', fix: 'Import the module or the specific names you need so the origin of each name stays visible.' },
      { mistake: 'Assuming every third-party package is available.', fix: 'Check what the environment ships. The browser lab includes the standard library, not the whole ecosystem.' },
      { mistake: 'Putting script behaviour at module top level.', fix: 'Use a main guard so importing the module does not execute the script.' },
    ],
    recap: [
      'A module is a file of reusable definitions.',
      'Import binds a module name; from-import binds specific names.',
      'The standard library covers JSON, paths, maths, dates, and more.',
      'Local files can shadow standard modules, with confusing results.',
      'A main guard separates importable code from script execution.',
    ],
    nextSteps: [
      'Use pathlib to list files in a folder.',
      'Split a long script into a module and a small entry file.',
      'Continue to Files and Failures to persist the data you serialise.',
    ],
    references: [
      { title: 'The Python Tutorial: Modules', url: 'https://docs.python.org/3/tutorial/modules.html', note: 'Imports, namespaces, and the main guard.' },
      { title: 'The Python Standard Library', url: 'https://docs.python.org/3/library/index.html', note: 'The complete official index.' },
      { title: 'Python Standard Library: json', url: 'https://docs.python.org/3/library/json.html', note: 'dumps and loads semantics.' },
    ],
  },
};
