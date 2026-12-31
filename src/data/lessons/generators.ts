import type { Lesson } from '../../types';

const GENERATOR_DESIGN_ANSWER =
  'وقتی داده را یک‌بار و مرحله‌ای مصرف می‌کنیم و لازم نیست همهٔ داده در حافظه باشد، generator مناسب است. اگر داده کوچک است، چند بار پیمایش لازم داریم یا عملیات به کل مجموعه نیاز دارد (مثلاً مرتب‌سازی کامل)، ذخیره در list می‌تواند انتخاب درستی باشد؛ تصمیم باید متناسب با محدودیت حافظه و نیاز الگوریتم باشد.';

export const iteratorsAndGeneratorsLesson: Lesson = {
  id: 'iterators-and-generators',
  bookId: 'advanced-python',
  chapterId: 'iterators-and-generators',
  number: 1,
  title: 'مولدها: داده را به‌اندازهٔ نیاز تولید کن',
  summary:
    'با yield جریان داده بساز، ارزیابی تنبل را برای ورودی بزرگ به کار ببر، و خط لولهٔ مولدها را با مدیریت درست خطا و منابع طراحی کن.',
  level: 'advanced',
  durationMinutes: 85,
  objectives: [
    'تفاوت iterable، iterator و generator را دقیق توضیح بده.',
    'با yield تابع مولد بنویس و تفاوت آن را با return بفهم.',
    'ارزیابی تنبل (lazy evaluation) را برای پردازش داده‌های بزرگ به کار ببر.',
    'generator expression و خط لولهٔ مولدها بساز.',
    'محدودیت یک‌بارمصرف بودن iterator را تشخیص بده.',
    'فایل بزرگ را بدون بارگذاری کامل در حافظه پردازش کن.',
    'خطاها و منابع را در pipeline مولدها درست مدیریت کن.',
  ],
  prerequisites: ['files-and-exceptions', 'python-data-model'],
  skills: ['مولدها', 'ارزیابی تنبل', 'خط لوله داده', 'itertools', 'مدیریت منابع'],
  stages: {
    understand: [
      {
        kind: 'p',
        text:
          'فرض کن یک فایل لاگ ۸ گیگابایتی داری و فقط می‌خواهی تعداد خطاها را بشماری. خواندن همهٔ خط‌ها با readlines و ساختن فهرست دیگری از خطاها مصرف حافظه را زیاد می‌کند؛ درحالی‌که برای شمردن خطاها لازم نیست همهٔ خط‌ها را هم‌زمان نگه داریم.',
      },
      {
        kind: 'code',
        code: `count = 0
with open("server.log", encoding="utf-8") as file:
    for line in file:
        if "ERROR" in line:
            count += 1

print(count)`,
      },
      {
        kind: 'p',
        text:
          'فایل خودش iterable است و خط‌ها را به‌تدریج تحویل می‌دهد. مولدها همین ایده را برای جریان‌های دادهٔ دلخواه در اختیار ما می‌گذارند: به‌جای ساختن کل نتیجه، هر مقدار را وقتی لازم شد تولید کن.',
      },
      { kind: 'h', text: 'از iterator تا generator' },
      {
        kind: 'p',
        text:
          'Iterator شیئی است که next() روی آن مقدار بعدی را می‌دهد و وقتی تمام شد StopIteration ایجاد می‌کند. Generator راه ساده‌ای برای ساخت iterator است.',
      },
      {
        kind: 'code',
        code: `def get_numbers():
    return [1, 2, 3]


numbers = get_numbers()
print(numbers)`,
      },
      { kind: 'output', text: '[1, 2, 3]' },
      {
        kind: 'code',
        code: `def generate_numbers():
    yield 1
    yield 2
    yield 3


numbers = generate_numbers()
print(next(numbers))
print(next(numbers))
print(next(numbers))`,
      },
      { kind: 'output', text: '1\n2\n3' },
      {
        kind: 'p',
        text:
          'وقتی تابعی اجرا شود که در بدنه‌اش yield دارد، فراخوانی آن تابع بلافاصله بدنه را تا انتها اجرا نمی‌کند؛ یک generator object می‌سازد. هر بار که مقدار بعدی درخواست شود، اجرا تا yield بعدی پیش می‌رود. وضعیت محلی تابع حفظ می‌شود و فراخوانی بعدی از همان نقطه ادامه می‌یابد.',
      },
      { kind: 'h', text: 'تفاوت return و yield' },
      {
        kind: 'list',
        items: [
          'return: اجرای تابع را تمام می‌کند و نتیجه را برمی‌گرداند.',
          'yield: یک مقدار را موقتاً تحویل می‌دهد، اجرای تابع را متوقف می‌کند و وضعیت را برای ادامه حفظ می‌کند.',
        ],
      },
      {
        kind: 'code',
        code: `def countdown(start):
    current = start
    while current > 0:
        yield current
        current -= 1
    return "finished"


for value in countdown(3):
    print(value)`,
      },
      { kind: 'output', text: '3\n2\n1' },
      {
        kind: 'p',
        text:
          'مقدار "finished" در پیمایش معمول حلقه چاپ نمی‌شود؛ پایان generator با StopIteration نشان داده می‌شود و مقدار بازگشتی آن در ویژگی value استثنا قرار می‌گیرد. معمولاً برای مصرف‌کنندهٔ معمولی، پایان کافی است و نیازی به این مقدار نیست.',
      },
      { kind: 'h', text: 'وضعیت حفظ‌شده و یک‌بارمصرف بودن' },
      {
        kind: 'code',
        code: `def steps():
    print("start")
    yield "A"
    print("middle")
    yield "B"
    print("end")


it = steps()
print("created")
print(next(it))
print(next(it))`,
      },
      { kind: 'output', text: 'created\nstart\nA\nmiddle\nB' },
      {
        kind: 'list',
        ordered: true,
        items: [
          'فراخوانی steps() فقط generator را می‌سازد؛ هنوز print("start") اجرا نشده است.',
          'اولین next اجرا را تا yield اول جلو می‌برد.',
          'دومین next از نقطهٔ توقف قبلی ادامه می‌دهد.',
          'چون بار سوم next صدا زده نشده، print("end") هنوز اجرا نشده است.',
        ],
      },
      {
        kind: 'code',
        code: `values = (number * 2 for number in range(3))
print(list(values))
print(list(values))`,
      },
      { kind: 'output', text: '[0, 2, 4]\n[]' },
      {
        kind: 'p',
        text:
          'Generator معمولاً یک‌بارمصرف است. پس از رسیدن به پایان، دوباره از ابتدا شروع نمی‌شود. اگر لازم داری چند بار از داده عبور کنی، باید منبع قابل تکرار داشته باشی یا نتیجه را آگاهانه ذخیره کنی. تبدیل generator به list همهٔ مقادیر را در حافظه نگه می‌دارد و مزیت lazy را از بین می‌برد.',
      },
      { kind: 'h', text: 'Generator expression' },
      {
        kind: 'code',
        code: `squares_list = [number * number for number in range(5)]
squares_generator = (number * number for number in range(5))

print(squares_list)
print(next(squares_generator))
print(next(squares_generator))`,
      },
      { kind: 'output', text: '[0, 1, 4, 9, 16]\n0\n1' },
      {
        kind: 'p',
        text:
          'فهرست همهٔ نتیجه‌ها را فوری تولید می‌کند. generator expression هر مقدار را هنگام درخواست تولید می‌کند. برای جمع‌زدن یک جریان، اغلب نیازی به فهرست واسط نیست: sum(number * number for number in range(1_000_000)) یک میلیون مربع را در یک فهرست ذخیره نمی‌کند؛ sum مقادیر generator را یکی‌یکی مصرف می‌کند.',
      },
      { kind: 'h', text: 'خط لولهٔ مولدها' },
      {
        kind: 'p',
        text:
          'فرض کن دادهٔ تراکنش‌ها را می‌خوانیم، تراکنش‌های معتبر را نگه می‌داریم و مبلغ‌ها را جمع می‌کنیم.',
      },
      {
        kind: 'code',
        code: `def parse_rows(rows):
    for row in rows:
        parts = row.strip().split(",")
        if len(parts) != 2:
            continue
        user, raw_amount = parts
        try:
            amount = int(raw_amount)
        except ValueError:
            continue
        yield user, amount


def positive_transactions(rows):
    for user, amount in parse_rows(rows):
        if amount > 0:
            yield user, amount


raw_rows = [
    "sara,120",
    "ali,-30",
    "bad row",
    "mina,450",
]

valid = positive_transactions(raw_rows)
print(list(valid))`,
      },
      { kind: 'output', text: "[('sara', 120), ('mina', 450)]" },
      {
        kind: 'list',
        items: [
          'parse_rows شکل داده را بررسی و تبدیل می‌کند.',
          'positive_transactions یک شرط دامنه را اعمال می‌کند.',
          'مصرف‌کننده تصمیم می‌گیرد نتیجه را چاپ، جمع یا ذخیره کند.',
        ],
      },
      {
        kind: 'p',
        text:
          'مزیت pipeline این است که مراحل می‌توانند جریان را به‌تدریج به هم تحویل دهند. اگر مرحلهٔ آخر فقط اولین ۱۰ نتیجه را لازم داشته باشد، مراحل قبلی هم ممکن است فقط به‌اندازهٔ لازم اجرا شوند.',
      },
      { kind: 'h', text: 'ابزارهای itertools' },
      {
        kind: 'code',
        code: `from itertools import islice, chain, count

numbers = count(10)
print(list(islice(numbers, 4)))

combined = chain(["A", "B"], ["C"])
print(list(combined))`,
      },
      { kind: 'output', text: "[10, 11, 12, 13]\n['A', 'B', 'C']" },
      {
        kind: 'list',
        items: [
          'count جریان بالقوهٔ نامتناهی تولید می‌کند.',
          'islice بخشی محدود از جریان را مصرف می‌کند.',
          'chain چند iterable را پشت سر هم پیمایش می‌کند.',
        ],
      },
      {
        kind: 'callout',
        tone: 'warning',
        title: 'جریان نامتناهی',
        text:
          'جریان نامتناهی را مستقیماً به list() نده؛ برنامه ممکن است هرگز تمام نشود یا منابع را مصرف کند. ابتدا آن را محدود کن.',
      },
      { kind: 'h', text: 'خطا و پاک‌سازی منابع' },
      {
        kind: 'p',
        text:
          'مولدها ممکن است هنگام مصرف خطا بدهند، نه هنگام ساخته‌شدن. این نکته در مدیریت منابع اهمیت دارد. فایل را با with باز کن و مصرف generator را داخل همان بلوک انجام بده:',
      },
      {
        kind: 'code',
        code: `def read_nonempty_lines(path):
    with open(path, encoding="utf-8") as file:
        for line in file:
            cleaned = line.strip()
            if cleaned:
                yield cleaned


for line in read_nonempty_lines("notes.txt"):
    print(line)`,
      },
      {
        kind: 'p',
        text:
          'در این مثال، بلوک with در طول پیمایش فعال می‌ماند و پس از تمام‌شدن generator یا خروج از تابع، فایل بسته می‌شود. با این حال اگر generator را نیمه‌کاره رها کنی و مرجع آن را نگه داری، زمان پاک‌سازی می‌تواند مبهم شود. برای منابع حیاتی، مصرف را در یک محدودهٔ with کنترل‌شده انجام بده یا از context manager صریح استفاده کن.',
      },
      {
        kind: 'p',
        text:
          'نکتهٔ مهم: generator را جایگزین مدیریت خطا نکن. خطاهای ورودی را فقط وقتی می‌توانی رد کنی که سیاست دامنه روشن باشد. گرفتن همهٔ Exception و نادیده‌گرفتن آن، دادهٔ خراب را پنهان می‌کند.',
      },
      { kind: 'h', text: 'اندازه‌گیری حافظه و زمان' },
      {
        kind: 'p',
        text:
          'Lazy همیشه سریع‌تر نیست. generator معمولاً حافظهٔ کمتری مصرف می‌کند، اما ممکن است سربار فراخوانی و ادامهٔ اجرا داشته باشد. list comprehension برای دادهٔ کوچک می‌تواند سریع‌تر باشد. انتخاب باید بر اساس نیاز و اندازه‌گیری باشد.',
      },
      {
        kind: 'code',
        code: `import sys

numbers_list = [number for number in range(10_000)]
numbers_gen = (number for number in range(10_000))

print(sys.getsizeof(numbers_list))
print(sys.getsizeof(numbers_gen))`,
      },
      {
        kind: 'p',
        text:
          'این اندازه فقط اندازهٔ مستقیم شیء را نشان می‌دهد و همهٔ حافظهٔ اشیای ارجاع‌شده را حساب نمی‌کند؛ پس معیار کامل مصرف حافظه نیست. برای تحلیل جدی‌تر از ابزارهایی مانند tracemalloc استفاده کن و سناریوی واقعی را اندازه بگیر.',
      },
    ],
    analyze: [
      { kind: 'h', text: 'تحلیل قدم‌به‌قدم' },
      {
        kind: 'code',
        code: `def even_numbers(limit):
    for number in range(limit):
        if number % 2 == 0:
            yield number


stream = even_numbers(6)
first = next(stream)
second = next(stream)
remaining = list(stream)

print(first)
print(second)
print(remaining)`,
      },
      { kind: 'output', text: '0\n2\n[4]' },
      {
        kind: 'list',
        ordered: true,
        items: [
          'generator ساخته می‌شود اما هنوز حلقه شروع نشده.',
          'next اول تا اولین yield می‌رود و ۰ را می‌دهد.',
          'next دوم ادامه می‌دهد و ۲ را می‌دهد.',
          'list باقی جریان را مصرف می‌کند؛ فقط ۴ باقی مانده است.',
          'generator بعد از مصرف کامل تمام می‌شود.',
        ],
      },
      { kind: 'h', text: 'اشتباه‌های رایج' },
      {
        kind: 'list',
        ordered: true,
        items: [
          'فکر کردن اینکه فراخوانی تابع مولد همه‌چیز را اجرا می‌کند: فقط generator object ساخته می‌شود؛ اجرا با next یا حلقه شروع می‌شود.',
          'مصرف دوبارهٔ generator: iterator تمام‌شده از ابتدا شروع نمی‌شود. در صورت نیاز به چند عبور، منبع را دوباره بساز یا داده را ذخیره کن.',
          'تبدیل بی‌دلیل به list: این کار همهٔ مقادیر را در حافظه می‌ریزد و مزیت lazy را از بین می‌برد.',
          'فراموش‌کردن جریان نامتناهی: count و برخی generatorها پایان طبیعی ندارند؛ مصرف را محدود کن.',
          'پنهان‌کردن خطاها با except گسترده: خطای واقعی را ثبت یا به‌درستی منتقل کن.',
          'فرض اینکه generator همیشه سریع‌تر است: حافظه و زمان دو معیار جدا هستند؛ اندازه‌گیری کن.',
          'بستن فایل پیش از مصرف generator: generatorی که به فایل وابسته است باید در محدودهٔ عمر فایل مصرف شود.',
        ],
      },
    ],
    build: [
      { kind: 'h', text: 'تمرین ساختنی: pipeline تحلیل نمره' },
      {
        kind: 'list',
        items: [
          'parse_scores(rows): هر ورودی رشته‌ای با قالب name,score است.',
          'ردیف‌های ناقص را رد کند.',
          'نمره را به int تبدیل کند؛ مقدار غیرعددی را رد کند.',
          'نمره باید بین ۰ تا ۱۰۰ باشد؛ خارج از بازه رد شود.',
          'نام پس از strip خالی نباشد.',
          'خروجی را به‌صورت generator از tupleهای (name, score) تولید کند.',
          'passing_scores(rows, minimum=60): از parse_scores استفاده کند و فقط نمره‌های بزرگ‌تر یا مساوی minimum را yield کند.',
          'داده‌ها را در فهرست واسط ذخیره نکند.',
          'average_score(rows): میانگین نمره‌های معتبر را برگرداند؛ اگر هیچ نمرهٔ معتبری نبود None برگرداند.',
        ],
      },
      {
        kind: 'code',
        caption: 'کد اولیه',
        code: `def parse_scores(rows):
    pass


def passing_scores(rows, minimum=60):
    pass


def average_score(rows):
    pass`,
      },
      { kind: 'h', text: 'تست‌های آشکار' },
      {
        kind: 'code',
        code: `rows = [
    "Sara,90",
    "Ali,55",
    " ,80",
    "Mina,not-a-number",
    "Reza,101",
    "Nima,70",
    "broken",
]
assert list(parse_scores(rows)) == [("Sara", 90), ("Ali", 55), ("Nima", 70)]
assert list(passing_scores(rows)) == [("Sara", 90), ("Nima", 70)]
assert list(passing_scores(rows, minimum=80)) == [("Sara", 90)]
assert average_score(rows) == 71.66666666666667
assert average_score(["bad", "A,101"]) is None`,
      },
      {
        kind: 'callout',
        tone: 'tip',
        title: 'تنبل بمان',
        text:
          'parse_scores باید generator باشد و پیش از next منبع را مصرف نکند. average باید ورودی یک‌بارمصرف را فقط یک بار پیمایش کند. بررسی‌های نهایی شامل generator ورودی، comma اضافه، مقدار اعشاری و مرزهای ۰ و ۱۰۰ است.',
      },
    ],
    verify: [
      {
        kind: 'p',
        text:
          'بانک آزمون این درس هشت پرسش دارد. کدها با assertionهای واقعی بررسی می‌شوند و پاسخ تشریحی تا درخواست تو پنهان می‌ماند.',
      },
      { kind: 'h', text: 'نمره‌دهی و تسلط' },
      {
        kind: 'table',
        headers: ['بخش', 'امتیاز'],
        rows: [
          ['سؤالات ۱ تا ۵', '25'],
          ['سه تابع pipeline و تست‌های آشکار', '35'],
          ['تحلیل مصرف حافظه و انتخاب ساختار', '15'],
          ['چالش chunked', '15'],
          ['توضیح تفاوت iterable، iterator و generator با مثال', '10'],
          ['مجموع', '100'],
        ],
      },
      {
        kind: 'callout',
        tone: 'info',
        title: 'شرط تسلط',
        text:
          'حداقل ۸۰ از ۱۰۰ و عبور از تمام تست‌های کدنویسی. در این پلتفرم، تسلط درس فقط با پاس شدن همهٔ تمرین‌ها ثبت می‌شود؛ جدول برای ارزیابی کلاسی یا انسانی است.',
      },
      {
        kind: 'callout',
        tone: 'warning',
        title: 'محدودیت اجرای مرورگر',
        text:
          'مثال‌های این درس از فایل محلی استفاده نمی‌کنند؛ ورودی/خروجی فایل در محیط مرورگر به فایل مجازی Pyodide وابسته است. pipeline با فهرست و generator آزمایش می‌شود.',
      },
    ],
  },
  perspectives: {
    beginner:
      'تابعی که yield دارد، همهٔ نتیجه‌ها را یک‌جا نمی‌سازد؛ هر بار یک مقدار می‌دهد. generator یک‌بارمصرف است: بعد از تمام شدن، پیمایش دوم خالی است.',
    intermediate:
      'generator expression و pipeline مرحله‌ها را به هم وصل می‌کنند. داده را تا وقتی لازم نشده مصرف نکن و جریان نامتناهی را با islice محدود کن. برای چند پیمایش، منبع تازه یا list آگاهانه بساز.',
    advanced:
      'lazy فقط مصرف حافظه را تغییر می‌دهد، نه لزوماً زمان را. generator را در محدودهٔ منابعش مصرف کن، خطاهای ورودی را با سیاست روشن مدیریت کن و برای تصمیم عملکردی اندازه‌گیری واقعی انجام بده.',
  },
  examples: [
    {
      id: 'generator-countdown',
      title: 'yield و حفظ وضعیت',
      code: `def countdown(start):
    current = start
    while current > 0:
        yield current
        current -= 1
    return "finished"


for value in countdown(3):
    print(value)`,
      expectedOutput: '3\n2\n1',
      editable: true,
    },
    {
      id: 'generator-lazy-steps',
      title: 'اجرای تنبل و یک‌بارمصرف',
      code: `def steps():
    print("start")
    yield "A"
    print("middle")
    yield "B"
    print("end")


it = steps()
print("created")
print(next(it))
print(next(it))`,
      expectedOutput: 'created\nstart\nA\nmiddle\nB',
      editable: true,
    },
    {
      id: 'generator-expression',
      title: 'generator expression',
      code: `squares_list = [number * number for number in range(5)]
squares_generator = (number * number for number in range(5))

print(squares_list)
print(next(squares_generator))
print(next(squares_generator))`,
      expectedOutput: '[0, 1, 4, 9, 16]\n0\n1',
      editable: true,
    },
    {
      id: 'generator-pipeline',
      title: 'pipeline تراکنش‌ها',
      code: `def parse_rows(rows):
    for row in rows:
        parts = row.strip().split(",")
        if len(parts) != 2:
            continue
        user, raw_amount = parts
        try:
            amount = int(raw_amount)
        except ValueError:
            continue
        yield user, amount


def positive_transactions(rows):
    for user, amount in parse_rows(rows):
        if amount > 0:
            yield user, amount


raw_rows = [
    "sara,120",
    "ali,-30",
    "bad row",
    "mina,450",
]

valid = positive_transactions(raw_rows)
print(list(valid))`,
      expectedOutput: "[('sara', 120), ('mina', 450)]",
      editable: true,
    },
    {
      id: 'generator-itertools',
      title: 'islice و chain',
      code: `from itertools import islice, chain, count

numbers = count(10)
print(list(islice(numbers, 4)))

combined = chain(["A", "B"], ["C"])
print(list(combined))`,
      expectedOutput: "[10, 11, 12, 13]\n['A', 'B', 'C']",
      editable: true,
    },
    {
      id: 'generator-even-numbers',
      title: 'مصرف بخشی از جریان',
      code: `def even_numbers(limit):
    for number in range(limit):
        if number % 2 == 0:
            yield number


stream = even_numbers(6)
first = next(stream)
second = next(stream)
remaining = list(stream)

print(first)
print(second)
print(remaining)`,
      expectedOutput: '0\n2\n[4]',
      editable: true,
    },
  ],
  exercises: [
    {
      id: 'gen-mc-yield-return',
      type: 'multiple-choice',
      title: 'فراخوانی تابع مولد',
      prompt: 'فراخوانی تابعی که در بدنهٔ آن yield وجود دارد، معمولاً چه چیزی برمی‌گرداند؟',
      options: ['فهرست همهٔ مقادیر', 'generator object', 'آخرین مقدار yieldشده', 'None در همهٔ حالت‌ها'],
      correctIndex: 1,
      optionExplanations: [
        'نادرست: فهرست همهٔ مقادیر ساخته نمی‌شود؛ اجرا تنبل است.',
        'درست: اجرای بدنه با درخواست مقدار بعدی شروع می‌شود؛ فراخوانی اولیه generator را می‌سازد.',
        'نادرست: آخرین مقدار فقط پس از مصرف کامل تولید می‌شود.',
        'نادرست: فراخوانی تابع مولد generator object برمی‌گرداند.',
      ],
      hints: ['تابع مولد در فراخوانی اول اجرا نمی‌شود.', 'برای گرفتن مقدار از next استفاده می‌کنی.'],
      solution: 'generator object',
      explanation: 'اجرای بدنه با درخواست مقدار بعدی شروع می‌شود؛ فراخوانی اولیه generator را می‌سازد.',
    },
    {
      id: 'gen-predict-two-pass',
      type: 'predict-output',
      title: 'خروجی پیمایش دوم',
      prompt: 'خروجی را دقیق بنویس:',
      code: `def values():
    yield "A"
    yield "B"

stream = values()
print(next(stream))
print(list(stream))
print(list(stream))`,
      expectedOutput: "A\n['B']\n[]",
      hints: ['next اول A را مصرف می‌کند.', 'generator پس از پایان از ابتدا شروع نمی‌شود.'],
      solution: "A\n['B']\n[]",
      explanation: 'next اول A را مصرف می‌کند؛ list دوم فقط B را می‌بیند؛ generator پس از آن تمام شده است.',
    },
    {
      id: 'gen-short-stop',
      type: 'short-answer',
      title: 'پایان iterator',
      prompt: 'استثنای استاندارد پایان iterator چیست؟',
      acceptedAnswers: ['StopIteration', 'stopiteration'],
      hints: ['نام با Stop شروع می‌شود.', 'این استثنا پایان پیمایش را اعلام می‌کند.'],
      solution: 'StopIteration',
      explanation: 'StopIteration پایان iterator را اعلام می‌کند و حلقه را متوقف می‌کند.',
    },
    {
      id: 'gen-mc-islice',
      type: 'multiple-choice',
      title: 'محدودکردن جریان نامتناهی',
      prompt: 'کدام روش برای گرفتن فقط ۵ مقدار از یک جریان بالقوه نامتناهی مناسب است؟',
      options: ['list(stream)', 'tuple(stream)', 'islice(stream, 5)', 'sorted(stream)'],
      correctIndex: 2,
      optionExplanations: [
        'نادرست: list تمام جریان نامتناهی را مصرف می‌کند.',
        'نادرست: tuple هم جریان را کامل مصرف می‌کند.',
        'درست: islice مصرف جریان را به تعداد مشخص محدود می‌کند.',
        'نادرست: sorted به همهٔ عناصر نیاز دارد و روی جریان نامتناهی تمام نمی‌شود.',
      ],
      hints: ['به itertools فکر کن.', 'باید مصرف را به ۵ مقدار محدود کنی.'],
      solution: 'islice(stream, 5)',
      explanation: 'islice مصرف جریان را به تعداد مشخص محدود می‌کند.',
    },
    {
      id: 'gen-debug-two-pass',
      type: 'debug',
      title: 'پیمایش دوم را تعمیر کن',
      prompt:
        'کد زیر یک generator می‌سازد. چرا پیمایش دوم خالی است و اگر بخواهیم دو بار پیمایش کنیم چه باید بکنیم؟',
      starterCode: `def two_pass():
    numbers = (n for n in range(3))
    return list(numbers), list(numbers)`,
      tests: `first, second = two_pass()
assert first == [0, 1, 2], "first pass must contain all values"
assert second == [0, 1, 2], "second pass must start from the source again"`,
      hints: ['generator یک iterator یک‌بارمصرف است.', 'منبع را دوباره بساز یا نتیجه را در list ذخیره کن.'],
      solution: `def two_pass():
    numbers = [n for n in range(3)]
    return list(numbers), list(numbers)`,
      explanation:
        'generator یک iterator یک‌بارمصرف است و پس از پیمایش اول تمام می‌شود. باید generator را دوباره از منبع بسازیم یا در صورت نیاز واقعی نتیجه را در ساختاری مانند list ذخیره کنیم.',
    },
    {
      id: 'gen-code-pipeline',
      type: 'code',
      title: 'pipeline تحلیل نمره',
      prompt:
        'سه تابع parse_scores، passing_scores و average_score را مطابق تمرین کامل کن و تست‌های آشکار را پاس کن. بررسی‌های نهایی شامل ورودی generator، comma اضافه، مقدار اعشاری و مرزهای ۰ و ۱۰۰ هستند.',
      starterCode: `def parse_scores(rows):
    pass


def passing_scores(rows, minimum=60):
    pass


def average_score(rows):
    pass`,
      tests: `rows = [
    "Sara,90",
    "Ali,55",
    " ,80",
    "Mina,not-a-number",
    "Reza,101",
    "Nima,70",
    "broken",
]
assert list(parse_scores(rows)) == [("Sara", 90), ("Ali", 55), ("Nima", 70)], "valid rows only"
assert list(passing_scores(rows)) == [("Sara", 90), ("Nima", 70)], "default minimum must be 60"
assert list(passing_scores(rows, minimum=80)) == [("Sara", 90)], "minimum must be inclusive"
assert list(passing_scores(rows, minimum=0)) == [("Sara", 90), ("Ali", 55), ("Nima", 70)], "minimum 0 boundary"
assert list(passing_scores(rows, minimum=100)) == [], "minimum 100 boundary"
assert average_score(rows) == 71.66666666666667, "average must use valid scores only"
assert average_score(["bad", "A,101"]) is None, "no valid scores must return None"

consumed = []
def generated_rows():
    for row in ["A,10", "B,20"]:
        consumed.append(row)
        yield row

stream = parse_scores(generated_rows())
assert consumed == [], "parse_scores must be lazy before next"
first = next(stream)
assert first == ("A", 10), "first lazy value"
assert consumed == ["A,10"], "parse_scores must consume one row at a time"
assert list(stream) == [("B", 20)], "remaining values"

assert list(parse_scores(["A,1,2", "B,50"])) == [("B", 50)], "extra comma must be rejected"
assert list(parse_scores(["A,-1", "B,101", "C,1.5", "D,"])) == [], "invalid scores must be rejected"
assert list(parse_scores(["  Nima  ,70"])) == [("Nima", 70)], "name must be trimmed"
assert list(parse_scores(["   ,70"])) == [], "whitespace-only name must be rejected"
assert average_score(iter(["A,10", "B,20"])) == 15, "average must accept an iterator"
assert average_score(iter(["A,10", "B,20"])) == 15, "average must not reuse an exhausted source"`,
      hints: [
        'parse_scores باید با yield کار کند و ردیف‌های نامعتبر را continue کند.',
        'passing_scores فقط روی خروجی parse_scores پیمایش کند.',
        'average_score یک بار پیمایش کند و count را نگه دارد.',
      ],
      solution: `def parse_scores(rows):
    for row in rows:
        if not isinstance(row, str):
            continue
        parts = row.split(",")
        if len(parts) != 2:
            continue
        name = parts[0].strip()
        raw_score = parts[1].strip()
        if not name:
            continue
        try:
            score = int(raw_score)
        except ValueError:
            continue
        if not 0 <= score <= 100:
            continue
        yield name, score


def passing_scores(rows, minimum=60):
    for name, score in parse_scores(rows):
        if score >= minimum:
            yield name, score


def average_score(rows):
    total = 0
    count = 0
    for _, score in parse_scores(rows):
        total += score
        count += 1
    if count == 0:
        return None
    return total / count`,
      explanation:
        'parse_scores یک generator تنبل است که شکل و بازه را بررسی می‌کند. passing_scores بدون فهرست واسط فیلتر می‌کند. average_score یک بار جریان را مصرف می‌کند و در نبود دادهٔ معتبر None می‌دهد.',
      independent: true,
    },
    {
      id: 'gen-short-design',
      type: 'short-answer',
      title: 'generator یا readlines؟',
      prompt:
        'برای پردازش فایل چندگیگابایتی، چه زمانی generator مناسب‌تر از readlines است؟ چه زمانی تبدیل به list منطقی است؟',
      acceptedAnswers: [GENERATOR_DESIGN_ANSWER, 'generator', 'مولد', 'list'],
      hints: ['به یک‌بارمصرف بودن و حافظه فکر کن.', 'مرتب‌سازی کامل به همهٔ داده نیاز دارد.'],
      solution: GENERATOR_DESIGN_ANSWER,
      explanation:
        'وقتی داده را یک‌بار و مرحله‌ای مصرف می‌کنیم و لازم نیست همهٔ داده در حافظه باشد، generator مناسب است. اگر داده کوچک است، چند بار پیمایش لازم داریم یا عملیات به کل مجموعه نیاز دارد، ذخیره در list می‌تواند انتخاب درستی باشد.',
    },
    {
      id: 'gen-code-chunked',
      type: 'code',
      title: 'چالش انتقالی: chunked',
      prompt:
        'یک generator به نام chunked(iterable, size) طراحی کن که ورودی را به دسته‌های حداکثر sizeتایی yield کند. size باید عدد صحیح مثبت باشد. در پایان، دستهٔ ناقص هم باید برگردد.',
      starterCode: `def chunked(iterable, size):
    # TODO: yield chunks without eagerly consuming the input
    pass`,
      tests: `assert list(chunked([1, 2, 3, 4, 5], 2)) == [[1, 2], [3, 4], [5]], "incomplete last chunk"
assert list(chunked([], 2)) == [], "empty input must produce no chunks"
assert list(chunked(iter([1, 2, 3]), 3)) == [[1, 2, 3]], "iterator input"
assert list(chunked([1], 1)) == [[1]], "single item"

def expect_value_error(size, label):
    try:
        list(chunked([1, 2], size))
    except ValueError:
        return
    raise AssertionError(label)

expect_value_error(0, "zero size must fail")
expect_value_error(-1, "negative size must fail")
expect_value_error(True, "bool size must fail")
expect_value_error(1.5, "float size must fail")

consumed = []
def source():
    for value in [1, 2, 3]:
        consumed.append(value)
        yield value

stream = chunked(source(), 2)
assert consumed == [], "chunked must not eagerly consume input"
first = next(stream)
assert first == [1, 2], "first chunk"
assert consumed == [1, 2], "only the first chunk may be consumed"
assert list(stream) == [[3]], "remaining incomplete chunk"`,
      hints: ['size را برای bool، int و مثبت بودن بررسی کن.', 'از iter(iterable) و next استفاده کن.', 'دستهٔ خالی را yield نکن.'],
      solution: `def chunked(iterable, size):
    if isinstance(size, bool) or not isinstance(size, int) or size <= 0:
        raise ValueError("size must be a positive integer")
    iterator = iter(iterable)
    while True:
        chunk = []
        for _ in range(size):
            try:
                chunk.append(next(iterator))
            except StopIteration:
                break
        if not chunk:
            return
        yield chunk
        if len(chunk) < size:
            return`,
      explanation:
        'chunked به‌اندازهٔ هر دسته مصرف می‌کند و دستهٔ ناقص را هم برمی‌گرداند. size نامعتبر، از جمله bool، پیش از هر مصرفی رد می‌شود.',
      independent: true,
    },
  ],
  contentLocale: 'fa',
  analogy:
    'مولد مثل نوار نقالهٔ کارخانه است: به‌جای انبارکردن همهٔ محصولات، هر قطعه وقتی ایستگاه بعدی آن را بخواهد ساخته می‌شود. اگر نوار را یک‌بار تا انتها مصرف کنی، برای عبور دوم باید نوار تازه‌ای راه بیندازی.',
  keyTerms: [
    { term: 'generator', definition: 'تابعی با yield که به‌جای ساختن کل نتیجه، iterator تنبل تولید می‌کند.' },
    { term: 'yield', definition: 'دستوری که یک مقدار را تحویل می‌دهد و وضعیت تابع را برای ادامه حفظ می‌کند.' },
    { term: 'lazy evaluation', definition: 'تولید مقدار فقط در زمان نیاز، به جای محاسبهٔ همهٔ نتیجه از پیش.' },
    { term: 'generator expression', definition: 'عبارت پرانتزی شبیه list comprehension که مقادیر را تنبل تولید می‌کند.' },
    { term: 'pipeline', definition: 'زنجیره‌ای از مراحل که جریان داده را به‌تدریج به مرحلهٔ بعد تحویل می‌دهند.' },
    { term: 'StopIteration', definition: 'استثنایی که پایان iterator یا generator را اعلام می‌کند.' },
    { term: 'islice', definition: 'ابزار itertools برای مصرف محدود بخشی از یک جریان.' },
  ],
  walkthrough: {
    description:
      'این برنامه یک generator می‌سازد، دو مقدار اول را با next مصرف می‌کند و باقی جریان را با list می‌گیرد.',
    lines: [
      { code: 'def even_numbers(limit):', explanation: 'تابع مولد تعریف می‌شود؛ فراخوانی آن فوراً حلقه را اجرا نمی‌کند.' },
      { code: '    for number in range(limit):', explanation: 'حلقه به‌تدریج اعداد را بررسی می‌کند.' },
      { code: '        if number % 2 == 0:', explanation: 'فقط اعداد زوج عبور می‌کنند.' },
      { code: '            yield number', explanation: 'هر عدد زوج تحویل داده می‌شود و وضعیت حفظ می‌شود.' },
      { code: 'stream = even_numbers(6)', explanation: 'generator ساخته می‌شود، اما هنوز مصرف نشده است.' },
      { code: 'first = next(stream)', explanation: 'اولین مقدار، ۰، تولید می‌شود.' },
      { code: 'second = next(stream)', explanation: 'ادامهٔ اجرا مقدار ۲ را می‌دهد.' },
      { code: 'remaining = list(stream)', explanation: 'باقی جریان تا پایان مصرف می‌شود؛ فقط ۴ می‌ماند.' },
      { code: 'print(first)', explanation: '۰ چاپ می‌شود.' },
      { code: 'print(second)', explanation: '۲ چاپ می‌شود.' },
      { code: 'print(remaining)', explanation: 'فهرست [4] چاپ می‌شود.' },
    ],
  },
  commonMistakes: [
    { mistake: 'فکر کردن اینکه فراخوانی تابع مولد همه‌چیز را اجرا می‌کند.', fix: 'فقط generator object ساخته می‌شود؛ اجرا با next یا حلقه شروع می‌شود.' },
    { mistake: 'مصرف دوبارهٔ generator.', fix: 'iterator تمام‌شده از ابتدا شروع نمی‌شود. در صورت نیاز به چند عبور، منبع را دوباره بساز یا داده را ذخیره کن.' },
    { mistake: 'تبدیل بی‌دلیل به list.', fix: 'این کار همهٔ مقادیر را در حافظه می‌ریزد و مزیت lazy را از بین می‌برد.' },
    { mistake: 'فراموش‌کردن جریان نامتناهی.', fix: 'count و برخی generatorها پایان طبیعی ندارند؛ مصرف را محدود کن.' },
    { mistake: 'پنهان‌کردن خطاها با except گسترده.', fix: 'خطای واقعی را ثبت یا به‌درستی منتقل کن.' },
    { mistake: 'فرض اینکه generator همیشه سریع‌تر است.', fix: 'حافظه و زمان دو معیار جدا هستند؛ اندازه‌گیری کن.' },
    { mistake: 'بستن فایل پیش از مصرف generator.', fix: 'generatorی که به فایل وابسته است باید در محدودهٔ عمر فایل مصرف شود.' },
  ],
  recap: [
    'iterable منبعی است که iterator می‌دهد؛ iterator مقدار بعدی را نگه می‌دارد؛ generator راه سادهٔ ساخت iterator با yield است.',
    'yield مقدار را تحویل می‌دهد و وضعیت تابع را حفظ می‌کند؛ return تابع را تمام می‌کند.',
    'lazy evaluation اجازه می‌دهد داده فقط هنگام نیاز تولید شود.',
    'generator expression برای جریان‌های ساده و pipelineها مفید است.',
    'iterator یک‌بارمصرف است؛ مصرف دوباره به منبع تازه یا ذخیرهٔ نتیجه نیاز دارد.',
    'جریان نامتناهی را محدود کن و منابعی مانند فایل را در محدودهٔ عمر درست مصرف کن.',
    'generator اغلب حافظه را کاهش می‌دهد، اما همیشه سریع‌تر نیست؛ اندازه‌گیری کن.',
  ],
  nextSteps: [
    'pipeline نمره را با ورودی generator و مرزهای ۰ و ۱۰۰ آزمایش کن.',
    'chunked را با iterable خالی و اندازهٔ نامعتبر بررسی کن.',
    'یک جریان نامتناهی بساز و با islice محدودش کن.',
  ],
  references: [
    { title: 'Generator Expressions', url: 'https://docs.python.org/3/reference/expressions.html#generator-expressions', note: 'نحو و رفتار generator expression.' },
    { title: 'Yield expressions', url: 'https://docs.python.org/3/reference/expressions.html#yield-expressions', note: 'yield و وضعیت تابع.' },
    { title: 'Iterator Types', url: 'https://docs.python.org/3/library/stdtypes.html#iterator-types', note: 'iterable، iterator و StopIteration.' },
    { title: 'itertools', url: 'https://docs.python.org/3/library/itertools.html', note: 'islice، chain، count و ابزارهای جریان.' },
    { title: 'PEP 255 — Simple Generators', url: 'https://peps.python.org/pep-0255/', note: 'طرح اولیهٔ generatorها.' },
  ],
};
