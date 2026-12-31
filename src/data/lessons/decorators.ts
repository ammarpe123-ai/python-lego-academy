import type { Lesson } from '../../types';

const WRAPS_ANSWER =
  'functools.wraps metadataهایی مانند نام و docstring را حفظ می‌کند و ارتباط با تابع اصلی را برای ابزارهای introspection و مستندسازی نگه می‌دارد.';

const DESIGN_ANSWER =
  'دکوراتور برای رفتار مشترک مناسب‌تر است، چون ثبت زمان را از بدنهٔ هر endpoint جدا می‌کند. اما باید logging امن، حفظ استثنا، حفظ metadata، و context درخواست را در نظر گرفت و دکوراتور را جایگزین منطق دامنه نکرد.';

const PROJECT_SOLUTION = `from functools import wraps
from time import perf_counter


def log_call(function):
    @wraps(function)
    def wrapper(*args, **kwargs):
        print(f"{function.__name__} positional={len(args)}")
        return function(*args, **kwargs)

    return wrapper


def measure_time(function):
    @wraps(function)
    def wrapper(*args, **kwargs):
        started = perf_counter()
        try:
            return function(*args, **kwargs)
        finally:
            elapsed = perf_counter() - started
            print(f"{function.__name__}: {elapsed:.6f}s")

    return wrapper


def require_role(role):
    def decorate(function):
        @wraps(function)
        def wrapper(*args, **kwargs):
            user = kwargs.get("user")
            if user is None and args and isinstance(args[0], dict):
                user = args[0]
            if not isinstance(user, dict) or user.get("role") != role:
                raise PermissionError("role is not allowed")
            return function(*args, **kwargs)

        return wrapper

    return decorate`;

export const decoratorsLesson: Lesson = {
  id: 'decorators',
  bookId: 'advanced-python',
  chapterId: 'decorators-and-context-managers',
  number: 2,
  title: 'دکوراتورها: رفتار را بدون دست‌کاری هستهٔ تابع گسترش بده',
  summary:
    'تابع را به‌عنوان مقدار ببین، closure را بفهم، دکوراتور ساده و پارامتردار بساز، metadata را با functools.wraps حفظ کن و مرزهای استفادهٔ درست را تشخیص بده.',
  level: 'advanced',
  durationMinutes: 150,
  objectives: [
    'تابع را به‌عنوان یک مقدار به تابع دیگر بدهی و برگردانی.',
    'closure و نقش محیط واژگانی را توضیح بدهی.',
    'دکوراتور ساده و پارامتردار بسازی.',
    'امضای عمومی تابع را با functools.wraps حفظ کنی.',
    'ترتیب اجرای چند دکوراتور را تحلیل کنی.',
    'دکوراتورها را برای ثبت رویداد، اندازه‌گیری زمان و اعتبارسنجی به‌کار ببری.',
    'تشخیص بدهی چه زمانی دکوراتور انتخاب بدی است.',
  ],
  prerequisites: ['iterators-and-generators'],
  skills: ['دکوراتور', 'closure', 'تابع مرتبه‌بالا', 'functools.wraps', 'اعتبارسنجی'],
  stages: {
    understand: [
      { kind: 'h', text: 'تابع هم یک شیء است' },
      {
        kind: 'p',
        text:
          'در پایتون، تابع را می‌توان در متغیر ذخیره کرد، به تابع دیگری داد و از تابع دیگری برگرداند.',
      },
      {
        kind: 'code',
        code: `def greet(name):
    return f"سلام {name}"

action = greet
print(action("آوا"))`,
      },
      { kind: 'output', text: 'سلام آوا' },
      {
        kind: 'p',
        text:
          'تابع greet اجرا نشده؛ خود شیء تابع به action نسبت داده شده است. این ویژگی پایهٔ طراحی مرتبه‌بالا است.',
      },
      {
        kind: 'code',
        code: `def run_twice(function, value):
    first = function(value)
    return function(first)

def add_mark(text):
    return text + "!"

print(run_twice(add_mark, "سلام"))`,
      },
      { kind: 'output', text: 'سلام!!' },
      { kind: 'h', text: 'تابع داخلی و closure' },
      {
        kind: 'p',
        text:
          'تابع داخلی می‌تواند به متغیرهای تابع بیرونی دسترسی داشته باشد. اگر تابع داخلی پس از پایان اجرای تابع بیرونی برگردانده شود، محیط موردنیازش حفظ می‌شود؛ به این رفتار closure می‌گوییم.',
      },
      {
        kind: 'code',
        code: `def make_multiplier(factor):
    def multiply(number):
        return number * factor
    return multiply

double = make_multiplier(2)
triple = make_multiplier(3)
print(double(8), triple(8))`,
      },
      { kind: 'output', text: '16 24' },
      {
        kind: 'p',
        text:
          'مقدار factor برای هر closure جداگانه حفظ شده است. برای تغییر متغیر محلیِ تابع بیرونی از nonlocal استفاده می‌شود؛ global برای نام‌های سطح ماژول است و جایگزین nonlocal نیست.',
      },
      { kind: 'h', text: 'ساخت نخستین دکوراتور' },
      {
        kind: 'p',
        text:
          'دکوراتور تابعی است که معمولاً یک تابع می‌گیرد و تابعی تازه با رفتار افزوده برمی‌گرداند.',
      },
      {
        kind: 'code',
        code: `def announce(function):
    def wrapper(*args, **kwargs):
        print("شروع")
        result = function(*args, **kwargs)
        print("پایان")
        return result
    return wrapper

@announce
def calculate(a, b):
    return a + b

print(calculate(4, 5))`,
      },
      { kind: 'output', text: 'شروع\nپایان\n9' },
      {
        kind: 'p',
        text:
          'معادل مفهومیِ @announce این است: calculate = announce(calculate). دکوراتور در زمان تعریف تابع اعمال می‌شود؛ wrapper هنگام فراخوانی تابع تزئین‌شده اجرا می‌شود.',
      },
      { kind: 'h', text: 'چرا *args و **kwargs؟' },
      {
        kind: 'p',
        text:
          'wrapper باید قرارداد فراخوانی تابع اصلی را عبور دهد. *args آرگومان‌های موقعیتی و **kwargs آرگومان‌های کلیدی را می‌گیرد. این wrapper برای تابعی که ورودی می‌خواهد شکست می‌خورد:',
      },
      {
        kind: 'code',
        code: `def bad_decorator(function):
    def wrapper():
        return function()
    return wrapper`,
      },
      {
        kind: 'p',
        text:
          'الگوی عمومی درست: wrapper(*args, **kwargs) ورودی‌ها را می‌گیرد و آن‌ها را به function(*args, **kwargs) می‌دهد.',
      },
      { kind: 'h', text: 'حفظ metadata با functools.wraps' },
      {
        kind: 'code',
        code: `from functools import wraps

def announce(function):
    @wraps(function)
    def wrapper(*args, **kwargs):
        print(f"در حال اجرای {function.__name__}")
        return function(*args, **kwargs)
    return wrapper

@announce
def area(width, height):
    """مساحت مستطیل را برمی‌گرداند."""
    return width * height

print(area.__name__)
print(area.__doc__)`,
      },
      { kind: 'output', text: 'area\nمساحت مستطیل را برمی‌گرداند.' },
      {
        kind: 'p',
        text:
          'wraps metadata استاندارد را منتقل می‌کند و __wrapped__ را نیز در دسترس می‌گذارد. بدون آن، نام و docstring قابل مشاهدهٔ تابع ممکن است به wrapper اشاره کند.',
      },
      { kind: 'h', text: 'دکوراتور پارامتردار' },
      {
        kind: 'p',
        text:
          'برای پیکربندی دکوراتور، یک تابع بیرونی پارامتر را می‌گیرد و دکوراتور واقعی را برمی‌گرداند.',
      },
      {
        kind: 'code',
        code: `from functools import wraps

def repeat(times):
    if times < 0:
        raise ValueError("times نمی‌تواند منفی باشد")

    def decorate(function):
        @wraps(function)
        def wrapper(*args, **kwargs):
            result = None
            for _ in range(times):
                result = function(*args, **kwargs)
            return result
        return wrapper
    return decorate

@repeat(3)
def say(message):
    print(message)

say("تمرین")`,
      },
      { kind: 'output', text: 'تمرین\nتمرین\nتمرین' },
      {
        kind: 'callout',
        tone: 'warning',
        title: 'تکرار کورکورانه خطرناک است',
        text:
          'این نسخه فقط نتیجهٔ آخرین اجرا را برمی‌گرداند. اگر تابع دارای اثر جانبی باشد، آن اثر سه بار رخ می‌دهد. برای تابع‌های دارای پرداخت، حذف داده یا ارسال پیام، تکرار کورکورانه خطرناک است.',
      },
      { kind: 'h', text: 'ترتیب دکوراتورها' },
      {
        kind: 'p',
        text:
          '@first روی @second معادل task = first(second(task)) است. بنابراین دکوراتور نزدیک‌تر به تابع، زودتر روی تابع اصلی اعمال می‌شود؛ اما ترتیب پیام‌های زمان اجرا به ساختار wrapperها بستگی دارد. برای فهم دقیق، هر wrapper را جداگانه دنبال کن.',
      },
      { kind: 'h', text: 'کاربرد واقعی: اندازه‌گیری زمان' },
      {
        kind: 'code',
        code: `from functools import wraps
from time import perf_counter

def measure_time(function):
    @wraps(function)
    def wrapper(*args, **kwargs):
        started = perf_counter()
        try:
            return function(*args, **kwargs)
        finally:
            elapsed = perf_counter() - started
            print(f"{function.__name__}: {elapsed:.6f}s")
    return wrapper

@measure_time
def total(limit):
    return sum(range(limit))

print(total(100_000))`,
      },
      {
        kind: 'p',
        text:
          'استفاده از finally باعث می‌شود حتی هنگام رخ‌دادن استثنا هم زمان ثبت شود. این دکوراتور استثنا را نمی‌بلعد؛ خطا همچنان به فراخواننده می‌رسد.',
      },
      { kind: 'h', text: 'کاربرد: اعتبارسنجی ورودی' },
      {
        kind: 'code',
        code: `from functools import wraps

def require_positive(function):
    @wraps(function)
    def wrapper(value, *args, **kwargs):
        if value <= 0:
            raise ValueError("مقدار باید مثبت باشد")
        return function(value, *args, **kwargs)
    return wrapper

@require_positive
def reciprocal(value):
    return 1 / value`,
      },
      {
        kind: 'p',
        text:
          'این نمونه عمداً فقط آرگومان اول را بررسی می‌کند. در طراحی عمومی باید قرارداد تابع را شفاف تعریف کنی؛ اعتبارسنجی مبهم روی هر آرگومان می‌تواند رفتار ناخواسته بسازد.',
      },
      { kind: 'h', text: 'دکوراتورهای کلاس و متد' },
      {
        kind: 'p',
        text:
          '@property، @classmethod و @staticmethod نمونه‌هایی از ابزارهای مبتنی بر descriptor هستند که در سطح زبان با syntax دکوراتور استفاده می‌شوند. ترتیب آن‌ها مهم است.',
      },
      {
        kind: 'code',
        code: `class Temperature:
    def __init__(self, celsius):
        self._celsius = celsius

    @property
    def celsius(self):
        return self._celsius

    @celsius.setter
    def celsius(self, value):
        if value < -273.15:
            raise ValueError("کمتر از صفر مطلق")
        self._celsius = value`,
      },
      { kind: 'h', text: 'خطاهای رایج و تصمیم طراحی' },
      {
        kind: 'list',
        items: [
          'برنگرداندن نتیجهٔ تابع اصلی از wrapper.',
          'فراموش‌کردن *args و **kwargs.',
          'نادیده‌گرفتن استثنا یا تبدیل ناخواستهٔ آن.',
          'فراموش‌کردن wraps و خراب‌شدن ابزارهای introspection.',
          'اعمال چندبارهٔ دکوراتور و ایجاد اثر جانبی تکراری.',
          'استفاده از دکوراتور برای منطقی که بهتر است یک تابع عادی یا کلاس روشن باشد.',
          'مخفی‌کردن وابستگی‌ها و دشوارکردن تست.',
        ],
      },
      {
        kind: 'callout',
        tone: 'tip',
        title: 'قاعده',
        text:
          'اگر رفتار افزوده، عمومی و قابل‌استفادهٔ مجدد است و قرارداد تابع را مخدوش نمی‌کند، دکوراتور گزینهٔ خوبی است. اگر منطق پیچیده، وابسته به وضعیت یا پر از تنظیمات است، کلاس یا composition ممکن است خواناتر باشد.',
      },
    ],
    analyze: [
      { kind: 'h', text: 'تحلیل ترتیب دکوراتورها' },
      { kind: 'p', text: 'کد زیر را بدون اجرا تحلیل کن:' },
      {
        kind: 'code',
        code: `def tag(function):
    def wrapper(*args, **kwargs):
        return f"[{function(*args, **kwargs)}]"
    return wrapper

@tag
@tag
def name():
    return "Python"

print(name())`,
      },
      { kind: 'output', text: '[[Python]]' },
      {
        kind: 'p',
        text:
          'ابتدا تابع اصلی با دکوراتور داخلی و سپس خروجی آن با دکوراتور بیرونی پوشانده می‌شود.',
      },
    ],
    build: [
      { kind: 'h', text: 'مرحلهٔ ساخت' },
      {
        kind: 'p',
        text: 'یک دکوراتور log_call بنویس که:',
      },
      {
        kind: 'list',
        ordered: true,
        items: [
          'نام تابع را ثبت کند.',
          'تعداد آرگومان‌های موقعیتی را ثبت کند.',
          'تابع اصلی را دقیقاً یک‌بار اجرا کند.',
          'مقدار بازگشتی را بدون تغییر برگرداند.',
          'اگر تابع خطا داد، خطا را دوباره بالا بفرستد.',
          'از functools.wraps استفاده کند.',
        ],
      },
      {
        kind: 'p',
        text:
          'سپس retry را به‌صورت دکوراتور پارامتردار بساز؛ تعداد تلاش‌ها باید مثبت باشد و فقط خطاهای مشخص‌شده در پارامتر exceptions را دوباره امتحان کند. دربارهٔ خطر تکرار side effect توضیح بنویس.',
      },
      {
        kind: 'callout',
        tone: 'warning',
        title: 'مرز دکوراتور',
        text:
          'دکوراتور خوب قرارداد را شفاف نگه می‌دارد. دکوراتوری که استثنا را می‌بلعد، metadata را از بین می‌برد یا اثر جانبی را بی‌دلیل تکرار می‌کند، حتی اگر کوتاه باشد انتخاب بدی است.',
      },
    ],
    verify: [
      {
        kind: 'p',
        text:
          'بانک آزمون این درس هشت تمرین دارد. تمرین‌های کدنویسی با assertionهای واقعی بررسی می‌شوند. آزمون پایانی و روبریک برای ارزیابی کلاسی یا انسانی جداگانه آمده‌اند.',
      },
      { kind: 'h', text: 'آزمون پایانی' },
      {
        kind: 'table',
        headers: ['پرسش', 'پاسخ'],
        rows: [
          ['تابع مرتبه‌بالا چیست؟', 'تابعی که تابع می‌گیرد یا برمی‌گرداند.'],
          ['closure چه چیزی را حفظ می‌کند؟', 'ارجاع به متغیرهای محیط واژگانی موردنیاز.'],
          ['@d از نظر مفهومی معادل چه انتسابی است؟', 'f = d(f).'],
          ['چرا wrapper عمومی از *args, **kwargs استفاده می‌کند؟', 'عبور قرارداد فراخوانی متنوع تابع.'],
          ['نقش wraps چیست؟', 'حفظ metadata و اطلاعات تابع اصلی.'],
          ['دکوراتور پارامتردار چند لایه تابع معمولاً دارد؟', 'معمولاً سه لایه: پیکربندی، ساخت دکوراتور، wrapper.'],
          ['ترتیب @A @B چگونه است؟', 'f = A(B(f)).'],
          ['چرا retry برای عملیات دارای اثر جانبی خطرناک است؟', 'ممکن است پرداخت، ارسال یا ثبت را چند بار انجام دهد.'],
        ],
      },
      { kind: 'h', text: 'روبریک ۱۰۰ امتیازی' },
      {
        kind: 'table',
        headers: ['بخش', 'امتیاز'],
        rows: [
          ['درک تابع مرتبه‌بالا و closure', '15'],
          ['دکوراتور ساده صحیح', '15'],
          ['عبور آرگومان و خروجی', '15'],
          ['حفظ metadata', '10'],
          ['دکوراتور پارامتردار', '15'],
          ['مدیریت استثنا و اثر جانبی', '10'],
          ['تست و edge case', '10'],
          ['خوانایی و مستندسازی', '10'],
        ],
      },
      { kind: 'h', text: 'آزمون‌های ارزیابی پیشنهادی' },
      {
        kind: 'list',
        items: [
          'تابع بدون آرگومان و با positional/keyword arguments.',
          'تابع با خروجی None، صفر، رشته و شیء.',
          'تابعی که exception می‌دهد.',
          'چند دکوراتور تو در تو.',
          'metadata و __wrapped__.',
          'پارامتر صفر یا منفی برای repeat/retry.',
          'اثبات اینکه تابع اصلی دقیقاً به تعداد مورد انتظار اجرا می‌شود.',
          'عدم بلعیدن exception.',
        ],
      },
    ],
  },
  perspectives: {
    beginner:
      'دکوراتور یک تابع را می‌گیرد و نسخهٔ تازه‌ای برمی‌گرداند. wrapper باید ورودی‌ها را بپذیرد، تابع اصلی را صدا بزند و نتیجه‌اش را برگرداند.',
    intermediate:
      'برای حفظ نام و docstring از functools.wraps استفاده کن. برای دکوراتور پارامتردار سه لایه لازم است. ترتیب @A @B معادل A(B(f)) است و اثر جانبی را در retry جدی بگیر.',
    advanced:
      'دکوراتور برای cross-cutting concern مناسب است، نه برای پنهان‌کردن منطق دامنه. استثنا، metadata، context و اثر جانبی را صریح مدیریت کن و مرز تست‌پذیری را حفظ کن.',
  },
  examples: [
    {
      id: 'decorators-function-value',
      title: 'تابع به‌عنوان مقدار',
      code: `def greet(name):
    return f"سلام {name}"

action = greet
print(action("آوا"))`,
      expectedOutput: 'سلام آوا',
      editable: true,
    },
    {
      id: 'decorators-closure',
      title: 'closure با multiplier',
      code: `def make_multiplier(factor):
    def multiply(number):
        return number * factor
    return multiply

double = make_multiplier(2)
triple = make_multiplier(3)
print(double(8), triple(8))`,
      expectedOutput: '16 24',
      editable: true,
    },
    {
      id: 'decorators-announce',
      title: 'دکوراتور ساده',
      code: `def announce(function):
    def wrapper(*args, **kwargs):
        print("شروع")
        result = function(*args, **kwargs)
        print("پایان")
        return result
    return wrapper

@announce
def calculate(a, b):
    return a + b

print(calculate(4, 5))`,
      expectedOutput: 'شروع\nپایان\n9',
      editable: true,
    },
    {
      id: 'decorators-wraps',
      title: 'حفظ metadata با wraps',
      code: `from functools import wraps

def announce(function):
    @wraps(function)
    def wrapper(*args, **kwargs):
        print(f"در حال اجرای {function.__name__}")
        return function(*args, **kwargs)
    return wrapper

@announce
def area(width, height):
    """مساحت مستطیل را برمی‌گرداند."""
    return width * height

print(area.__name__)
print(area.__doc__)`,
      expectedOutput: 'area\nمساحت مستطیل را برمی‌گرداند.',
      editable: true,
    },
    {
      id: 'decorators-repeat',
      title: 'دکوراتور پارامتردار',
      code: `from functools import wraps

def repeat(times):
    if times < 0:
        raise ValueError("times نمی‌تواند منفی باشد")

    def decorate(function):
        @wraps(function)
        def wrapper(*args, **kwargs):
            result = None
            for _ in range(times):
                result = function(*args, **kwargs)
            return result
        return wrapper
    return decorate

@repeat(3)
def say(message):
    print(message)

say("تمرین")`,
      expectedOutput: 'تمرین\nتمرین\nتمرین',
      editable: true,
    },
    {
      id: 'decorators-measure',
      title: 'اندازه‌گیری زمان با finally',
      code: `from functools import wraps
from time import perf_counter

def measure_time(function):
    @wraps(function)
    def wrapper(*args, **kwargs):
        started = perf_counter()
        try:
            return function(*args, **kwargs)
        finally:
            elapsed = perf_counter() - started
            print(f"{function.__name__}: {elapsed:.6f}s")
    return wrapper

@measure_time
def total(limit):
    return sum(range(limit))

print(total(100_000))`,
      editable: true,
    },
    {
      id: 'decorators-property',
      title: 'property و setter',
      code: `class Temperature:
    def __init__(self, celsius):
        self._celsius = celsius

    @property
    def celsius(self):
        return self._celsius

    @celsius.setter
    def celsius(self, value):
        if value < -273.15:
            raise ValueError("کمتر از صفر مطلق")
        self._celsius = value

temperature = Temperature(20)
temperature.celsius = 25
print(temperature.celsius)`,
      expectedOutput: '25',
      editable: true,
    },
  ],
  exercises: [
    {
      id: 'dec-mc-return',
      type: 'multiple-choice',
      title: 'دکوراتور ساده چه برمی‌گرداند؟',
      prompt: 'دکوراتور ساده معمولاً چه چیزی برمی‌گرداند؟',
      options: ['رشته', 'تابع جایگزین یا wrapper', 'ماژول', 'کلاس پایه'],
      correctIndex: 1,
      optionExplanations: [
        'نادرست: دکوراتور رشته برنمی‌گرداند.',
        'درست: دکوراتور تابعی می‌گیرد و تابع جایگزین یا wrapper برمی‌گرداند.',
        'نادرست: ماژول از دکوراتور برنمی‌گردد.',
        'نادرست: دکوراتور کلاس پایه نمی‌سازد.',
      ],
      hints: ['به announce و wrapper فکر کن.', 'دکوراتور یک callable برمی‌گرداند.'],
      solution: 'تابع جایگزین یا wrapper',
      explanation: 'دکوراتور ساده تابعی می‌گیرد و تابعی تازه با رفتار افزوده برمی‌گرداند.',
    },
    {
      id: 'dec-predict-double',
      type: 'predict-output',
      title: 'خروجی decorate را پیش‌بینی کن',
      prompt: 'خروجی را دقیق بنویس:',
      code: `def decorate(fn):
    def inner():
        return fn() * 2
    return inner

@decorate
def value():
    return 7

print(value())`,
      expectedOutput: '14',
      hints: ['decorate تابع را با inner جایگزین می‌کند.', 'inner خروجی 7 را دو برابر می‌کند.'],
      solution: '14',
      explanation: 'value با inner جایگزین می‌شود؛ inner مقدار 7 را برمی‌گرداند و آن را در 2 ضرب می‌کند.',
    },
    {
      id: 'dec-short-wraps',
      type: 'short-answer',
      title: 'نقش functools.wraps',
      prompt: 'چرا functools.wraps مهم است؟',
      acceptedAnswers: [WRAPS_ANSWER, 'metadata', 'نام و docstring', 'حفظ metadata'],
      hints: ['به نام، docstring و introspection فکر کن.', 'wrapper بدون wraps هویت تابع اصلی را پنهان می‌کند.'],
      solution: WRAPS_ANSWER,
      explanation:
        'wraps نام، docstring و metadata تابع اصلی را حفظ می‌کند و __wrapped__ را در دسترس ابزارهای introspection قرار می‌دهد.',
    },
    {
      id: 'dec-code-count-calls',
      type: 'code',
      title: 'count_calls را بساز',
      prompt:
        'دکوراتور count_calls بنویس که تعداد دفعات فراخوانی را در attribute به نام calls نگه دارد. تابع باید همچنان مقدار اصلی را برگرداند. شمارنده برای هر تابع مستقل باشد؛ مقدار اولیه صفر؛ افزایش دقیقاً یک بار برای هر فراخوانی.',
      starterCode: `from functools import wraps


def count_calls(function):
    pass`,
      tests: `@count_calls
def add(a, b=0):
    return a + b

assert add.calls == 0, "counter must start at zero"
assert add(2, 3) == 5, "return value must be preserved"
assert add.calls == 1, "first call must increment exactly once"
assert add(10) == 10, "keyword/default arguments must work"
assert add.calls == 2, "second call must increment exactly once"
assert add.__name__ == "add", "wraps must preserve the name"

@count_calls
def other():
    return "ok"

assert other.calls == 0, "counters must be independent"
assert other() == "ok"
assert other.calls == 1
assert add.calls == 2, "other function must not change add.calls"

@count_calls
def returns_none():
    return None

@count_calls
def raises():
    raise RuntimeError("boom")

assert returns_none() is None
assert returns_none.calls == 1
try:
    raises()
except RuntimeError:
    pass
else:
    raise AssertionError("exception must propagate")
assert raises.calls == 1, "failed call still counts once"
assert raises.__wrapped__ is not None, "wraps must expose __wrapped__"`,
      hints: [
        'در wrapper مقدار function را صدا بزن و نتیجه را return کن.',
        'شمارنده را روی wrapper بساز، نه روی تابع اصلی.',
        'از functools.wraps استفاده کن.',
      ],
      solution: `from functools import wraps


def count_calls(function):
    @wraps(function)
    def wrapper(*args, **kwargs):
        wrapper.calls += 1
        return function(*args, **kwargs)

    wrapper.calls = 0
    return wrapper`,
      explanation:
        'شمارنده روی wrapper مستقل است و پیش از فراخوانی تابع اصلی یک بار افزایش می‌یابد. استثنا را نمی‌بلعد و metadata را با wraps حفظ می‌کند.',
      independent: true,
    },
    {
      id: 'dec-debug-return',
      type: 'debug',
      title: 'نتیجهٔ تابع را نجات بده',
      prompt: 'کد زیر نتیجهٔ تابع را دور می‌اندازد. اصلاحش کن.',
      starterCode: `def broken(fn):
    def wrapper(*args, **kwargs):
        fn(*args, **kwargs)
    return wrapper`,
      tests: `@broken
def add(a, b):
    return a + b

assert add(2, 3) == 5, "wrapper must return the original result"
assert add(0, 0) == 0, "zero result must not become None"
assert add("a", "b") == "ab", "string result must be preserved"`,
      hints: ['نتیجهٔ fn را در متغیر بریز و return کن.', 'بدون return، خروجی wrapper همیشه None است.'],
      solution: `def broken(fn):
    def wrapper(*args, **kwargs):
        return fn(*args, **kwargs)
    return wrapper`,
      explanation: 'wrapper باید نتیجهٔ تابع اصلی را برگرداند؛ فراخوانی بدون return مقدار None به فراخواننده می‌دهد.',
    },
    {
      id: 'dec-short-order',
      type: 'short-answer',
      title: 'معادل انتساب ترتیب دکوراتور',
      prompt: '@A روی @B قرار گرفته است. عبارت انتساب معادل را بنویس.',
      acceptedAnswers: ['f = A(B(f))', 'f=A(B(f))', 'A(B(f))'],
      hints: ['دکوراتور نزدیک‌تر به تابع اول اعمال می‌شود.', 'از بیرون به درون بخوان.'],
      solution: 'f = A(B(f))',
      explanation: 'دکوراتور پایین‌تر اول اعمال می‌شود؛ سپس دکوراتور بالایی نتیجهٔ آن را می‌پوشاند.',
    },
    {
      id: 'dec-short-design',
      type: 'short-answer',
      title: 'دکوراتور یا تکرار دستی؟',
      prompt:
        'برای ثبت زمان اجرای endpointها، دکوراتور مناسب‌تر است یا تکرار دستی کد در هر endpoint؟ دلیل و محدودیت را شرح بده.',
      acceptedAnswers: [DESIGN_ANSWER, 'دکوراتور', 'decorator'],
      hints: ['رفتار مشترک را جدا کن.', 'logging، exception، metadata و context را فراموش نکن.'],
      solution: DESIGN_ANSWER,
      explanation:
        'دکوراتور رفتار مشترک را از هر endpoint جدا می‌کند، اما باید استثنا و metadata را حفظ کند و جایگزین منطق دامنه نشود.',
    },
    {
      id: 'dec-code-project',
      type: 'code',
      title: 'بستهٔ کوچک دکوراتورها',
      prompt:
        'log_call، measure_time و require_role(role) را بساز. آرگومان‌ها و مقدار بازگشتی باید حفظ شوند، استثناها گم نشوند، metadata حفظ شود، نقش نامعتبر دسترسی نگیرد و ترتیب دو دکوراتور قابل پیش‌بینی باشد.',
      starterCode: `from functools import wraps
from time import perf_counter


def log_call(function):
    pass


def measure_time(function):
    pass


def require_role(role):
    pass`,
      tests: `import io
from contextlib import redirect_stdout

@log_call
def add(a, b=0):
    return a + b

buffer = io.StringIO()
with redirect_stdout(buffer):
    assert add(2, 3) == 5
    assert add(4, b=5) == 9
text = buffer.getvalue()
assert "add" in text, "log must include the function name"
assert "2" in text, "log must include positional argument count"
assert add.__name__ == "add", "log_call must preserve metadata"

@measure_time
def fail():
    raise RuntimeError("boom")

try:
    fail()
except RuntimeError:
    pass
else:
    raise AssertionError("measure_time must not swallow exceptions")
assert fail.__name__ == "fail", "measure_time must preserve metadata"

@require_role("admin")
def delete(user):
    return "deleted"

assert delete({"role": "admin"}) == "deleted", "authorized user must pass"
try:
    delete({"role": "member"})
except PermissionError:
    pass
else:
    raise AssertionError("wrong role must be rejected")
try:
    delete({})
except PermissionError:
    pass
else:
    raise AssertionError("missing role must be rejected"
)

@require_role("admin")
@log_call
def create(user, value):
    return value

assert create({"role": "admin"}, 7) == 7, "decorator order must preserve arguments"
assert create.__name__ == "create", "stacked decorators must preserve metadata"`,
      hints: [
        'در log_call نام تابع و len(args) را چاپ کن.',
        'measure_time باید try/finally داشته باشد و نتیجه را return کند.',
        'require_role باید role کاربر را بررسی کند و PermissionError بدهد.',
      ],
      solution: PROJECT_SOLUTION,
      explanation:
        'log_call رفتار را ثبت می‌کند، measure_time زمان را در finally گزارش می‌دهد و require_role دسترسی را پیش از اجرا بررسی می‌کند. هر سه با wraps metadata را حفظ می‌کنند و استثنا را نمی‌بلعند.',
      independent: true,
    },
  ],
  contentLocale: 'fa',
  analogy:
    'دکوراتور مثل جلد محافظ و برچسب دور یک ابزار است: خود ابزار را از نو نمی‌سازد، اما ورود و خروج، ثبت و ایمنی را دور آن سازمان می‌دهد. اگر جلد دریچه‌های لازم را بپوشاند یا خروجی ابزار را گم کند، طراحی بد است.',
  keyTerms: [
    { term: 'تابع مرتبه‌بالا', definition: 'تابعی که تابعی را به‌عنوان ورودی می‌گیرد یا تابعی برمی‌گرداند.' },
    { term: 'closure', definition: 'تابع داخلی که به متغیرهای محیط واژگانی خود ارجاع می‌دهد و آن‌ها را حفظ می‌کند.' },
    { term: 'دکوراتور', definition: 'تابعی که تابعی را می‌گیرد و نسخهٔ تازه‌ای با رفتار افزوده برمی‌گرداند.' },
    { term: 'wrapper', definition: 'تابع داخلی دکوراتور که فراخوانی را می‌پوشاند و رفتار افزوده را اجرا می‌کند.' },
    { term: 'functools.wraps', definition: 'ابزاری برای انتقال metadata و حفظ هویت تابع اصلی در wrapper.' },
    { term: 'دکوراتور پارامتردار', definition: 'دکوراتوری که نخست پارامترهای پیکربندی را می‌گیرد و سپس دکوراتور واقعی را می‌سازد.' },
    { term: 'اثر جانبی', definition: 'تغییری بیرون از مقدار بازگشتی تابع، مانند چاپ، ارسال یا نوشتن داده.' },
  ],
  walkthrough: {
    description:
      'این دکوراتور نام تابع را چاپ می‌کند، ورودی‌ها را عبور می‌دهد و نتیجه را بدون تغییر برمی‌گرداند.',
    lines: [
      { code: 'from functools import wraps', explanation: 'ابزار حفظ metadata وارد می‌شود.' },
      { code: 'def announce(function):', explanation: 'دکوراتور تابع اصلی را می‌گیرد.' },
      { code: '    @wraps(function)', explanation: 'نام و docstring تابع اصلی به wrapper منتقل می‌شود.' },
      { code: '    def wrapper(*args, **kwargs):', explanation: 'wrapper هر نوع فراخوانی موقعیتی و کلیدی را می‌پذیرد.' },
      { code: '        print(f"در حال اجرای {function.__name__}")', explanation: 'رفتار افزوده پیش از اجرا انجام می‌شود.' },
      { code: '        return function(*args, **kwargs)', explanation: 'تابع اصلی با همان ورودی‌ها اجرا و نتیجه‌اش برگردانده می‌شود.' },
      { code: '    return wrapper', explanation: 'دکوراتور تابع جایگزین را برمی‌گرداند.' },
      { code: '@announce', explanation: 'تعریف area با فراخوانی announce(area) جایگزین می‌شود.' },
      { code: 'def area(width, height):', explanation: 'تابع اصلی قرارداد دو آرگومان را دارد.' },
      { code: '    return width * height', explanation: 'محاسبهٔ دامنه بدون تغییر باقی می‌ماند.' },
    ],
  },
  commonMistakes: [
    { mistake: 'برنگرداندن نتیجهٔ تابع اصلی از wrapper.', fix: 'نتیجه را در متغیر بگیر و return کن؛ در غیر این صورت خروجی None می‌شود.' },
    { mistake: 'فراموش‌کردن *args و **kwargs.', fix: 'wrapper عمومی باید قرارداد فراخوانی تابع اصلی را عبور دهد.' },
    { mistake: 'نادیده‌گرفتن استثنا یا تبدیل ناخواستهٔ آن.', fix: 'استثنا را عبور بده یا آگاهانه و مستند مدیریت کن.' },
    { mistake: 'فراموش‌کردن wraps و خراب‌شدن ابزارهای introspection.', fix: 'از functools.wraps استفاده کن و __wrapped__ را حفظ کن.' },
    { mistake: 'اعمال چندبارهٔ دکوراتور و ایجاد اثر جانبی تکراری.', fix: 'retry و repeat را فقط برای عملیات امن یا idempotent به کار ببر.' },
    { mistake: 'استفاده از دکوراتور برای منطق پیچیده.', fix: 'اگر منطق به وضعیت، تنظیمات یا هماهنگی وابسته است، کلاس یا composition را بررسی کن.' },
    { mistake: 'مخفی‌کردن وابستگی‌ها و دشوارکردن تست.', fix: 'دکوراتور را نازک نگه دار و مرز وابستگی را صریح کن.' },
  ],
  recap: [
    'تابع در پایتون یک شیء است و می‌تواند ورودی یا خروجی تابع دیگری باشد.',
    'closure متغیرهای محیط واژگانی موردنیاز تابع داخلی را حفظ می‌کند.',
    'دکوراتور تابع را می‌گیرد و wrapper جایگزین می‌سازد.',
    'wrapper عمومی از *args و **kwargs استفاده می‌کند.',
    'functools.wraps نام، docstring و metadata را حفظ می‌کند.',
    'دکوراتور پارامتردار معمولاً سه لایه دارد: پیکربندی، decorate و wrapper.',
    'دکوراتور باید قرارداد را شفاف نگه دارد و استثنا و اثر جانبی را پنهان نکند.',
  ],
  nextSteps: [
    'count_calls را با تابع‌های مختلف و خروجی None آزمایش کن.',
    'یک retry امن با exceptions مشخص و تعداد تلاش مثبت بساز.',
    'ترتیب log_call و require_role را با تست تغییر بده و نتیجه را توضیح بده.',
  ],
  references: [
    { title: 'Python Glossary — Decorator', url: 'https://docs.python.org/3/glossary.html#term-decorator', note: 'تعریف رسمی دکوراتور.' },
    { title: 'Function definitions', url: 'https://docs.python.org/3/reference/compound_stmts.html#function-definitions', note: 'نحو @decorator و ترتیب اعمال.' },
    { title: 'functools.wraps', url: 'https://docs.python.org/3/library/functools.html#functools.wraps', note: 'حفظ metadata تابع اصلی.' },
    { title: 'time.perf_counter', url: 'https://docs.python.org/3/library/time.html#time.perf_counter', note: 'ساعت با دقت بالا برای اندازه‌گیری.' },
  ],
};
