# PYTHON BRICKS — Level 3, Book 4, Lesson 2
## دکوراتورها: رفتار را بدون دست‌کاری هستهٔ تابع گسترش بده

**شناسهٔ پیشنهادی:** `decorators`
**پیش‌نیاز:** تابع، scope، closure، آرگومان‌های موقعیتی و کلیدی، *args و **kwargs، ماژول‌ها
**زمان پیشنهادی:** ۱۲۰ تا ۱۸۰ دقیقه

## خروجی‌های یادگیری
پس از این درس باید بتوانی:
1. تابع را به‌عنوان یک مقدار به تابع دیگر بدهی و برگردانی.
2. closure و نقش محیط واژگانی را توضیح دهی.
3. دکوراتور ساده و پارامتردار بسازی.
4. امضای عمومی تابع را با `functools.wraps` حفظ کنی.
5. ترتیب اجرای چند دکوراتور را تحلیل کنی.
6. دکوراتورها را برای ثبت رویداد، اندازه‌گیری زمان و اعتبارسنجی به‌کار ببری.
7. تشخیص دهی چه زمانی دکوراتور انتخاب بدی است.

## ۱. فهمیدن: تابع هم یک شیء است
در پایتون، تابع را می‌توان در متغیر ذخیره کرد، به تابع دیگری داد و از تابع دیگری برگرداند.

```python
def greet(name):
    return f"سلام {name}"

action = greet
print(action("آوا"))
```

خروجی:
```text
سلام آوا
```

تابع `greet` اجرا نشده؛ خود شیء تابع به `action` نسبت داده شده است. این ویژگی پایهٔ طراحی مرتبه‌بالا است.

### تابعی که تابع می‌گیرد
```python
def run_twice(function, value):
    first = function(value)
    return function(first)

def add_mark(text):
    return text + "!"

print(run_twice(add_mark, "سلام"))
```
خروجی: `سلام!!`

## ۲. تابع داخلی و closure
تابع داخلی می‌تواند به متغیرهای تابع بیرونی دسترسی داشته باشد. اگر تابع داخلی پس از پایان اجرای تابع بیرونی برگردانده شود، محیط موردنیازش حفظ می‌شود؛ به این رفتار closure می‌گوییم.

```python
def make_multiplier(factor):
    def multiply(number):
        return number * factor
    return multiply

double = make_multiplier(2)
triple = make_multiplier(3)
print(double(8), triple(8))
```
خروجی: `16 24`

مقدار `factor` برای هر closure جداگانه حفظ شده است. برای تغییر متغیر محلیِ تابع بیرونی از `nonlocal` استفاده می‌شود؛ `global` برای نام‌های سطح ماژول است و جایگزین `nonlocal` نیست.

## ۳. ساخت نخستین دکوراتور
دکوراتور تابعی است که معمولاً یک تابع می‌گیرد و تابعی تازه با رفتار افزوده برمی‌گرداند.

```python
def announce(function):
    def wrapper(*args, **kwargs):
        print("شروع")
        result = function(*args, **kwargs)
        print("پایان")
        return result
    return wrapper

@announce
def calculate(a, b):
    return a + b

print(calculate(4, 5))
```

معادل مفهومیِ `@announce` این است:
```python
def calculate(a, b):
    return a + b

calculate = announce(calculate)
```

دکوراتور در زمان تعریف تابع اعمال می‌شود؛ wrapper هنگام فراخوانی تابع تزئین‌شده اجرا می‌شود.

## ۴. چرا *args و **kwargs؟
wrapper باید قرارداد فراخوانی تابع اصلی را عبور دهد. `*args` آرگومان‌های موقعیتی و `**kwargs` آرگومان‌های کلیدی را می‌گیرد.

اشتباه:
```python
def bad_decorator(function):
    def wrapper():
        return function()
    return wrapper
```
این wrapper برای تابعی که ورودی می‌خواهد شکست می‌خورد.

الگوی عمومی:
```python
def decorator(function):
    def wrapper(*args, **kwargs):
        return function(*args, **kwargs)
    return wrapper
```

## ۵. حفظ metadata با functools.wraps
بدون `wraps`، نام و docstring قابل مشاهدهٔ تابع ممکن است به wrapper اشاره کند.

```python
from functools import wraps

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
print(area.__doc__)
```

خروجی نام تابع `area` و docstring اصلی است. `wraps` metadata استاندارد را منتقل می‌کند و `__wrapped__` را نیز در دسترس می‌گذارد.

## ۶. دکوراتور پارامتردار
برای پیکربندی دکوراتور، یک تابع بیرونی پارامتر را می‌گیرد و دکوراتور واقعی را برمی‌گرداند.

```python
from functools import wraps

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

say("تمرین")
```

توجه: این نسخه فقط نتیجهٔ آخرین اجرا را برمی‌گرداند. اگر تابع دارای اثر جانبی باشد، آن اثر سه بار رخ می‌دهد. برای تابع‌های دارای پرداخت، حذف داده یا ارسال پیام، تکرار کورکورانه خطرناک است.

## ۷. ترتیب دکوراتورها
```python
@first
@second
def task():
    pass
```
معادل است با:
```python
task = first(second(task))
```
بنابراین دکوراتور نزدیک‌تر به تابع، زودتر روی تابع اصلی اعمال می‌شود؛ اما ترتیب پیام‌های زمان اجرا به ساختار wrapperها بستگی دارد. برای فهم دقیق، هر wrapper را جداگانه دنبال کن.

## ۸. کاربرد واقعی: اندازه‌گیری زمان
```python
from functools import wraps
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

print(total(100_000))
```
استفاده از `finally` باعث می‌شود حتی هنگام رخ‌دادن استثنا هم زمان ثبت شود. این دکوراتور استثنا را نمی‌بلعد؛ خطا همچنان به فراخواننده می‌رسد.

## ۹. کاربرد: اعتبارسنجی ورودی
```python
from functools import wraps

def require_positive(function):
    @wraps(function)
    def wrapper(value, *args, **kwargs):
        if value <= 0:
            raise ValueError("مقدار باید مثبت باشد")
        return function(value, *args, **kwargs)
    return wrapper

@require_positive
def reciprocal(value):
    return 1 / value
```
این نمونه عمداً فقط آرگومان اول را بررسی می‌کند. در طراحی عمومی باید قرارداد تابع را شفاف تعریف کنی؛ اعتبارسنجی مبهم روی هر آرگومان می‌تواند رفتار ناخواسته بسازد.

## ۱۰. دکوراتورهای کلاس و متد
`@property`، `@classmethod` و `@staticmethod` نمونه‌هایی از ابزارهای مبتنی بر descriptor هستند که در سطح زبان با syntax دکوراتور استفاده می‌شوند. ترتیب آن‌ها مهم است:

```python
class Temperature:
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
```

## ۱۱. خطاهای رایج و تصمیم طراحی
- برنگرداندن نتیجهٔ تابع اصلی از wrapper.
- فراموش‌کردن `*args` و `**kwargs`.
- نادیده‌گرفتن استثنا یا تبدیل ناخواستهٔ آن.
- فراموش‌کردن `wraps` و خراب‌شدن ابزارهای introspection.
- اعمال چندبارهٔ دکوراتور و ایجاد اثر جانبی تکراری.
- استفاده از دکوراتور برای منطقی که بهتر است یک تابع عادی یا کلاس روشن باشد.
- مخفی‌کردن وابستگی‌ها و دشوارکردن تست.

**قاعده:** اگر رفتار افزوده، عمومی و قابل‌استفادهٔ مجدد است و قرارداد تابع را مخدوش نمی‌کند، دکوراتور گزینهٔ خوبی است. اگر منطق پیچیده، وابسته به وضعیت یا پر از تنظیمات است، کلاس یا composition ممکن است خواناتر باشد.

## مرحلهٔ تحلیل
کد زیر را بدون اجرا تحلیل کن:
```python
def tag(function):
    def wrapper(*args, **kwargs):
        return f"[{function(*args, **kwargs)}]"
    return wrapper

@tag
@tag
def name():
    return "Python"

print(name())
```
پاسخ: `[[Python]]`. ابتدا تابع اصلی با دکوراتور داخلی و سپس خروجی آن با دکوراتور بیرونی پوشانده می‌شود.

## مرحلهٔ ساخت
یک دکوراتور `log_call` بنویس که:
1. نام تابع را ثبت کند.
2. تعداد آرگومان‌های موقعیتی را ثبت کند.
3. تابع اصلی را دقیقاً یک‌بار اجرا کند.
4. مقدار بازگشتی را بدون تغییر برگرداند.
5. اگر تابع خطا داد، خطا را دوباره بالا بفرستد.
6. از `functools.wraps` استفاده کند.

سپس `retry` را به‌صورت دکوراتور پارامتردار بساز؛ تعداد تلاش‌ها باید مثبت باشد و فقط خطاهای مشخص‌شده در پارامتر `exceptions` را دوباره امتحان کند. دربارهٔ خطر تکرار side effect توضیح بنویس.

## تمرین‌ها
### تمرین ۱ — چندگزینه‌ای
دکوراتور ساده معمولاً چه چیزی برمی‌گرداند؟
- الف) رشته
- ب) تابع جایگزین یا wrapper
- ج) ماژول
- د) کلاس پایه

**پاسخ:** ب.

### تمرین ۲ — پیش‌بینی خروجی
```python
def decorate(fn):
    def inner():
        return fn() * 2
    return inner

@decorate
def value():
    return 7

print(value())
```
**پاسخ:** `14`.

### تمرین ۳ — پاسخ کوتاه
چرا `functools.wraps` مهم است؟
**پاسخ معیار:** حفظ metadata مانند نام و docstring و نگه‌داشتن ارتباط با تابع اصلی برای ابزارهای introspection و مستندسازی.

### تمرین ۴ — کدنویسی
دکوراتور `count_calls` بنویس که تعداد دفعات فراخوانی را در attribute به نام `calls` نگه دارد. تابع باید همچنان مقدار اصلی را برگرداند.
**معیار:** شمارنده برای هر تابع مستقل باشد؛ مقدار اولیه صفر؛ افزایش دقیقاً یک بار برای هر فراخوانی.

### تمرین ۵ — اشکال‌زدایی
کد زیر نتیجهٔ تابع را دور می‌اندازد. اصلاحش کن.
```python
def broken(fn):
    def wrapper(*args, **kwargs):
        fn(*args, **kwargs)
    return wrapper
```
**پاسخ:** `return fn(*args, **kwargs)`.

### تمرین ۶ — تحلیل ترتیب
`@A` روی `@B` قرار گرفته است. عبارت انتساب معادل را بنویس.
**پاسخ:** `f = A(B(f))`.

### تمرین ۷ — طراحی
برای ثبت زمان اجرای endpointها، دکوراتور مناسب‌تر است یا تکرار دستی کد در هر endpoint؟ دلیل و محدودیت را شرح بده.
**پاسخ معیار:** دکوراتور برای رفتار مشترک مناسب است؛ باید logging امن، حفظ استثنا، metadata، و context درخواست را در نظر گرفت.

### تمرین ۸ — پروژه
یک بستهٔ کوچک بساز که شامل `log_call`، `measure_time` و `require_role(role)` باشد. برای هرکدام تست بنویس و ثابت کن:
- آرگومان‌ها و مقدار بازگشتی حفظ می‌شوند.
- استثناها گم نمی‌شوند.
- metadata حفظ می‌شود.
- نقش نامعتبر دسترسی نمی‌گیرد.
- ترتیب دو دکوراتور نتیجهٔ مستند و قابل پیش‌بینی دارد.

## آزمون پایانی
۱. تابع مرتبه‌بالا چیست؟
۲. closure چه چیزی را حفظ می‌کند؟
۳. `@d` از نظر مفهومی معادل چه انتسابی است؟
۴. چرا wrapper عمومی از `*args, **kwargs` استفاده می‌کند؟
۵. نقش `wraps` چیست؟
۶. دکوراتور پارامتردار چند لایه تابع معمولاً دارد؟
۷. ترتیب `@A @B` چگونه است؟
۸. چرا retry برای عملیات دارای اثر جانبی خطرناک است؟

### پاسخ‌نامه
۱. تابعی که تابع می‌گیرد یا برمی‌گرداند.
۲. ارجاع به متغیرهای محیط واژگانی موردنیاز.
۳. `f = d(f)`.
۴. عبور قرارداد فراخوانی متنوع تابع.
۵. حفظ metadata و اطلاعات تابع اصلی.
۶. معمولاً سه لایه: پیکربندی، ساخت دکوراتور، wrapper.
۷. `f = A(B(f))`.
۸. ممکن است پرداخت/ارسال/ثبت را چند بار انجام دهد.

## روبریک ۱۰۰ امتیازی
- درک تابع مرتبه‌بالا و closure: ۱۵
- دکوراتور ساده صحیح: ۱۵
- عبور آرگومان و خروجی: ۱۵
- حفظ metadata: ۱۰
- دکوراتور پارامتردار: ۱۵
- مدیریت استثنا و اثر جانبی: ۱۰
- تست و edge case: ۱۰
- خوانایی و مستندسازی: ۱۰

## آزمون‌های ارزیابی پیشنهادی
- تابع بدون آرگومان و با positional/keyword arguments.
- تابع با خروجی None، صفر، رشته و شیء.
- تابعی که exception می‌دهد.
- چند دکوراتور تو در تو.
- metadata و `__wrapped__`.
- پارامتر صفر یا منفی برای repeat/retry.
- اثبات اینکه تابع اصلی دقیقاً به تعداد مورد انتظار اجرا می‌شود.
- عدم بلعیدن exception.
