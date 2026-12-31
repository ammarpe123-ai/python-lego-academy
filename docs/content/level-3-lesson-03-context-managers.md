# PYTHON BRICKS — Level 3, Book 4, Lesson 3
## مدیریت منابع و Context Managerها: منابع را مسئولانه باز و آزاد کن

**شناسهٔ پیشنهادی:** `context-managers`
**پیش‌نیاز:** استثناها، کلاس‌ها، متدها، iteratorها و generatorها
**زمان پیشنهادی:** ۱۲۰ تا ۱۵۰ دقیقه

## خروجی‌های یادگیری
دانشجو در پایان می‌تواند:
- چرخهٔ عمر منابع را توضیح دهد.
- تفاوت cleanup دستی و مدیریت زمینه‌ای را بیان کند.
- از `with` برای فایل و منابع دیگر استفاده کند.
- context manager مبتنی بر کلاس با `__enter__` و `__exit__` بسازد.
- با `contextlib.contextmanager` پیاده‌سازی generator-based بنویسد.
- رفتار استثنا و suppression را درست مدیریت کند.
- چند context را ترکیب کند و منابع را با ترتیب صحیح آزاد سازد.

## ۱. مسئله: منبع فقط بازکردن نیست
فایل، قفل، اتصال شبکه و تراکنش منابعی هستند که باید آزاد یا نهایی شوند. این کد شکننده است:
```python
file = open("notes.txt", encoding="utf-8")
data = file.read()
file.close()
```
اگر `read` خطا بدهد، خط `close` ممکن است اجرا نشود.

الگوی `try/finally` بهتر است:
```python
file = open("notes.txt", encoding="utf-8")
try:
    data = file.read()
finally:
    file.close()
```
اما برای فایل‌ها، `with` خواناتر و امن‌تر است:
```python
with open("notes.txt", encoding="utf-8") as file:
    data = file.read()
```
پس از خروج از بلوک، فایل بسته می‌شود؛ حتی اگر در بلوک exception رخ دهد.

## ۲. قرارداد context manager
عبارت `with` از پروتکل مدیریت زمینه استفاده می‌کند. در مدل کلاسیک:
- `__enter__()` هنگام ورود اجرا می‌شود و مقدار آن به متغیر بعد از `as` می‌رسد.
- `__exit__(exc_type, exc_value, traceback)` هنگام خروج اجرا می‌شود.
- اگر `__exit__` مقدار truthy برگرداند، exception مدیریت/سرکوب می‌شود؛ در غیر این صورت exception ادامه می‌یابد.

## ۳. ساخت با کلاس
```python
class ManagedMessage:
    def __init__(self, message):
        self.message = message

    def __enter__(self):
        print("ورود به زمینه")
        return self.message

    def __exit__(self, exc_type, exc_value, traceback):
        print("خروج از زمینه")
        return False

with ManagedMessage("سلام") as message:
    print(message)
```
خروجی:
```text
ورود به زمینه
سلام
خروج از زمینه
```

برگرداندن `False` یعنی exception احتمالی را سرکوب نکن. اگر در `__enter__` شکست رخ دهد، `__exit__` همان context manager فراخوانی نمی‌شود؛ بنابراین اگر enter چند منبع را مرحله‌به‌مرحله می‌گیرد، خودش باید شکست میانهٔ راه را پاک‌سازی کند.

## ۴. مدیریت استثنا در __exit__
```python
class SafeContext:
    def __enter__(self):
        return self

    def __exit__(self, exc_type, exc_value, traceback):
        if exc_type is not None:
            print(f"خطا رخ داد: {exc_type.__name__}")
        return False
```
این کلاس خطا را مشاهده می‌کند ولی پنهان نمی‌کند. برای سرکوب exception فقط وقتی مقدار truthy برگردان که واقعاً آن خطا را مدیریت کرده‌ای و ادامهٔ برنامه امن است.

## ۵. ساخت ساده‌تر با contextlib
```python
from contextlib import contextmanager

@contextmanager
def managed_message(message):
    print("آغاز")
    try:
        yield message
    finally:
        print("پاک‌سازی")

with managed_message("درود") as value:
    print(value)
```
کد پیش از `yield` مرحلهٔ ورود، مقدار yieldشده مقدار `as` و کد `finally` مرحلهٔ خروج است. بدنهٔ with اگر exception بدهد، آن exception در نقطهٔ yield دوباره به generator تزریق می‌شود؛ بنابراین try/finally برای cleanup حیاتی است.

## ۶. چند منبع و ترتیب خروج
```python
with open("input.txt", encoding="utf-8") as source, \
     open("output.txt", "w", encoding="utf-8") as target:
    target.write(source.read())
```
منابع به ترتیب ورود باز و به ترتیب معکوس بسته می‌شوند. این شبیه stack است و برای وابستگی منابع مهم است.

## ۷. ExitStack برای تعداد پویای منابع
وقتی تعداد منابع از قبل معلوم نیست:
```python
from contextlib import ExitStack

paths = ["a.txt", "b.txt", "c.txt"]
with ExitStack() as stack:
    files = [
        stack.enter_context(open(path, encoding="utf-8"))
        for path in paths
    ]
    contents = [file.read() for file in files]
```
ExitStack خروج همهٔ منابع ثبت‌شده را در خروج از بلوک تضمین می‌کند. در برنامهٔ واقعی باید خطاهای فایل ناموجود و سیاست ادامه/توقف را نیز طراحی کنی.

## ۸. قفل و تراکنش
Context manager برای هر منبعی که چرخهٔ شروع/پایان دارد مناسب است:
```python
from threading import Lock

lock = Lock()
with lock:
    # بخش بحرانی
    update_shared_state()
```
در اینجا قفل در خروج آزاد می‌شود. در تراکنش پایگاه داده نیز معمولاً ورود آغاز تراکنش و خروج commit یا rollback را مدیریت می‌کند؛ جزئیات دقیق وابسته به کتابخانه است.

## ۹. خطاهای رایج
- فراموش‌کردن `finally` در generator-based context manager.
- برگرداندن True از `__exit__` و پنهان‌کردن ناخواستهٔ خطا.
- تصور اینکه `__exit__` پس از شکست `__enter__` اجرا می‌شود.
- بستن دستی منبعی که context manager مالکیت آن را برعهده دارد.
- اشتراک‌گذاری context manager stateful میان threadها بدون بررسی ایمنی.
- نگه‌داشتن منبع بیش از محدودهٔ لازم.
- استفاده از `with` برای پنهان‌کردن منطق پیچیده به‌جای شفاف‌کردن lifecycle.

## مرحلهٔ تحلیل
این کد چه می‌کند؟
```python
from contextlib import contextmanager

@contextmanager
def scope():
    print("A")
    try:
        yield
    finally:
        print("B")

with scope():
    print("C")
```
پاسخ: A، سپس C، سپس B.

اگر بدنه exception بدهد، B همچنان اجرا می‌شود و exception در صورت سرکوب‌نشدن ادامه پیدا می‌کند.

## مرحلهٔ ساخت
یک context manager به نام `temporary_directory` طراحی کن:
- پوشهٔ موقت بسازد.
- مسیر را به بدنهٔ with بدهد.
- پس از خروج، پوشه و محتویاتش را پاک کند.
- پاک‌سازی در صورت exception نیز انجام شود.
- تست‌ها ثابت کنند پوشه بعد از خروج وجود ندارد.
از API استاندارد `tempfile` و `shutil` استفاده کن؛ مسیرها را دستی و ناامن نساز.

## تمرین‌ها
### تمرین ۱ — چندگزینه‌ای
کدام متد مقدار بعد از `as` را تعیین می‌کند؟
- الف) `__exit__`
- ب) `__enter__`
- ج) `__init__`
- د) `__del__`
**پاسخ:** ب.

### تمرین ۲ — پیش‌بینی خروجی
با توجه به مثال `scope`، ترتیب خروجی چیست؟
**پاسخ:** A، C، B.

### تمرین ۳ — پاسخ کوتاه
چرا cleanup در `finally` قرار می‌گیرد؟
**پاسخ معیار:** چون در مسیر عادی و مسیر exception اجرا می‌شود و چرخهٔ عمر منبع را قابل اتکا می‌کند.

### تمرین ۴ — کدنویسی
کلاس `TimerContext` بنویس که در ورود زمان شروع را ذخیره کند و در خروج مدت را چاپ کند؛ exception را سرکوب نکند.
**معیار:** استفاده از `perf_counter`، cleanup/گزارش در خروج، return False یا None.

### تمرین ۵ — اشکال‌زدایی
چرا این پیاده‌سازی cleanup را تضمین نمی‌کند؟
```python
@contextmanager
def broken():
    open_resource()
    yield
    close_resource()
```
**پاسخ:** اگر بدنه exception دهد، اجرای خط بعد از yield ممکن است انجام نشود. باید close در finally قرار گیرد.

### تمرین ۶ — تحلیل
اگر `__exit__` مقدار True برگرداند، چه اثری دارد؟
**پاسخ:** exception جاری سرکوب می‌شود؛ تنها در صورت مدیریت واقعی و امن خطا باید چنین کرد.

### تمرین ۷ — طراحی
چه زمانی `ExitStack` بهتر از چند `with` ثابت است؟
**پاسخ معیار:** وقتی تعداد contextها پویا است یا در طول اجرا به‌تدریج ثبت می‌شوند.

### تمرین ۸ — پروژه
یک ابزار مدیریت چند فایل بساز که ورودی‌ها را بخواند، خروجی را بنویسد، در صورت شکست همهٔ منابع را آزاد کند و خطا را گزارش دهد. تست شکست در میانهٔ عملیات را هم اضافه کن.

## آزمون پایانی
۱. هدف context manager چیست؟
۲. چه چیزی از `__enter__` به `as` می‌رسد؟
۳. سه آرگومان `__exit__` چه مفهومی دارند؟
۴. False در خروج چه معنایی دارد؟
۵. True در خروج چه خطری دارد؟
۶. چرا generator-based manager به finally نیاز دارد؟
۷. ترتیب ورود و خروج چند context چیست؟
۸. کاربرد ExitStack چیست؟

### پاسخ‌نامه
۱. مدیریت قطعی ورود/خروج و lifecycle منابع.
۲. مقدار بازگشتی `__enter__`.
۳. نوع exception، شیء exception و traceback؛ یا مقادیر None در خروج عادی.
۴. exception را سرکوب نکن.
۵. پنهان‌شدن خطای مدیریت‌نشده.
۶. تضمین cleanup در خروج عادی و استثنایی.
۷. ورود به ترتیب تعریف، خروج معکوس.
۸. مدیریت مجموعهٔ پویای context managerها.

## روبریک ۱۰۰ امتیازی
- فهم lifecycle و with: ۱۵
- پیاده‌سازی کلاس: ۱۵
- مدیریت صحیح exception: ۱۵
- پیاده‌سازی contextlib: ۱۵
- چندمنبعی و ExitStack: ۱۰
- پروژهٔ کاربردی: ۲۰
- تست edge case و خوانایی: ۱۰

## آزمون‌های ارزیابی پیشنهادی
- خروج عادی و خروج با exception.
- اطمینان از اجرای cleanup دقیقاً یک بار.
- عدم سرکوب exception به‌صورت پیش‌فرض.
- بررسی شکست در مرحلهٔ enter.
- ترتیب ورود/خروج چند context.
- منابعی که در میانهٔ کار بازکردنشان شکست می‌خورد.
- مسیر فایل ناموجود و دسترسی غیرمجاز.
- بررسی عدم باقی‌ماندن فایل/پوشهٔ موقت.
