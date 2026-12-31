import type { Exercise } from '../../types';

/**
 * Additional debugging and independent-practice exercises for the original
 * nine lessons. Every lesson ends with a repair task and a transfer task.
 */
export const extraExercises: Record<string, Exercise[]> = {
  'what-a-program-is': [
    {
      id: 'wap-debug-1',
      type: 'debug',
      title: 'Repair the receipt total',
      prompt:
        'This receipt should total 15 for 3 items at 5 each. It fails the check. Run it, read the failure, and repair the calculation.',
      hints: ['The subtotal is not a sum of the two numbers.', 'Three items at five each means multiplication.'],
      starterCode: `price = 5
quantity = 3
total = price + quantity
print(total)
`,
      tests: 'assert total == 15, "total should be 15"',
      expectedOutput: '15',
      solution: `price = 5
quantity = 3
total = price * quantity
print(total)`,
      explanation:
        'The total of repeated equal prices is price * quantity. Addition produces 8, which is not the amount owed.',
    },
    {
      id: 'wap-code-2',
      type: 'code',
      independent: true,
      title: 'Independent: convert to total minutes',
      prompt:
        'Write total_minutes(hours, minutes) that returns the total number of minutes. For example, one hour and thirty minutes is 90.',
      hints: ['Multiply hours by 60.', 'Add the extra minutes.', 'Return the result instead of printing it.'],
      starterCode: `def total_minutes(hours, minutes):
    # Return the total minutes
    pass
`,
      tests: `assert total_minutes(1, 30) == 90
assert total_minutes(0, 45) == 45
assert total_minutes(2, 0) == 120`,
      solution: `def total_minutes(hours, minutes):
    return hours * 60 + minutes`,
      explanation:
        'Each hour contains 60 minutes, so hours * 60 plus the remaining minutes gives the total.',
    },
  ],
  'algorithms-precise-steps': [
    {
      id: 'alg-debug-1',
      type: 'debug',
      title: 'Repair the strictly-above count',
      prompt:
        'count_above(items, limit) should count values strictly greater than limit. It fails the checks. Run them and repair the comparison.',
      hints: ['A value equal to the limit must not be counted.', 'The strict comparison is >.'],
      starterCode: `def count_above(items, limit):
    count = 0
    for item in items:
        if item >= limit:
            count += 1
    return count
`,
      tests: `assert count_above([1, 5, 9], 5) == 1
assert count_above([], 3) == 0
assert count_above([10, 10], 10) == 0
assert count_above([11], 10) == 1`,
      solution: `def count_above(items, limit):
    count = 0
    for item in items:
        if item > limit:
            count += 1
    return count`,
      explanation:
        '>= includes the limit itself, so 5 is counted when the contract says strictly above. > matches the stated boundary.',
    },
    {
      id: 'alg-code-2',
      type: 'code',
      independent: true,
      title: 'Independent: find the last occurrence',
      prompt:
        'Write find_last(items, target) that returns the index of the last occurrence of target, or -1 when it is absent.',
      hints: ['Searching backwards from the end is one option.', 'enumerate with a reversed range is another.', 'Return -1 after the loop.'],
      starterCode: `def find_last(items, target):
    # Return the last index or -1
    pass
`,
      tests: `assert find_last([1, 2, 1], 1) == 2
assert find_last([4, 5], 9) == -1
assert find_last([], 1) == -1
assert find_last(["a", "b", "a"], "a") == 2`,
      solution: `def find_last(items, target):
    for index in range(len(items) - 1, -1, -1):
        if items[index] == target:
            return index
    return -1`,
      explanation:
        'The reversed range visits the last index first, so the first match found is the last occurrence. The final return covers absence.',
    },
  ],
  'values-types-and-names': [
    {
      id: 'types-debug-1',
      type: 'debug',
      title: 'Repair the age calculation',
      prompt:
        'add_year(age_text) should return the age one year later, but it fails the checks. Run them and repair the type problem.',
      hints: ['age_text is a string.', 'String + int is a TypeError.', 'Convert before adding.'],
      starterCode: `def add_year(age_text):
    return age_text + 1
`,
      tests: `assert add_year("41") == 42
assert add_year("0") == 1
assert add_year("9") == 10`,
      solution: `def add_year(age_text):
    return int(age_text) + 1`,
      explanation:
        'Text that looks like a number is still a string. int converts it to an integer so addition is numeric.',
    },
    {
      id: 'types-code-2',
      type: 'code',
      independent: true,
      title: 'Independent: report a value type',
      prompt:
        'Write type_name(value) that returns the name of the value’s type as a string, for example "int" for 3 and "str" for "3".',
      hints: ['type(value) returns the type object.', 'The type object has a __name__ attribute.', 'Return the string.'],
      starterCode: `def type_name(value):
    # Return the type name
    pass
`,
      tests: `assert type_name(3) == "int"
assert type_name("3") == "str"
assert type_name(3.5) == "float"
assert type_name(True) == "bool"
assert type_name(None) == "NoneType"`,
      solution: `def type_name(value):
    return type(value).__name__`,
      explanation:
        'type returns the class of the value, and __name__ gives its name as a string. This is useful while learning, though production code usually checks behaviour rather than exact type names.',
    },
  ],
  'control-flow': [
    {
      id: 'flow-debug-1',
      type: 'debug',
      title: 'Repair the sign classifier',
      prompt:
        'sign(number) should return "positive", "negative", or "zero". It labels zero incorrectly. Repair the first condition.',
      hints: ['Zero is neither positive nor negative.', 'The first condition currently includes zero.'],
      starterCode: `def sign(number):
    if number >= 0:
        return "positive"
    elif number < 0:
        return "negative"
    return "zero"
`,
      tests: `assert sign(3) == "positive"
assert sign(-3) == "negative"
assert sign(0) == "zero"`,
      solution: `def sign(number):
    if number > 0:
        return "positive"
    elif number < 0:
        return "negative"
    return "zero"`,
      explanation:
        'The first branch swallowed zero because >= includes it. Strict > keeps zero for the final return.',
    },
    {
      id: 'flow-code-2',
      type: 'code',
      independent: true,
      title: 'Independent: sum the even numbers',
      prompt:
        'Write sum_evens(numbers) that returns the sum of the even numbers in the list. Use a loop and an if statement; return 0 for an empty list.',
      hints: ['Start a total at 0.', 'Use number % 2 == 0 to detect an even number.', 'Add only when the condition is true.'],
      starterCode: `def sum_evens(numbers):
    # Return the sum of even numbers
    pass
`,
      tests: `assert sum_evens([1, 2, 3, 4]) == 6
assert sum_evens([]) == 0
assert sum_evens([1, 3]) == 0
assert sum_evens([-2, -3, 2]) == 0`,
      solution: `def sum_evens(numbers):
    total = 0
    for number in numbers:
        if number % 2 == 0:
            total += number
    return total`,
      explanation:
        'The loop checks each value, adds only even values to the running total, and returns 0 when nothing matched.',
    },
  ],
  'reading-errors-and-debugging': [
    {
      id: 'err-code-1',
      type: 'code',
      independent: true,
      title: 'Independent: demand a first item',
      prompt:
        'Write first_item(items) that returns items[0] when the list is non-empty and raises ValueError with the message "empty input" when it is empty.',
      hints: ['Check for emptiness before indexing.', 'Use raise ValueError("empty input").', 'Do not catch your own error.'],
      starterCode: `def first_item(items):
    # Return the first item or raise ValueError
    pass
`,
      tests: `assert first_item([3, 4]) == 3
assert first_item(["x"]) == "x"
try:
    first_item([])
except ValueError as error:
    assert str(error) == "empty input"
else:
    raise AssertionError("empty input should raise ValueError")`,
      solution: `def first_item(items):
    if not items:
        raise ValueError("empty input")
    return items[0]`,
      explanation:
        'An explicit, documented error is easier to handle than an accidental IndexError. The caller can catch ValueError and decide what to do.',
    },
  ],
  'lists-and-tuples': [
    {
      id: 'lists-debug-1',
      type: 'debug',
      title: 'Repair the destructive reversal',
      prompt:
        'reversed_copy(items) should return a new reversed list and leave the input unchanged. It currently mutates the caller’s list. Repair it.',
      hints: ['sort(reverse=True) mutates in place.', 'sorted(items, reverse=True) returns a new list.', 'Do not change the input.'],
      starterCode: `def reversed_copy(items):
    items.sort(reverse=True)
    return items
`,
      tests: `original = [1, 3, 2]
result = reversed_copy(original)
assert result == [3, 2, 1]
assert original == [1, 3, 2], "the input must not be mutated"`,
      solution: `def reversed_copy(items):
    return sorted(items, reverse=True)`,
      explanation:
        'sorted builds a new list and leaves the input alone. sort changes the caller’s list, which violates the function contract.',
    },
    {
      id: 'lists-code-2',
      type: 'code',
      independent: true,
      title: 'Independent: split a list into chunks',
      prompt:
        'Write chunk(items, size) that returns a list of consecutive chunks of the given size. The final chunk may be shorter. Raise ValueError when size is less than 1.',
      hints: ['Loop with range(0, len(items), size).', 'Slice items[start:start + size].', 'Check size before looping.'],
      starterCode: `def chunk(items, size):
    # Return a list of chunks
    pass
`,
      tests: `assert chunk([1, 2, 3, 4, 5], 2) == [[1, 2], [3, 4], [5]]
assert chunk([], 3) == []
assert chunk([1], 1) == [[1]]
try:
    chunk([1], 0)
except ValueError:
    pass
else:
    raise AssertionError("size 0 should raise ValueError")`,
      solution: `def chunk(items, size):
    if size < 1:
        raise ValueError("size must be at least 1")
    return [items[start:start + size] for start in range(0, len(items), size)]`,
      explanation:
        'The range steps by size, and each slice takes at most that many items. Slicing beyond the end is safe and produces the shorter final chunk.',
    },
  ],
  'dictionaries-and-sets': [
    {
      id: 'dict-debug-1',
      type: 'debug',
      title: 'Repair the unique-item filter',
      prompt:
        'unique_in_order(items) should keep the first occurrence of each value and preserve order. It currently returns only repeated values. Repair the membership test.',
      hints: ['The set seen stores values already encountered.', 'A value seen before is a duplicate and should be skipped.', 'Negate the membership test.'],
      starterCode: `def unique_in_order(items):
    seen = set()
    result = []
    for item in items:
        if item in seen:
            result.append(item)
        seen.add(item)
    return result
`,
      tests: `assert unique_in_order([3, 1, 3, 2, 1]) == [3, 1, 2]
assert unique_in_order([]) == []
assert unique_in_order(["a", "a", "a"]) == ["a"]`,
      solution: `def unique_in_order(items):
    seen = set()
    result = []
    for item in items:
        if item not in seen:
            result.append(item)
            seen.add(item)
    return result`,
      explanation:
        'Only unseen values belong in the result. Adding to seen after appending keeps the first occurrence and skips later duplicates.',
    },
    {
      id: 'dict-code-2',
      type: 'code',
      independent: true,
      title: 'Independent: invert a mapping',
      prompt:
        'Write invert(mapping) that returns a new dictionary mapping each value to its key. Raise ValueError if two different keys share the same value, because the inversion would be ambiguous.',
      hints: ['Loop over mapping.items().', 'Check whether the value is already present in the result.', 'Raise ValueError before overwriting.'],
      starterCode: `def invert(mapping):
    # Return the inverted dictionary
    pass
`,
      tests: `assert invert({"a": 1, "b": 2}) == {1: "a", 2: "b"}
assert invert({}) == {}
try:
    invert({"a": 1, "b": 1})
except ValueError:
    pass
else:
    raise AssertionError("duplicate values should raise ValueError")`,
      solution: `def invert(mapping):
    result = {}
    for key, value in mapping.items():
        if value in result:
            raise ValueError("duplicate value: " + repr(value))
        result[value] = key
    return result`,
      explanation:
        'The result dictionary is filled while checking that no value is used twice. Refusing an ambiguous inversion is safer than silently losing a key.',
    },
  ],
  'functions-as-building-blocks': [
    {
      id: 'func-debug-1',
      type: 'debug',
      title: 'Repair the shared default list',
      prompt:
        'add_tag(tag) should return a new list containing only that tag on each independent call. It currently remembers earlier calls. Repair the default.',
      hints: ['A list default is created once.', 'Use None as the default.', 'Create a new list inside the function.'],
      starterCode: `def add_tag(tag, tags=[]):
    tags.append(tag)
    return tags
`,
      tests: `assert add_tag("a") == ["a"]
assert add_tag("b") == ["b"]
assert add_tag("c") == ["c"]`,
      solution: `def add_tag(tag, tags=None):
    if tags is None:
        tags = []
    tags.append(tag)
    return tags`,
      explanation:
        'The default list was created once and shared by every call. None is a safe sentinel; a fresh list is created per call when no list is supplied.',
    },
    {
      id: 'func-code-2',
      type: 'code',
      independent: true,
      title: 'Independent: apply a percentage discount',
      prompt:
        'Write apply_discount(price, percent) that returns the price after removing percent, rounded to two decimal places. Raise ValueError when percent is below 0 or above 100.',
      hints: ['The remaining fraction is (100 - percent) / 100.', 'round(value, 2) controls the decimals.', 'Validate the percent range first.'],
      starterCode: `def apply_discount(price, percent):
    # Return the discounted price
    pass
`,
      tests: `assert apply_discount(100, 25) == 75
assert apply_discount(19.99, 10) == 17.99
assert apply_discount(50, 0) == 50
try:
    apply_discount(10, 101)
except ValueError:
    pass
else:
    raise AssertionError("percent above 100 should raise ValueError")`,
      solution: `def apply_discount(price, percent):
    if percent < 0 or percent > 100:
        raise ValueError("percent must be between 0 and 100")
    return round(price * (100 - percent) / 100, 2)`,
      explanation:
        'The discount removes percent of the price, so the caller pays the remaining fraction. Validation rejects impossible percentages before calculating.',
    },
  ],
  'modules-and-the-standard-library': [
    {
      id: 'mod-debug-1',
      type: 'debug',
      title: 'Repair the missing import',
      prompt:
        'to_json(data) should return JSON text, but it fails with NameError. Run the checks, read the error, and add the missing import.',
      hints: ['The function uses a name that is not defined anywhere.', 'The module is in the standard library.', 'Add import json at the top of the code.'],
      starterCode: `def to_json(data):
    return json.dumps(data)
`,
      tests: `assert to_json({"bricks": 3}) == '{"bricks": 3}'
assert to_json([1, 2]) == '[1, 2]'`,
      solution: `import json

def to_json(data):
    return json.dumps(data)`,
      explanation:
        'Modules must be imported before their names exist. The NameError names json, which points directly at the missing import.',
    },
    {
      id: 'mod-code-2',
      type: 'code',
      independent: true,
      title: 'Independent: parse JSON safely',
      prompt:
        'Write parse_json(text) that returns the parsed Python value when text is valid JSON and returns None when it is invalid. Catch only the JSON decoding failure.',
      hints: ['import json at the top.', 'json.loads parses text.', 'json.JSONDecodeError is a subclass of ValueError.'],
      starterCode: `import json

def parse_json(text):
    # Return the parsed value or None
    pass
`,
      tests: `assert parse_json('{"a": 1}') == {"a": 1}
assert parse_json("[1, 2]") == [1, 2]
assert parse_json("not json") is None
assert parse_json("") is None`,
      solution: `import json

def parse_json(text):
    try:
        return json.loads(text)
    except json.JSONDecodeError:
        return None`,
      explanation:
        'json.loads raises JSONDecodeError for malformed text. Returning None is a documented fallback; other errors still surface.',
    },
  ],
};
