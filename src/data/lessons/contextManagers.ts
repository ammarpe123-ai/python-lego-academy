import type { Lesson } from '../../types';

const FINALLY_ANSWER =
  'cleanup در finally قرار می‌گیرد چون در مسیر عادی و مسیر exception اجرا می‌شود و چرخهٔ عمر منبع را قابل اتکا می‌کند.';

const SUPPRESS_ANSWER =
  'اگر __exit__ مقدار True برگرداند، exception جاری سرکوب می‌شود؛ این کار فقط وقتی مجاز است که واقعاً خطا مدیریت شده و ادامهٔ برنامه امن باشد.';

const EXITSTACK_ANSWER =
  'وقتی تعداد context managerها پویا است یا در طول اجرا به‌تدریج ثبت می‌شوند، ExitStack بهتر از چند with ثابت است؛ خروج همهٔ منابع ثبت‌شده را تضمین می‌کند.';

const FILES_SOLUTION = `from contextlib import ExitStack


def combine_files(paths, output_path):
    with ExitStack() as stack:
        sources = [
            stack.enter_context(open(path, encoding="utf-8"))
            for path in paths
        ]
        target = stack.enter_context(open(output_path, "w", encoding="utf-8"))
        for source in sources:
            target.write(source.read())`;

export const contextManagersLesson: Lesson = {
  id: 'context-managers',
  bookId: 'advanced-python',
  chapterId: 'decorators-and-context-managers',
  number: 3,
  title: 'مدیریت منابع و Context Managerها: منابع را مسئولانه باز و آزاد کن',
  summary:
    'چرخهٔ عمر منابع را با with مدیریت کن، context manager کلاسی و generator-based بساز، استثنا و suppression را درست بفهم و چند منبع را با ExitStack آزاد کن.',
  level: 'advanced',
  durationMinutes: 135,
  objectives: [
    'چرخهٔ عمر منابع را توضیح بدهی.',
    'تفاوت cleanup دستی و مدیریت زمینه‌ای را بیان کنی.',
    'از with برای فایل و منابع دیگر استفاده کنی.',
    'context manager مبتنی بر کلاس با __enter__ و __exit__ بسازی.',
    'با contextlib.contextmanager پیاده‌سازی generator-based بنویسی.',
    'رفتار استثنا و suppression را درست مدیریت کنی.',
    'چند context را ترکیب کنی و منابع را با ترتیب صحیح آزاد سازی کنی.',
  ],
  prerequisites: ['decorators'],
  skills: ['مدیریت منابع', 'context manager', 'contextlib', 'ExitStack', 'استثنا'],
  stages: {
    understand: [
      { kind: 'h', text: 'مسئله: منبع فقط بازکردن نیست' },
      {
        kind: 'p',
        text:
          'فایل، قفل، اتصال شبکه و تراکنش منابعی هستند که باید آزاد یا نهایی شوند. این کد شکننده است:',
      },
      {
        kind: 'code',
        code: `file = open("notes.txt", encoding="utf-8")
data = file.read()
file.close()`,
      },
      {
        kind: 'p',
        text:
          'اگر read خطا بدهد، خط close ممکن است اجرا نشود. الگوی try/finally بهتر است:',
      },
      {
        kind: 'code',
        code: `file = open("notes.txt", encoding="utf-8")
try:
    data = file.read()
finally:
    file.close()`,
      },
      {
        kind: 'p',
        text:
          'اما برای فایل‌ها، with خواناتر و امن‌تر است. پس از خروج از بلوک، فایل بسته می‌شود؛ حتی اگر در بلوک exception رخ دهد.',
      },
      {
        kind: 'code',
        code: `with open("notes.txt", encoding="utf-8") as file:
    data = file.read()`,
      },
      { kind: 'h', text: 'قرارداد context manager' },
      {
        kind: 'p',
        text:
          'عبارت with از پروتکل مدیریت زمینه استفاده می‌کند. __enter__ هنگام ورود اجرا می‌شود و مقدار آن به متغیر بعد از as می‌رسد. __exit__(exc_type, exc_value, traceback) هنگام خروج اجرا می‌شود. اگر __exit__ مقدار truthy برگرداند، exception مدیریت یا سرکوب می‌شود؛ در غیر این صورت exception ادامه می‌یابد.',
      },
      { kind: 'h', text: 'ساخت با کلاس' },
      {
        kind: 'code',
        code: `class ManagedMessage:
    def __init__(self, message):
        self.message = message

    def __enter__(self):
        print("ورود به زمینه")
        return self.message

    def __exit__(self, exc_type, exc_value, traceback):
        print("خروج از زمینه")
        return False

with ManagedMessage("سلام") as message:
    print(message)`,
      },
      { kind: 'output', text: 'ورود به زمینه\nسلام\nخروج از زمینه' },
      {
        kind: 'p',
        text:
          'برگرداندن False یعنی exception احتمالی را سرکوب نکن. اگر در __enter__ شکست رخ دهد، __exit__ همان context manager فراخوانی نمی‌شود؛ بنابراین اگر enter چند منبع را مرحله‌به‌مرحله می‌گیرد، خودش باید شکست میانهٔ راه را پاک‌سازی کند.',
      },
      { kind: 'h', text: 'مدیریت استثنا در __exit__' },
      {
        kind: 'code',
        code: `class SafeContext:
    def __enter__(self):
        return self

    def __exit__(self, exc_type, exc_value, traceback):
        if exc_type is not None:
            print(f"خطا رخ داد: {exc_type.__name__}")
        return False`,
      },
      {
        kind: 'p',
        text:
          'این کلاس خطا را مشاهده می‌کند ولی پنهان نمی‌کند. برای سرکوب exception فقط وقتی مقدار truthy برگردان که واقعاً آن خطا را مدیریت کرده‌ای و ادامهٔ برنامه امن است.',
      },
      { kind: 'h', text: 'ساخت ساده‌تر با contextlib' },
      {
        kind: 'code',
        code: `from contextlib import contextmanager

@contextmanager
def managed_message(message):
    print("آغاز")
    try:
        yield message
    finally:
        print("پاک‌سازی")

with managed_message("درود") as value:
    print(value)`,
      },
      { kind: 'output', text: 'آغاز\nدرود\nپاک‌سازی' },
      {
        kind: 'p',
        text:
          'کد پیش از yield مرحلهٔ ورود، مقدار yieldشده مقدار as و کد finally مرحلهٔ خروج است. بدنهٔ with اگر exception بدهد، آن exception در نقطهٔ yield دوباره به generator تزریق می‌شود؛ بنابراین try/finally برای cleanup حیاتی است.',
      },
      { kind: 'h', text: 'چند منبع و ترتیب خروج' },
      {
        kind: 'p',
        text:
          'منابع به ترتیب ورود باز و به ترتیب معکوس بسته می‌شوند. این شبیه stack است و برای وابستگی منابع مهم است.',
      },
      {
        kind: 'code',
        code: `with open("input.txt", encoding="utf-8") as source, \\
     open("output.txt", "w", encoding="utf-8") as target:
    target.write(source.read())`,
      },
      { kind: 'h', text: 'ExitStack برای تعداد پویای منابع' },
      {
        kind: 'p',
        text:
          'وقتی تعداد منابع از قبل معلوم نیست، ExitStack خروج همهٔ منابع ثبت‌شده را در خروج از بلوک تضمین می‌کند. در برنامهٔ واقعی باید خطاهای فایل ناموجود و سیاست ادامه/توقف را نیز طراحی کنی.',
      },
      {
        kind: 'code',
        code: `from contextlib import ExitStack

paths = ["a.txt", "b.txt", "c.txt"]
with ExitStack() as stack:
    files = [
        stack.enter_context(open(path, encoding="utf-8"))
        for path in paths
    ]
    contents = [file.read() for file in files]`,
      },
      { kind: 'h', text: 'قفل و تراکنش' },
      {
        kind: 'p',
        text:
          'Context manager برای هر منبعی که چرخهٔ شروع/پایان دارد مناسب است. در with lock قفل در خروج آزاد می‌شود. در تراکنش پایگاه داده نیز معمولاً ورود آغاز تراکنش و خروج commit یا rollback را مدیریت می‌کند؛ جزئیات دقیق وابسته به کتابخانه است.',
      },
      {
        kind: 'code',
        code: `from threading import Lock

lock = Lock()
with lock:
    # بخش بحرانی
    update_shared_state()`,
      },
      { kind: 'h', text: 'خطاهای رایج' },
      {
        kind: 'list',
        items: [
          'فراموش‌کردن finally در generator-based context manager.',
          'برگرداندن True از __exit__ و پنهان‌کردن ناخواستهٔ خطا.',
          'تصور اینکه __exit__ پس از شکست __enter__ اجرا می‌شود.',
          'بستن دستی منبعی که context manager مالکیت آن را برعهده دارد.',
          'اشتراک‌گذاری context manager stateful میان threadها بدون بررسی ایمنی.',
          'نگه‌داشتن منبع بیش از محدودهٔ لازم.',
          'استفاده از with برای پنهان‌کردن منطق پیچیده به‌جای شفاف‌کردن lifecycle.',
        ],
      },
    ],
    analyze: [
      { kind: 'h', text: 'تحلیل ترتیب context' },
      { kind: 'p', text: 'این کد چه می‌کند؟' },
      {
        kind: 'code',
        code: `from contextlib import contextmanager

@contextmanager
def scope():
    print("A")
    try:
        yield
    finally:
        print("B")

with scope():
    print("C")`,
      },
      { kind: 'output', text: 'A\nC\nB' },
      {
        kind: 'p',
        text:
          'اگر بدنه exception بدهد، B همچنان اجرا می‌شود و exception در صورت سرکوب‌نشدن ادامه پیدا می‌کند.',
      },
    ],
    build: [
      { kind: 'h', text: 'مرحلهٔ ساخت: temporary_directory' },
      {
        kind: 'p',
        text:
          'یک context manager به نام temporary_directory طراحی کن که پوشهٔ موقت بسازد، مسیر را به بدنهٔ with بدهد، پس از خروج پوشه و محتویاتش را پاک کند، پاک‌سازی را در صورت exception نیز انجام دهد و تست‌ها ثابت کنند پوشه بعد از خروج وجود ندارد. از API استاندارد tempfile و shutil استفاده کن؛ مسیرها را دستی و ناامن نساز.',
      },
      {
        kind: 'code',
        caption: 'طرح کلی',
        code: `from contextlib import contextmanager
from pathlib import Path
import shutil
import tempfile


@contextmanager
def temporary_directory():
    path = Path(tempfile.mkdtemp())
    try:
        yield path
    finally:
        shutil.rmtree(path, ignore_errors=True)`,
      },
      {
        kind: 'callout',
        tone: 'tip',
        title: 'مالکیت و cleanup',
        text:
          'مالکیت منبع باید روشن باشد. اگر context manager منبع را می‌سازد، همان باید آن را آزاد کند. finally تضمین می‌کند پاک‌سازی در مسیر عادی و استثنایی انجام شود.',
      },
    ],
    verify: [
      {
        kind: 'p',
        text:
          'بانک آزمون این درس هشت تمرین دارد. کدها با assertionهای واقعی بررسی می‌شوند. آزمون پایانی و روبریک برای ارزیابی کلاسی یا انسانی جداگانه آمده‌اند.',
      },
      { kind: 'h', text: 'آزمون پایانی' },
      {
        kind: 'table',
        headers: ['پرسش', 'پاسخ'],
        rows: [
          ['هدف context manager چیست؟', 'مدیریت قطعی ورود/خروج و lifecycle منابع.'],
          ['چه چیزی از __enter__ به as می‌رسد؟', 'مقدار بازگشتی __enter__.'],
          ['سه آرگومان __exit__ چه مفهومی دارند؟', 'نوع exception، شیء exception و traceback؛ یا None در خروج عادی.'],
          ['False در خروج چه معنایی دارد؟', 'exception را سرکوب نکن.'],
          ['True در خروج چه خطری دارد؟', 'پنهان‌شدن خطای مدیریت‌نشده.'],
          ['چرا generator-based manager به finally نیاز دارد؟', 'تضمین cleanup در خروج عادی و استثنایی.'],
          ['ترتیب ورود و خروج چند context چیست؟', 'ورود به ترتیب تعریف، خروج معکوس.'],
          ['کاربرد ExitStack چیست؟', 'مدیریت مجموعهٔ پویای context managerها.'],
        ],
      },
      { kind: 'h', text: 'روبریک ۱۰۰ امتیازی' },
      {
        kind: 'table',
        headers: ['بخش', 'امتیاز'],
        rows: [
          ['فهم lifecycle و with', '15'],
          ['پیاده‌سازی کلاس', '15'],
          ['مدیریت صحیح exception', '15'],
          ['پیاده‌سازی contextlib', '15'],
          ['چندمنبعی و ExitStack', '10'],
          ['پروژهٔ کاربردی', '20'],
          ['تست edge case و خوانایی', '10'],
        ],
      },
      { kind: 'h', text: 'آزمون‌های ارزیابی پیشنهادی' },
      {
        kind: 'list',
        items: [
          'خروج عادی و خروج با exception.',
          'اطمینان از اجرای cleanup دقیقاً یک بار.',
          'عدم سرکوب exception به‌صورت پیش‌فرض.',
          'بررسی شکست در مرحلهٔ enter.',
          'ترتیب ورود/خروج چند context.',
          'منابعی که در میانهٔ کار بازکردنشان شکست می‌خورد.',
          'مسیر فایل ناموجود و دسترسی غیرمجاز.',
          'بررسی عدم باقی‌ماندن فایل/پوشهٔ موقت.',
        ],
      },
    ],
  },
  perspectives: {
    beginner:
      'with کار بازکردن و بستن منبع را سازمان می‌دهد. __enter__ مقدار as را می‌دهد و __exit__ هنگام خروج اجرا می‌شود؛ حتی اگر خطا رخ دهد.',
    intermediate:
      'برای context manager سادهٔ generator-based از @contextmanager و try/finally استفاده کن. __exit__ فقط وقتی True برگرداند که خطا را واقعاً مدیریت کرده باشی. چند with به ترتیب معکوس بسته می‌شوند.',
    advanced:
      'lifecycle منبع را صریح طراحی کن: مالکیت، شکست enter، cleanup دقیقاً یک بار، suppression آگاهانه و thread-safety. ExitStack برای مجموعهٔ پویا مناسب است، اما خطاهای میانهٔ راه را پنهان نکن.',
  },
  examples: [
    {
      id: 'context-class-message',
      title: 'context manager کلاسی',
      code: `class ManagedMessage:
    def __init__(self, message):
        self.message = message

    def __enter__(self):
        print("ورود به زمینه")
        return self.message

    def __exit__(self, exc_type, exc_value, traceback):
        print("خروج از زمینه")
        return False

with ManagedMessage("سلام") as message:
    print(message)`,
      expectedOutput: 'ورود به زمینه\nسلام\nخروج از زمینه',
      editable: true,
    },
    {
      id: 'context-generator',
      title: 'contextlib.contextmanager',
      code: `from contextlib import contextmanager

@contextmanager
def managed_message(message):
    print("آغاز")
    try:
        yield message
    finally:
        print("پاک‌سازی")

with managed_message("درود") as value:
    print(value)`,
      expectedOutput: 'آغاز\nدرود\nپاک‌سازی',
      editable: true,
    },
    {
      id: 'context-scope-order',
      title: 'ترتیب ورود و خروج',
      code: `from contextlib import contextmanager

@contextmanager
def scope():
    print("A")
    try:
        yield
    finally:
        print("B")

with scope():
    print("C")`,
      expectedOutput: 'A\nC\nB',
      editable: true,
    },
    {
      id: 'context-safe-exit',
      title: 'مشاهدهٔ خطا بدون سرکوب',
      code: `class SafeContext:
    def __enter__(self):
        return self

    def __exit__(self, exc_type, exc_value, traceback):
        if exc_type is not None:
            print(f"خطا رخ داد: {exc_type.__name__}")
        return False

try:
    with SafeContext():
        raise ValueError("bad")
except ValueError:
    print("خطا ادامه یافت")`,
      expectedOutput: 'خطا رخ داد: ValueError\nخطا ادامه یافت',
      editable: true,
    },
  ],
  exercises: [
    {
      id: 'ctx-mc-enter',
      type: 'multiple-choice',
      title: 'مقدار after as',
      prompt: 'کدام متد مقدار بعد از as را تعیین می‌کند؟',
      options: ['__exit__', '__enter__', '__init__', '__del__'],
      correctIndex: 1,
      optionExplanations: [
        'نادرست: __exit__ هنگام خروج اجرا می‌شود.',
        'درست: مقدار بازگشتی __enter__ به متغیر after as می‌رسد.',
        'نادرست: __init__ شیء را می‌سازد، اما مقدار as را تعیین نمی‌کند.',
        'نادرست: __del__ به پاک‌سازی شیء مربوط است، نه قرارداد with.',
      ],
      hints: ['به لحظهٔ ورود به بلوک فکر کن.', 'این متد می‌تواند منبع را برگرداند.'],
      solution: '__enter__',
      explanation: 'مقدار بازگشتی __enter__ به متغیر بعد از as می‌رسد.',
    },
    {
      id: 'ctx-predict-order',
      type: 'predict-output',
      title: 'ترتیب A، C، B',
      prompt: 'با توجه به مثال scope، ترتیب خروجی چیست؟ هر خط را جدا بنویس.',
      code: `from contextlib import contextmanager

@contextmanager
def scope():
    print("A")
    try:
        yield
    finally:
        print("B")

with scope():
    print("C")`,
      expectedOutput: 'A\nC\nB',
      hints: ['کد پیش از yield اول اجرا می‌شود.', 'finally پس از بدنه اجرا می‌شود.'],
      solution: 'A\nC\nB',
      explanation: 'A پیش از yield چاپ می‌شود، C در بدنهٔ with و B در finally پس از بدنه.',
    },
    {
      id: 'ctx-short-finally',
      type: 'short-answer',
      title: 'چرا finally؟',
      prompt: 'چرا cleanup در finally قرار می‌گیرد؟',
      acceptedAnswers: [FINALLY_ANSWER, 'finally', 'در مسیر exception هم اجرا می‌شود'],
      hints: ['دو مسیر خروج را در نظر بگیر.', 'cleanup نباید به موفقیت بدنه وابسته باشد.'],
      solution: FINALLY_ANSWER,
      explanation:
        'finally در مسیر عادی و مسیر exception اجرا می‌شود و تضمین می‌کند منبع در هر دو حالت آزاد شود.',
    },
    {
      id: 'ctx-code-timer',
      type: 'code',
      title: 'TimerContext را بساز',
      prompt:
        'کلاس TimerContext بنویس که در ورود زمان شروع را ذخیره کند و در خروج مدت را چاپ کند؛ exception را سرکوب نکند. از perf_counter استفاده کن و return False یا None داشته باش.',
      starterCode: `from time import perf_counter


class TimerContext:
    def __init__(self, label="timer"):
        pass

    def __enter__(self):
        pass

    def __exit__(self, exc_type, exc_value, traceback):
        pass`,
      tests: `import io
from contextlib import redirect_stdout

buffer = io.StringIO()
with redirect_stdout(buffer):
    with TimerContext("work") as timer:
        assert isinstance(timer, TimerContext), "__enter__ must return the manager"
        assert timer.start > 0, "start time must be recorded"
assert timer.elapsed >= 0, "elapsed must be measured"
assert "work" in buffer.getvalue(), "label must be reported"
assert timer.__exit__(None, None, None) in (False, None), "exit must not suppress by default"

try:
    with TimerContext():
        raise RuntimeError("boom")
except RuntimeError:
    pass
else:
    raise AssertionError("TimerContext must not swallow exceptions")`,
      hints: ['در __enter__ از perf_counter استفاده کن و self را برگردان.', 'در __exit__ مدت را در self.elapsed ذخیره و چاپ کن.', 'return False یا None یعنی exception ادامه پیدا می‌کند.'],
      solution: `from time import perf_counter


class TimerContext:
    def __init__(self, label="timer"):
        self.label = label

    def __enter__(self):
        self.start = perf_counter()
        return self

    def __exit__(self, exc_type, exc_value, traceback):
        self.elapsed = perf_counter() - self.start
        print(f"{self.label}: {self.elapsed:.6f}s")
        return False`,
      explanation:
        'TimerContext زمان ورود را ثبت می‌کند، در خروج مدت را گزارش می‌دهد و با return False استثنا را سرکوب نمی‌کند.',
      independent: true,
    },
    {
      id: 'ctx-debug-finally',
      type: 'debug',
      title: 'cleanup را در exception تضمین کن',
      prompt: 'چرا این پیاده‌سازی cleanup را تضمین نمی‌کند؟ آن را اصلاح کن.',
      starterCode: `from contextlib import contextmanager


@contextmanager
def broken(events):
    events.append("open")
    yield
    events.append("close")`,
      tests: `events = []
with broken(events):
    assert events == ["open"], "enter must run"
assert events == ["open", "close"], "normal exit must close"

events = []
try:
    with broken(events):
        raise RuntimeError("boom")
except RuntimeError:
    pass
else:
    raise AssertionError("exception must propagate")
assert events == ["open", "close"], "exception exit must still close exactly once"`,
      hints: ['کد پس از yield در مسیر exception اجرا نمی‌شود.', 'yield را در try و cleanup را در finally بگذار.'],
      solution: `from contextlib import contextmanager


@contextmanager
def broken(events):
    events.append("open")
    try:
        yield
    finally:
        events.append("close")`,
      explanation:
        'اگر بدنه exception بدهد، اجرای خط بعد از yield ممکن است انجام نشود. finally تضمین می‌کند close در هر دو مسیر اجرا شود.',
    },
    {
      id: 'ctx-short-suppress',
      type: 'short-answer',
      title: 'اثر True در __exit__',
      prompt: 'اگر __exit__ مقدار True برگرداند، چه اثری دارد؟',
      acceptedAnswers: [SUPPRESS_ANSWER, 'سرکوب', 'suppress', 'exception سرکوب می‌شود'],
      hints: ['به مسیر استثنا فکر کن.', 'این کار باید آگاهانه باشد.'],
      solution: SUPPRESS_ANSWER,
      explanation:
        'True باعث سرکوب exception جاری می‌شود و فقط وقتی مجاز است که خطا واقعاً مدیریت شده و ادامهٔ برنامه امن باشد.',
    },
    {
      id: 'ctx-short-exitstack',
      type: 'short-answer',
      title: 'چه زمانی ExitStack؟',
      prompt: 'چه زمانی ExitStack بهتر از چند with ثابت است؟',
      acceptedAnswers: [EXITSTACK_ANSWER, 'ExitStack', 'تعداد پویا', 'context پویا'],
      hints: ['تعداد منابع را نامعلوم فرض کن.', 'منابع ممکن است در طول اجرا ثبت شوند.'],
      solution: EXITSTACK_ANSWER,
      explanation:
        'ExitStack برای مجموعهٔ پویای context managerهاست و خروج همهٔ منابع ثبت‌شده را تضمین می‌کند.',
    },
    {
      id: 'ctx-code-files',
      type: 'code',
      title: 'ابزار مدیریت چند فایل',
      prompt:
        'یک ابزار مدیریت چند فایل بساز که ورودی‌ها را بخواند، خروجی را بنویسد، در صورت شکست همهٔ منابع را آزاد کند و خطا را گزارش دهد. تابع combine_files(paths, output_path) را با ExitStack پیاده‌سازی کن.',
      starterCode: `from contextlib import ExitStack


def combine_files(paths, output_path):
    pass`,
      tests: `from pathlib import Path
import tempfile

with tempfile.TemporaryDirectory() as directory:
    root = Path(directory)
    first = root / "a.txt"
    second = root / "b.txt"
    output = root / "out.txt"
    first.write_text("A", encoding="utf-8")
    second.write_text("B", encoding="utf-8")
    combine_files([first, second], output)
    assert output.read_text(encoding="utf-8") == "AB", "files must be combined in order"

with tempfile.TemporaryDirectory() as directory:
    root = Path(directory)
    output = root / "out.txt"
    missing = root / "missing.txt"
    try:
        combine_files([missing], output)
    except FileNotFoundError:
        pass
    else:
        raise AssertionError("missing input must raise FileNotFoundError")
    assert not output.exists(), "output must not be left behind after failure"`,
      hints: ['از ExitStack برای ثبت منابع استفاده کن.', 'ابتدا منابع ورودی را باز کن، سپس فایل خروجی را.', 'exception را سرکوب نکن.'],
      solution: FILES_SOLUTION,
      explanation:
        'ExitStack منابع را به ترتیب ثبت و در خروج به ترتیب معکوس آزاد می‌کند. بازکردن خروجی پس از ورودی‌ها مانع باقی‌ماندن فایل خروجی در شکست ورودی می‌شود.',
      independent: true,
    },
  ],
  contentLocale: 'fa',
  analogy:
    'context manager مثل دربان یک اتاق منابع است: هنگام ورود در را باز و کلید را تحویل می‌دهد، هنگام خروج حتی اگر داخل اتاق اتفاق بدی افتاده باشد در را می‌بندد. اگر دربان خطا را ببیند ولی پنهانش کند، شاید امن به نظر برسد اما مشکل واقعی گم می‌شود.',
  keyTerms: [
    { term: 'context manager', definition: 'شیئی با __enter__ و __exit__ که ورود و خروج یک منبع را مدیریت می‌کند.' },
    { term: '__enter__', definition: 'متد ورود به with که مقدار آن به متغیر after as می‌رسد.' },
    { term: '__exit__', definition: 'متد خروج که نوع، شیء و traceback استثنا را می‌گیرد و می‌تواند آن را سرکوب کند.' },
    { term: 'suppression', definition: 'متوقف‌کردن انتشار استثنا با برگرداندن مقدار truthy از __exit__.' },
    { term: 'contextlib.contextmanager', definition: 'دکوراتوری که یک generator را به context manager تبدیل می‌کند.' },
    { term: 'ExitStack', definition: 'ابزاری برای مدیریت مجموعهٔ پویای context managerها و آزادسازی آن‌ها.' },
    { term: 'lifecycle', definition: 'چرخهٔ کامل ساخت، استفاده و آزادسازی یک منبع.' },
  ],
  walkthrough: {
    description:
      'این context manager کلاسی ورود و خروج را چاپ می‌کند و مقدار message را به بدنهٔ with می‌دهد.',
    lines: [
      { code: 'class ManagedMessage:', explanation: 'کلاس قرارداد مدیریت زمینه را پیاده می‌کند.' },
      { code: '    def __init__(self, message):', explanation: 'پیام در سازنده ذخیره می‌شود.' },
      { code: '        self.message = message', explanation: 'وضعیت manager در شیء نگه داشته می‌شود.' },
      { code: '    def __enter__(self):', explanation: 'هنگام ورود به with اجرا می‌شود.' },
      { code: '        print("ورود به زمینه")', explanation: 'رفتار ورود انجام می‌شود.' },
      { code: '        return self.message', explanation: 'این مقدار به متغیر after as می‌رسد.' },
      { code: '    def __exit__(self, exc_type, exc_value, traceback):', explanation: 'هنگام خروج، با اطلاعات استثنا اجرا می‌شود.' },
      { code: '        print("خروج از زمینه")', explanation: 'cleanup یا گزارش خروج انجام می‌شود.' },
      { code: '        return False', explanation: 'استثنا سرکوب نمی‌شود.' },
      { code: 'with ManagedMessage("سلام") as message:', explanation: 'ورود انجام و مقدار enter به message داده می‌شود.' },
      { code: '    print(message)', explanation: 'بدنه از مقدار as استفاده می‌کند.' },
    ],
  },
  commonMistakes: [
    { mistake: 'فراموش‌کردن finally در generator-based context manager.', fix: 'yield را در try و cleanup را در finally بگذار.' },
    { mistake: 'برگرداندن True از __exit__ و پنهان‌کردن ناخواستهٔ خطا.', fix: 'True فقط وقتی که خطا واقعاً مدیریت شده و ادامهٔ برنامه امن است.' },
    { mistake: 'تصور اینکه __exit__ پس از شکست __enter__ اجرا می‌شود.', fix: 'شکست enter را در خود enter یا با ExitStack مدیریت کن.' },
    { mistake: 'بستن دستی منبعی که context manager مالکیت آن را دارد.', fix: 'مالکیت را به context manager بسپار و در بلوک با آن دخالت نکن.' },
    { mistake: 'اشتراک‌گذاری context manager stateful میان threadها.', fix: 'ایمنی thread را بررسی کن یا نمونهٔ مستقل بساز.' },
    { mistake: 'نگه‌داشتن منبع بیش از محدودهٔ لازم.', fix: 'محدودهٔ with را تا حد امکان کوچک نگه دار.' },
    { mistake: 'استفاده از with برای پنهان‌کردن منطق پیچیده.', fix: 'with باید lifecycle را شفاف کند، نه منطق دامنه را پنهان.' },
  ],
  recap: [
    'منبع باید حتی در مسیر استثنا آزاد شود.',
    'with بر __enter__ و __exit__ تکیه می‌کند.',
    'مقدار __enter__ به as می‌رسد.',
    '__exit__ با نوع، شیء و traceback استثنا فراخوانی می‌شود.',
    'False یعنی استثنا سرکوب نشود؛ True فقط با مدیریت واقعی و امن.',
    'contextmanager برای cleanup به try/finally نیاز دارد.',
    'چند context به ترتیب تعریف وارد و معکوس خارج می‌شوند؛ ExitStack برای مجموعهٔ پویاست.',
  ],
  nextSteps: [
    'TimerContext را با exception آزمایش کن و مطمئن شو elapsed ثبت می‌شود.',
    'combine_files را با فایل ناموجود و چند فایل ورودی بررسی کن.',
    'یک context manager برای قفل یا تراکنش طراحی کن و ترتیب آزادسازی را مستند کن.',
  ],
  references: [
    { title: 'Context Manager Types', url: 'https://docs.python.org/3/library/stdtypes.html#context-manager-types', note: 'قرارداد __enter__ و __exit__.' },
    { title: 'The with statement', url: 'https://docs.python.org/3/reference/compound_stmts.html#the-with-statement', note: 'نحو و رفتار with.' },
    { title: 'contextlib — Utilities for with-statement contexts', url: 'https://docs.python.org/3/library/contextlib.html', note: 'contextmanager و ExitStack.' },
    { title: 'tempfile — Generate temporary files and directories', url: 'https://docs.python.org/3/library/tempfile.html', note: 'ساخت امن منابع موقت.' },
  ],
};
