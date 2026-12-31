import type { Lesson } from '../../types';

/**
 * The first authored lesson of Level 2. It is written directly in Persian so
 * the next level starts from the product's default language rather than
 * depending on a translation overlay.
 */
export const objectsStateAndBehaviorLesson: Lesson = {
  id: 'objects-state-and-behavior',
  bookId: 'object-oriented-python',
  chapterId: 'objects-and-classes',
  number: 1,
  title: 'شیء: وضعیت و رفتار',
  summary:
    'کلاس را نقشه و شیء را نمونه‌ای مستقل با وضعیت خودش بشناس؛ یاد بگیر چرا متد به self نیاز دارد و چگونه با سازنده یک ناوردا را حفظ کنی.',
  level: 'intermediate',
  durationMinutes: 40,
  objectives: [
    'تفاوت کلاس و شیء را با یک مثال روزمره توضیح بده.',
    'نقش self و __init__ را در تعریف و فراخوانی متد تشخیص بده.',
    'وضعیت نمونه‌ها را مستقل نگه دار و رفتار را با متد بیان کن.',
    'یک ناوردای ساده را در سازنده اعتبارسنجی کن و با تست ثابت کن.',
  ],
  prerequisites: ['first-functions'],
  skills: ['کلاس‌ها', 'شیءها', 'وضعیت نمونه', 'رفتار', 'سازنده'],
  stages: {
    understand: [
      {
        kind: 'p',
        text:
          'کلاس یک نقشه است و شیء یک نمونهٔ ساخته‌شده از آن نقشه. نقشه می‌گوید هر نمونه چه داده‌ای نگه می‌دارد و چه کارهایی می‌تواند انجام دهد؛ اما هر نمونه دادهٔ خودش را دارد. دو شیء از یک کلاس می‌توانند وضعیت کاملاً متفاوتی داشته باشند.',
      },
      {
        kind: 'p',
        text:
          'داده‌های یک شیء را ویژگی یا وضعیت می‌نامیم و کارهایی را که روی آن داده انجام می‌شود متد می‌نامیم. متدها همان تابع‌های آشنا هستند، با یک تفاوت مهم: اولین پارامترشان معمولاً self است و به نمونه‌ای اشاره می‌کند که متد روی آن فراخوانی شده است.',
      },
      {
        kind: 'code',
        caption: 'یک کلاس کوچک و دو نمونهٔ مستقل',
        code: `class Counter:
    def __init__(self, start=0):
        self.value = start

    def increment(self):
        self.value += 1
        return self.value

first = Counter()
second = Counter(10)
print(first.increment())
print(second.increment())`,
      },
      { kind: 'output', text: '1\n11' },
      { kind: 'h', text: 'سه واژه که همه‌چیز را روشن می‌کند' },
      {
        kind: 'list',
        items: [
          'کلاس: تعریف مشترک ویژگی‌ها و رفتارها؛ مثل نقشهٔ ساخت یک نوع شیء.',
          'نمونه: یک شیء مشخص که از کلاس ساخته شده و حافظهٔ خودش را دارد.',
          'متد: تابعی که به نمونه گره خورده و می‌تواند وضعیت آن را بخواند یا تغییر دهد.',
        ],
      },
      {
        kind: 'callout',
        tone: 'info',
        title: 'self یک قرارداد است، نه یک کلمهٔ کلیدی',
        text:
          'وقتی می‌نویسی first.increment()، پایتون خود first را به‌عنوان اولین آرگومان به متد می‌فرستد. به همین دلیل تعریف متد باید یک پارامتر اول برای دریافت نمونه داشته باشد. نام رایج این پارامتر self است، اما پایتون نام آن را اجباری نمی‌کند. self به شیء فعلی اشاره می‌کند، نه به کلاس و نه به آخرین شیء ساخته‌شده.',
      },
    ],
    analyze: [
      {
        kind: 'p',
        text:
          'پیش از اجرا، وضعیت هر نمونه را جداگانه دنبال کن. ویژگی value در first و second دو محل مستقل در حافظه است. تغییر یکی نباید دیگری را تغییر دهد.',
      },
      {
        kind: 'code',
        code: `class Counter:
    def __init__(self, start=0):
        self.value = start

    def increment(self):
        self.value += 1
        return self.value

left = Counter(3)
right = Counter(10)
left.increment()
print(left.value, right.value)`,
      },
      { kind: 'output', text: '4 10' },
      {
        kind: 'table',
        headers: ['خط', 'چه اتفاقی می‌افتد', 'وضعیت نمونه‌ها'],
        rows: [
          ['left = Counter(3)', 'سازنده برای left اجرا می‌شود', 'left.value = 3'],
          ['right = Counter(10)', 'سازندهٔ جداگانه برای right اجرا می‌شود', 'left.value = 3، right.value = 10'],
          ['left.increment()', 'self به left اشاره می‌کند', 'left.value = 4، right.value = 10'],
          ['print(...)', 'هر دو ویژگی خوانده می‌شوند', 'خروجی: 4 10'],
        ],
      },
      {
        kind: 'callout',
        tone: 'warning',
        title: 'فراموش کردن self یک خطای رایج است',
        text:
          'اگر داخل متد بنویسی value += 1، پایتون دنبال یک متغیر محلی می‌گردد و ممکن است UnboundLocalError بدهد. اگر بنویسی Counter.increment() بدون نمونه، اولین آرگومان جا می‌افتد. در هر دو حالت، پیام خطا دربارهٔ تعریف یا فراخوانی است، نه دربارهٔ ریاضیات.',
      },
      {
        kind: 'p',
        text:
          'همچنین دقت کن که ویژگی‌ها باید روی self ساخته شوند. اگر یک فهرست را روی خود کلاس تعریف کنی، همهٔ نمونه‌ها همان فهرست مشترک را می‌بینند. وضعیت مشترک گاهی عمدی است، اما برای وضعیت هر نمونه تقریباً همیشه اشتباه است.',
      },
    ],
    build: [
      {
        kind: 'p',
        text:
          'حالا یک پشتهٔ آجر بساز. این تمرین سه چیز را کنار هم می‌آورد: سازنده، وضعیت نمونه و یک ناوردای قابل بررسی. پشته نباید رنگ خالی بپذیرد و باید تعداد آجرها را دقیق گزارش کند.',
      },
      {
        kind: 'steps',
        items: [
          {
            title: 'وضعیت را در سازنده بساز',
            text: 'در __init__ یک فهرست خالی مخصوص همین نمونه بساز: self.bricks = [].',
          },
          {
            title: 'رفتار را در متد بگذار',
            text: 'متد add رنگ را اعتبارسنجی کند، به فهرست اضافه کند و تعداد جدید را برگرداند.',
          },
          {
            title: 'خواندن را ساده نگه دار',
            text: 'متد summary فقط وضعیت را بخواند و یک رشتهٔ خوانا برگرداند؛ وضعیت را تغییر ندهد.',
          },
        ],
      },
      {
        kind: 'code',
        caption: 'مثال قابل ویرایش: پشتهٔ آجر با ناوردا',
        code: `class BrickStack:
    def __init__(self):
        self.bricks = []

    def add(self, color):
        if not color:
            raise ValueError("color is required")
        self.bricks.append(color)
        return len(self.bricks)

    def summary(self):
        return f"{len(self.bricks)} bricks: {', '.join(self.bricks)}"

stack = BrickStack()
stack.add("red")
stack.add("blue")
print(stack.summary())`,
      },
      { kind: 'output', text: '2 bricks: red, blue' },
      {
        kind: 'callout',
        tone: 'tip',
        title: 'ناوردا را نزدیک محل تغییر نگه دار',
        text:
          'قاعدهٔ «رنگ خالی مجاز نیست» در add زندگی می‌کند، چون همان‌جا است که داده وارد می‌شود. اگر این قاعده را فقط در ذهن یا مستندات نگه داری، اولین فراخوانی از یک مسیر دیگر می‌تواند آن را بشکند.',
      },
    ],
    verify: [
      {
        kind: 'p',
        text:
          'در مرحلهٔ اثبات، از خواندن به اجرا برو. هر تمرین یک جنبهٔ متفاوت از مدل شیء را می‌سنجد: نقش self، استقلال نمونه‌ها، نام سازنده، پیاده‌سازی یک پشته و تعمیر متدی که وضعیت را تغییر نمی‌دهد.',
      },
      {
        kind: 'callout',
        tone: 'info',
        title: 'تسلط با پاس شدن همهٔ تمرین‌ها سنجیده می‌شود',
        text:
          'دیدن پاسخ یا تکمیل مراحل خواندن، تسلط نمی‌سازد. تمرین‌های کدنویسی و اشکال‌زدایی با اجرای واقعی تست‌ها بررسی می‌شوند؛ اگر یک تست رد شود، بازخورد همان تست را بخوان و دوباره تلاش کن.',
      },
    ],
  },
  perspectives: {
    beginner:
      'کلاس را مثل قالب کیک و شیء را مثل کیک بدان. هر کیک مواد و تزئین خودش را دارد، حتی اگر از یک قالب ساخته شده باشد. self یعنی «همین کیک»، نه کیک دیگر.',
    intermediate:
      'وضعیت را از رفتار جدا نگه دار: ویژگی‌ها داده را نگه می‌دارند و متدها قاعده‌ها را اجرا می‌کنند. سازنده بهترین جای اعتبارسنجی ورودی‌های اولیه است، اما هر متدی که وضعیت را تغییر می‌دهد باید ناورداهای خودش را حفظ کند.',
    advanced:
      'این درس عمداً از ارث‌بری شروع نمی‌کند. پیش از طراحی سلسله‌مراتب، ترکیب و مرزهای مسئولیت را تمرین کن. وقتی کلاس‌ها کوچک و ناورداها صریح باشند، تست‌ها ساده‌تر و تغییرها ایمن‌تر می‌شوند.',
  },
  examples: [
    {
      id: 'two-counter-instances',
      title: 'دو نمونه، دو وضعیت',
      description: 'هر نمونه مقدار خودش را دارد؛ `self` باعث می‌شود تغییر یکی روی دیگری اثر نگذارد.',
      code: `class Counter:
    def __init__(self, start=0):
        self.value = start

    def increment(self):
        self.value += 1
        return self.value

first = Counter()
second = Counter(10)
print(first.increment())
print(second.increment())`,
      expectedOutput: '1\n11',
      editable: true,
    },
  ],
  exercises: [
    {
      id: 'o2-mc-self',
      type: 'multiple-choice',
      title: 'نقش self را تشخیص بده',
      prompt: 'در تعریف متد `increment`، پارامتر `self` به چه چیزی اشاره می‌کند؟',
      options: [
        'به کلاس Counter، مستقل از هر نمونه',
        'به نمونه‌ای که متد روی آن فراخوانی شده است',
        'به آخرین متغیر سراسری برنامه',
        'به مقدار بازگشتی متد',
      ],
      correctIndex: 1,
      optionExplanations: [
        'نادرست: کلاس نقشه است؛ self به نمونهٔ مشخصی اشاره می‌کند که متد روی آن اجرا می‌شود.',
        'درست: وقتی first.increment() صدا زده می‌شود، پایتون first را به‌عنوان self به متد می‌فرستد.',
        'نادرست: متغیرهای سراسری نام خودشان را دارند و به‌طور خودکار به self وصل نمی‌شوند.',
        'نادرست: مقدار بازگشتی نتیجهٔ متد است، نه شیئی که متد روی آن کار می‌کند.',
      ],
      hints: ['به فراخوانی first.increment() فکر کن.', 'پایتون نمونه را به‌عنوان اولین آرگومان می‌فرستد.'],
      solution: 'به نمونه‌ای که متد روی آن فراخوانی شده است.',
      explanation:
        'self یک قرارداد نام‌گذاری برای اولین پارامتر متد نمونه است. پایتون هنگام فراخوانی first.increment()، شیء first را در self قرار می‌دهد تا متد به ویژگی‌های همان نمونه دسترسی داشته باشد.',
    },
    {
      id: 'o2-predict-instances',
      type: 'predict-output',
      title: 'وضعیت نمونه‌ها را جدا نگه دار',
      prompt: 'پیش از اجرا خروجی برنامه را پیش‌بینی کن. هر نمونه مقدار خودش را دارد.',
      code: `class Counter:
    def __init__(self, start=0):
        self.value = start

    def increment(self):
        self.value += 1
        return self.value

left = Counter(3)
right = Counter(10)
left.increment()
print(left.value, right.value)`,
      expectedOutput: '4 10',
      hints: ['left از 3 شروع می‌کند و یک بار زیاد می‌شود.', 'right اصلاً increment نشده است.'],
      solution: '4 10',
      explanation:
        'left.value از 3 به 4 می‌رسد، اما right.value هنوز 10 است. ویژگی‌های نمونه در حافظهٔ جداگانه نگه داشته می‌شوند؛ تغییر یکی روی دیگری اثر ندارد.',
    },
    {
      id: 'o2-short-init',
      type: 'short-answer',
      title: 'سازنده را نام ببر',
      prompt: 'نام متد ویژه‌ای که هنگام ساخت نمونه اجرا می‌شود چیست؟ فقط نام متد را بنویس.',
      acceptedAnswers: ['__init__', 'init', '__init__()'],
      hints: ['نام آن با دو زیرخط در هر طرف شروع می‌شود.', 'در مثال‌ها مقدار اولیه را تنظیم می‌کرد.'],
      solution: '__init__',
      explanation:
        'متد __init__ سازندهٔ نمونه است. پایتون پس از ساختن شیء، آن را با آرگومان‌های فراخوانی سازنده صدا می‌زند تا وضعیت اولیه را تنظیم کند.',
    },
    {
      id: 'o2-code-brick-stack',
      type: 'code',
      title: 'یک پشتهٔ آجر بساز',
      prompt:
        'کلاس `BrickStack` را کامل کن. متد `add` باید رنگ خالی را رد کند، رنگ را به فهرست نمونه اضافه کند و تعداد جدید را برگرداند. متد `summary` باید خروجی مثل `2 bricks: red, blue` بسازد.',
      starterCode: `class BrickStack:
    def __init__(self):
        self.bricks = []

    def add(self, color):
        pass

    def summary(self):
        return ""`,
      tests: `stack = BrickStack()
assert stack.add("red") == 1
assert stack.add("blue") == 2
try:
    stack.add("")
except ValueError:
    pass
else:
    raise AssertionError("empty color must be rejected")
assert stack.bricks == ["red", "blue"]
assert stack.summary() == "2 bricks: red, blue"`,
      hints: [
        'در add از append استفاده کن و len(self.bricks) را برگردان.',
        'برای رشتهٔ summary از f-string و join استفاده کن.',
        'رنگ خالی باید ValueError بدهد؛ این بخش در تست‌های پنهان بررسی می‌شود.',
      ],
      solution: `class BrickStack:
    def __init__(self):
        self.bricks = []

    def add(self, color):
        if not color:
            raise ValueError("color is required")
        self.bricks.append(color)
        return len(self.bricks)

    def summary(self):
        return f"{len(self.bricks)} bricks: {', '.join(self.bricks)}"`,
      explanation:
        'این کلاس وضعیت را در self.bricks نگه می‌دارد و رفتار را در add و summary قرار می‌دهد. add ناوردای «رنگ خالی مجاز نیست» را در نقطهٔ ورود داده اجرا می‌کند و تعداد جدید را برمی‌گرداند.',
      independent: true,
    },
    {
      id: 'o2-debug-counter',
      type: 'debug',
      title: 'متدی را تعمیر کن که وضعیت را عوض نمی‌کند',
      prompt:
        'این کلاس هنگام افزایش مقدار خطا می‌دهد. کد را طوری تعمیر کن که هر فراخوانی مقدار نمونه را یک واحد زیاد کند و مقدار جدید را برگرداند.',
      starterCode: `class Counter:
    def __init__(self, start=0):
        self.value = start

    def increment(self):
        value += 1
        return self.value`,
      tests: `counter = Counter(2)
assert counter.increment() == 3
assert counter.increment() == 4
assert counter.value == 4`,
      hints: ['value بدون self یک متغیر محلی است.', 'برای تغییر وضعیت نمونه از self.value استفاده کن.'],
      solution: `class Counter:
    def __init__(self, start=0):
        self.value = start

    def increment(self):
        self.value += 1
        return self.value`,
      explanation:
        'نوشتن value += 1 باعث می‌شود پایتون value را محلی بداند و پیش از مقداردهی بخواند؛ نتیجه UnboundLocalError است. self.value += 1 ویژگی نمونه را می‌خواند، تغییر می‌دهد و سپس برمی‌گرداند.',
    },
  ],
  contentLocale: 'fa',
  analogy:
    'کلاس مثل قالب آجر است و هر شیء مثل آجر ساخته‌شده از آن قالب. آجرها شکل مشترک دارند، اما هر کدام جای خودش را روی دیوار دارد و می‌تواند رنگ یا وضعیت متفاوتی بگیرد. self یعنی «همین آجر»، نه آجر کناری.',
  keyTerms: [
    { term: 'کلاس', definition: 'تعریف مشترک ویژگی‌ها و رفتارهای یک نوع شیء؛ نقشهٔ ساخت نمونه‌ها.' },
    { term: 'نمونه', definition: 'شیء مشخصی که از یک کلاس ساخته شده و وضعیت مستقل خودش را دارد.' },
    { term: 'ویژگی', definition: 'داده‌ای که روی یک نمونه نگه داشته می‌شود، مثل self.value.' },
    { term: 'متد', definition: 'تابعی که به نمونه گره خورده و می‌تواند وضعیت آن را بخواند یا تغییر دهد.' },
    { term: 'سازنده', definition: 'متد __init__ که هنگام ساخت نمونه برای تنظیم وضعیت اولیه اجرا می‌شود.' },
    { term: 'ناوردا', definition: 'قاعده‌ای که باید در تمام عمر شیء درست بماند، مثل «رنگ خالی مجاز نیست».' },
  ],
  walkthrough: {
    description: 'این برنامه یک نمونه می‌سازد، وضعیتش را تغییر می‌دهد و سپس آن را می‌خواند.',
    lines: [
      {
        code: 'class Counter:',
        explanation: 'یک کلاس به نام Counter تعریف می‌شود؛ این خط هنوز هیچ نمونه‌ای نمی‌سازد.',
      },
      {
        code: '    def __init__(self, start=0):',
        explanation: 'سازنده تعریف می‌شود. start مقدار اولیه است و مقدار پیش‌فرض آن صفر است.',
      },
      {
        code: '        self.value = start',
        explanation: 'ویژگی value روی نمونهٔ فعلی ساخته می‌شود و مقدار start را می‌گیرد.',
      },
      {
        code: '    def increment(self):',
        explanation: 'متد increment تعریف می‌شود. self به نمونه‌ای اشاره می‌کند که متد روی آن صدا زده می‌شود.',
      },
      {
        code: '        self.value += 1',
        explanation: 'ویژگی نمونه خوانده، یک واحد زیاد و دوباره روی همان نمونه ذخیره می‌شود.',
      },
      {
        code: '        return self.value',
        explanation: 'مقدار جدید به فراخوانی‌کننده برگردانده می‌شود؛ این متد هم وضعیت را تغییر می‌دهد و هم نتیجه می‌دهد.',
      },
    ],
  },
  commonMistakes: [
    {
      mistake: 'تعریف متد بدون پارامتر نمونه و سپس فراخوانی آن روی یک نمونه.',
      fix: 'اولین پارامتر متد را برای دریافت نمونه بنویس (قرارداد رایج: self) و داخل متد از self.value استفاده کن.',
    },
    {
      mistake: 'تعریف یک فهرست یا دیکشنری روی خود کلاس به‌جای نمونه.',
      fix: 'وضعیت مخصوص هر نمونه را در __init__ با self بساز تا نمونه‌ها داده را شریک نشوند.',
    },
    {
      mistake: 'اعتبارسنجی ورودی را فقط در مستندات نوشتن.',
      fix: 'قاعده را در متدی که داده را می‌پذیرد اجرا کن و برای آن تست بنویس.',
    },
    {
      mistake: 'انتظار اینکه تغییر یک نمونه، نمونهٔ دیگر را هم تغییر دهد.',
      fix: 'وضعیت نمونه‌ها را جدا دنبال کن؛ هر شیء ویژگی‌های خودش را دارد.',
    },
  ],
  recap: [
    'کلاس نقشه است و شیء نمونهٔ مشخص با وضعیت مستقل.',
    'self به نمونه‌ای اشاره می‌کند که متد روی آن اجرا می‌شود.',
    '__init__ وضعیت اولیه را تنظیم می‌کند و جای خوبی برای اعتبارسنجی است.',
    'متدها رفتار را بیان می‌کنند و می‌توانند وضعیت نمونه را تغییر دهند.',
    'ناورداها باید نزدیک محل تغییر داده اجرا شوند و تست داشته باشند.',
  ],
  nextSteps: [
    'یک کلاس BankAccount بساز که موجودی منفی را رد کند و برای آن تست بنویس.',
    'همان مدل را یک بار با دیکشنری و یک بار با کلاس پیاده‌سازی کن و تفاوت خوانایی را مقایسه کن.',
    'در درس بعدی، ترکیب را تمرین کن: شیئی که چند شیء دیگر را به‌عنوان بخشی از خود نگه می‌دارد.',
  ],
  references: [
    {
      title: 'The Python Tutorial: Classes',
      url: 'https://docs.python.org/3/tutorial/classes.html',
      note: 'تعریف کلاس، نمونه، ویژگی و متد.',
    },
    {
      title: 'Python Reference: The Standard Type Hierarchy',
      url: 'https://docs.python.org/3/reference/datamodel.html',
      note: 'مدل داده و شیءهای پایتون.',
    },
    {
      title: 'Python Built-in Functions: object',
      url: 'https://docs.python.org/3/library/functions.html#object',
      note: 'ریشهٔ همهٔ شیءهای پایتون.',
    },
  ],
};
