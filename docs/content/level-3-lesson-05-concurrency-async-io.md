# PYTHON BRICKS — Level 3, Book 4, Lesson 5
## هم‌زمانی و Async I/O: کارها را بدون انتظار بیهوده مدیریت کن

**شناسهٔ پیشنهادی:** `concurrency-async-io`  
**پیش‌نیاز:** تابع، exception، iterator/generator، context manager، typing و Protocol  
**زمان پیشنهادی:** ۱۸۰ تا ۲۴۰ دقیقه  
**نسخه:** Python 3.11+ برای مثال‌های `TaskGroup` و `asyncio.timeout`.

## خروجی‌های یادگیری

پس از این درس می‌توانی:
1. concurrency، parallelism و asynchronous I/O را از هم تفکیک کنی.
2. تشخیص دهی چه کاری CPU-bound و چه کاری I/O-bound است.
3. event loop، coroutine، task و awaitable را توضیح دهی.
4. از async/await و asyncio برای کارهای I/O هم‌زمان استفاده کنی.
5. cancellation، timeout و exception را درست مدیریت کنی.
6. از TaskGroup برای مدیریت ساختاریافتهٔ taskها استفاده کنی.
7. محدودیت‌های thread، process و GIL را در انتخاب راهکار لحاظ کنی.
8. از اجرای موازی بی‌حد، نشت task و مسدودکردن event loop جلوگیری کنی.

---

## ۱. مسئله: زمان صرف‌شده برای انتظار

فرض کن باید اطلاعات سه سرویس را دریافت کنی. هر درخواست دو ثانیه منتظر شبکه می‌ماند.

اگر درخواست‌ها را یکی‌یکی انجام دهی، زمان کل تقریباً شش ثانیه است. اگر درخواست‌ها مستقل باشند و بتوانی انتظارهایشان را هم‌پوشانی کنی، زمان کل می‌تواند نزدیک دو ثانیه به‌علاوهٔ سربار شود.

این مثال دربارهٔ **concurrency** است: چند کار در بازهٔ زمانی مشترک پیش می‌روند؛ لزوماً در یک لحظه روی چند هسته اجرا نمی‌شوند.

**Parallelism** یعنی چند محاسبه واقعاً در یک زمان روی چند هسته یا پردازنده اجرا شوند.

**Asynchronous I/O** راهی است تا هنگام انتظار برای عملیات I/O، برنامه بتواند کار دیگری انجام دهد.

این سه مفهوم مرتبط‌اند، اما مترادف نیستند.

## ۲. CPU-bound یا I/O-bound؟

- **I/O-bound:** زمان عمده صرف انتظار برای شبکه، دیسک یا سرویس خارجی می‌شود.
- **CPU-bound:** زمان عمده صرف محاسبه، فشرده‌سازی، رمزنگاری یا پردازش سنگین داده می‌شود.

asyncio معمولاً برای I/O-bound مناسب است؛ اجرای یک محاسبهٔ سنگین و بدون await در coroutine، event loop را مسدود می‌کند.

برای CPU-bound معمولاً processها یا ابزارهای native که GIL را آزاد می‌کنند مناسب‌ترند. Threadها برای I/O یا کتابخانه‌هایی که GIL را آزاد می‌کنند مفیدند، اما در CPython معمولی نباید فرض کرد چند thread کد Python خالص را هم‌زمان روی چند هسته اجرا می‌کنند.

## ۳. Coroutine چیست؟

تابع async با `async def` تعریف می‌شود:

```python
async def fetch_name():
    return "Python"

result = fetch_name()
print(result)
```

فراخوانی تابع async معمولاً coroutine object می‌سازد؛ بدنه صرفاً با فراخوانی معمولی کامل اجرا نمی‌شود. برای پیش‌برد coroutine باید آن را await کنی یا به event loop بسپاری.

```python
import asyncio

async def fetch_name():
    return "Python"

async def main():
    result = await fetch_name()
    print(result)

asyncio.run(main())
```

`asyncio.run` event loop را برای اجرای نقطهٔ ورود برنامه مدیریت می‌کند. معمولاً آن را از داخل تابعی که خودش در حال اجرا داخل event loop است صدا نمی‌زنیم.

## ۴. await نقطهٔ واگذاری کنترل است

وقتی coroutine به یک awaitable واقعی می‌رسد، ممکن است کنترل را به event loop واگذار کند تا کار دیگری پیش برود.

```python
import asyncio

async def download(name: str, delay: float) -> str:
    print(f"شروع {name}")
    await asyncio.sleep(delay)
    print(f"پایان {name}")
    return f"{name}: done"

async def main():
    first = await download("A", 2)
    second = await download("B", 2)
    print(first, second)

asyncio.run(main())
```

این مثال با وجود async بودن، درخواست‌ها را یکی‌یکی await می‌کند؛ پس انتظارها هم‌پوشانی ندارند. async بودن یک تابع به‌تنهایی به معنی اجرای هم‌زمان چند کار نیست.

## ۵. ساخت task برای هم‌پوشانی انتظارها

```python
import asyncio

async def work(name: str, delay: float) -> str:
    print(f"شروع {name}")
    await asyncio.sleep(delay)
    print(f"پایان {name}")
    return name

async def main():
    task_a = asyncio.create_task(work("A", 2))
    task_b = asyncio.create_task(work("B", 2))

    result_a = await task_a
    result_b = await task_b
    print(result_a, result_b)

asyncio.run(main())
```

Task یک coroutine را برای اجرا در event loop زمان‌بندی می‌کند. هر دو task می‌توانند در زمان انتظار یکدیگر پیش بروند.

برای چند کار مستقل، `asyncio.gather` هم کاربرد دارد:

```python
results = await asyncio.gather(
    work("A", 1),
    work("B", 2),
    work("C", 1),
)
```

نتیجه‌ها به ترتیب ورودی برگردانده می‌شوند، نه لزوماً ترتیب اتمام. رفتار خطا و لغو را باید آگاهانه طراحی کرد.

## ۶. Structured concurrency با TaskGroup

در Python 3.11+، TaskGroup راهی برای محدودکردن چرخهٔ عمر taskهای فرزند به یک محدودهٔ مشخص فراهم می‌کند:

```python
import asyncio

async def work(name: str) -> str:
    await asyncio.sleep(0.1)
    return name

async def main():
    async with asyncio.TaskGroup() as group:
        task_a = group.create_task(work("A"))
        task_b = group.create_task(work("B"))

    print(task_a.result(), task_b.result())

asyncio.run(main())
```

خروج از بلوک TaskGroup تا پایان taskهای فرزند منتظر می‌ماند. اگر یکی از taskها با خطای مدیریت‌نشده شکست بخورد، گروه taskهای دیگر را لغو می‌کند و خطاها می‌توانند در ExceptionGroup گزارش شوند.

این مدل کمک می‌کند task یتیم و چرخهٔ عمر نامشخص کمتر شود.

## ۷. محدودکردن هم‌زمانی

ساختن هزاران task یک‌باره می‌تواند حافظه، اتصال شبکه یا سرویس مقصد را تحت فشار قرار دهد. از semaphore یا صف worker استفاده کن.

```python
import asyncio

async def fetch(item: int, limit: asyncio.Semaphore) -> int:
    async with limit:
        await asyncio.sleep(0.1)  # جایگزین عملیات I/O واقعی
        return item * 2

async def main():
    limit = asyncio.Semaphore(5)
    results = await asyncio.gather(
        *(fetch(i, limit) for i in range(30))
    )
    print(results)

asyncio.run(main())
```

در هر لحظه حداکثر پنج coroutine داخل بخش محافظت‌شده‌اند. در برنامهٔ واقعی باید علاوه بر تعداد taskها، اندازهٔ صف، نرخ درخواست و محدودیت سرویس را نیز در نظر بگیری.

## ۸. Timeout و cancellation

در سیستم واقعی، انتظار بی‌نهایت قابل قبول نیست.

```python
import asyncio

async def slow_operation():
    await asyncio.sleep(10)
    return "done"

async def main():
    try:
        async with asyncio.timeout(1):
            result = await slow_operation()
            print(result)
    except TimeoutError:
        print("زمان عملیات تمام شد")

asyncio.run(main())
```

`asyncio.timeout` در Python 3.11+ در پایان مهلت، cancellation را اعمال می‌کند و بیرون بلوک به TimeoutError تبدیل می‌شود.

Cancellation یک خطای معمولی برای نادیده‌گرفتن نیست؛ بخشی از قرارداد چرخهٔ عمر task است.

```python
async def worker():
    try:
        while True:
            await asyncio.sleep(1)
    except asyncio.CancelledError:
        # آزادسازی منابع یا ثبت وضعیت
        raise
```

معمولاً پس از cleanup باید CancelledError را دوباره بالا فرستاد. بلعیدن آن می‌تواند لغو ساختاریافته را مختل کند.

## ۹. عملیات blocking و خطر مسدودکردن event loop

این کد در coroutine اشتباه است:

```python
import time

async def bad():
    time.sleep(3)  # event loop را مسدود می‌کند
```

برای انتظار غیرمسدودکننده از `await asyncio.sleep(3)` استفاده کن. برای یک تابع blocking قدیمی که I/O انجام می‌دهد، می‌توان آن را به thread منتقل کرد:

```python
import asyncio
import time

def legacy_io():
    time.sleep(2)
    return "finished"

async def main():
    result = await asyncio.to_thread(legacy_io)
    print(result)

asyncio.run(main())
```

`to_thread` در Python 3.9+ موجود است. برای محاسبهٔ سنگین Python خالص، thread معمولاً راهکار parallelism نیست؛ process را بررسی کن.

## ۱۰. Thread و Process

| ابزار | مدل | کاربرد رایج | محدودیت مهم |
|---|---|---|---|
| asyncio | یک event loop و cooperative scheduling | تعداد زیاد I/O هم‌زمان | کد blocking loop را متوقف می‌کند |
| threading | چند thread در یک process | I/O و APIهای blocking | اشتراک حافظه و GIL |
| multiprocessing | چند process مستقل | CPU-bound و استفاده از چند هسته | هزینهٔ ساخت و تبادل داده |
| concurrent.futures | رابط سطح بالاتر برای thread/process | اجرای کارها با executor | انتخاب executor همچنان مهم است |

در چند thread، دادهٔ mutable مشترک می‌تواند race condition ایجاد کند. از lock یا طراحی پیام‌محور استفاده کن؛ اما lock زیاد می‌تواند deadlock و پیچیدگی بسازد.

Processها حافظهٔ مستقل دارند و تبادل داده هزینه دارد. تابع و داده‌ای که به process می‌فرستی باید با محدودیت‌های serialization و پلتفرم سازگار باشد.

## ۱۱. اشتباه‌های رایج

- صدا زدن coroutine و فراموش‌کردن await یا زمان‌بندی آن.
- تصور اینکه هر تابع async خودکار concurrent است.
- استفاده از time.sleep یا درخواست شبکهٔ blocking داخل event loop.
- ساخت تعداد نامحدود task.
- لغو task بدون انتظار برای پایان و cleanup.
- بلعیدن CancelledError.
- استفاده از async برای محاسبهٔ CPU-bound بدون واگذاری واقعی.
- ایجاد taskهایی که مالک چرخهٔ عمرشان مشخص نیست.
- فرض اینکه ترتیب اتمام taskها برابر ترتیب شروع است.
- نداشتن timeout، retry محدود و backoff برای سرویس خارجی.

## ۱۲. الگوی طراحی یک سرویس جمع‌آوری داده

یک طراحی قابل اتکا:
1. ورودی‌ها را اعتبارسنجی کن.
2. تعداد کارهای هم‌زمان را محدود کن.
3. برای هر درخواست timeout مشخص کن.
4. خطاهای مورد انتظار را از خطاهای برنامه‌نویسی جدا کن.
5. cancellation را به‌درستی عبور بده.
6. نتیجه‌ها را با شناسهٔ ورودی مرتبط نگه دار.
7. برای retry فقط خطاهای گذرا را انتخاب کن و عملیات را idempotent نگه دار.
8. log و metric برای زمان، خطا و تعداد درخواست‌ها ثبت کن.
9. تستی بنویس که هم نتیجه و هم رفتار لغو و timeout را بررسی کند.

---

## مرحلهٔ تحلیل

بدون اجرا توضیح بده چرا کد زیر دو انتظار را هم‌پوشانی نمی‌کند:

```python
async def main():
    a = await work("A")
    b = await work("B")
```

**پاسخ:** چون هر coroutine پیش از شروع انتظار بعدی کامل await می‌شود. برای هم‌پوشانی باید taskها را زمان‌بندی کرد یا از gather/TaskGroup استفاده کرد.

## مرحلهٔ ساخت

یک برنامهٔ جمع‌آوری وضعیت سرویس‌ها بساز:
- تابع async برای بررسی یک سرویس تعریف کن.
- timeout جداگانه برای هر بررسی داشته باش.
- حداکثر سه بررسی هم‌زمان انجام شود.
- نتیجهٔ موفق، timeout و خطای مورد انتظار را از هم تفکیک کن.
- اگر task اصلی لغو شد، taskهای فرزند و منابع را پاکسازی کن.
- برای ورودی‌های تکراری، شناسهٔ نتیجه را حفظ کن.
- یک نسخهٔ ترتیبی و یک نسخهٔ هم‌زمان بساز و زمان اجرا را مقایسه کن.
- برای تست، از sleep و خطاهای کنترل‌شده استفاده کن؛ به اینترنت واقعی وابسته نباش.

## تمرین‌ها

### تمرین ۱ — چندگزینه‌ای
کدام مورد نمونهٔ parallelism است؟
- الف) یک coroutine هنگام انتظار شبکه کنترل را واگذار می‌کند.
- ب) دو process روی دو هسته محاسبه می‌کنند.
- ج) دو تابع به‌ترتیب اجرا می‌شوند.
- د) یک تابع async تعریف می‌شود.

**پاسخ:** ب.

### تمرین ۲ — پیش‌بینی رفتار
اگر دو coroutine مستقل هر کدام یک ثانیه `await asyncio.sleep(1)` داشته باشند و با gather اجرا شوند، زمان تقریبی چقدر است؟

**پاسخ:** نزدیک یک ثانیه به‌علاوهٔ سربار، نه دو ثانیه؛ چون انتظارها هم‌پوشانی دارند.

### تمرین ۳ — پاسخ کوتاه
چرا `time.sleep` داخل coroutine مشکل‌ساز است؟

**پاسخ معیار:** چون thread event loop را متوقف می‌کند و سایر taskها فرصت اجرا ندارند.

### تمرین ۴ — کدنویسی
تابع async بنویس که ورودی عددی بگیرد، یک ثانیه await کند و دو برابر آن را برگرداند. آن را برای سه ورودی با gather اجرا کن.

**پاسخ نمونه:**
```python
import asyncio

async def double_after_delay(value: int) -> int:
    await asyncio.sleep(1)
    return value * 2

async def main():
    results = await asyncio.gather(
        double_after_delay(2),
        double_after_delay(3),
        double_after_delay(4),
    )
    print(results)

asyncio.run(main())
```

### تمرین ۵ — اشکال‌زدایی
این کد coroutine را اجرا نمی‌کند:
```python
async def greet():
    print("hello")

def main():
    greet()
```
**اصلاح:** از async main و `asyncio.run(main())` استفاده کن، یا coroutine را در event loop فعال await کن.

### تمرین ۶ — تحلیل cancellation
چرا worker باید معمولاً پس از cleanup، CancelledError را دوباره بالا بفرستد؟

**پاسخ:** تا سیستم زمان‌بندی بفهمد task لغو شده و لغو ساختاریافته و چرخهٔ عمر والد/فرزند درست بماند.

### تمرین ۷ — انتخاب ابزار
برای دانلود هم‌زمان صدها صفحهٔ وب و برای فشرده‌سازی CPU-heavy یک مجموعه تصویر، چه ابزارهایی را بررسی می‌کنی؟

**پاسخ معیار:** دانلود: async I/O یا thread pool بسته به کتابخانه؛ فشرده‌سازی CPU-heavy: process pool یا کتابخانهٔ native که GIL را آزاد کند.

### تمرین ۸ — پروژه
برنامهٔ بررسی سرویس‌ها در مرحلهٔ ساخت را با تست timeout، خطای شبکه، cancellation و محدودیت هم‌زمانی کامل کن.

## آزمون پایانی

۱. concurrency و parallelism چه تفاوتی دارند؟  
۲. فراخوانی تابع async چه چیزی می‌سازد؟  
۳. چرا await ترتیبی concurrency ایجاد نمی‌کند؟  
۴. Task چه نقشی دارد؟  
۵. TaskGroup چه مزیتی نسبت به taskهای رهاشده دارد؟  
۶. cancellation را چگونه cleanup می‌کنی؟  
۷. چرا semaphore مفید است؟  
۸. برای CPU-bound در CPython معمولی چه گزینه‌ای را بررسی می‌کنی؟

### پاسخ‌نامه

۱. concurrency پیش‌برد چند کار در بازهٔ زمانی مشترک است؛ parallelism اجرای واقعی هم‌زمان روی منابع پردازشی متعدد است.  
۲. معمولاً coroutine object.  
۳. چون هر عملیات پیش از زمان‌بندی عملیات بعدی کامل await می‌شود.  
۴. coroutine را در event loop زمان‌بندی و چرخهٔ اجرای آن را مدیریت می‌کند.  
۵. چرخهٔ عمر taskهای فرزند را به محدوده‌ای مشخص محدود می‌کند و خطا/لغو را ساختاریافته‌تر مدیریت می‌کند.  
۶. در finally یا except cleanup انجام می‌دهم و معمولاً CancelledError را دوباره بالا می‌فرستم.  
۷. تعداد عملیات هم‌زمان را محدود می‌کند تا منابع یا سرویس مقصد اشباع نشوند.  
۸. ProcessPoolExecutor یا multiprocessing؛ یا کتابخانهٔ native مناسب.

## روبریک ۱۰۰ امتیازی

- تفکیک مفاهیم concurrency/parallelism: ۱۰
- coroutine و event loop: ۱۵
- اجرای concurrent صحیح: ۱۵
- محدودیت هم‌زمانی: ۱۰
- timeout و cancellation: ۱۵
- انتخاب thread/process/async متناسب با مسئله: ۱۵
- تست و مدیریت خطا: ۱۰
- خوانایی و مستندسازی: ۱۰

**حد قبولی پیشنهادی:** ۷۵ از ۱۰۰؛ مدیریت cancellation و timeout باید بدون نقص باشد.

## آزمون‌های فنی پیشنهادی

- coroutine بدون await شناسایی شود.
- دو sleep مستقل با gather هم‌پوشانی داشته باشند.
- سقف semaphore رعایت شود.
- timeout به خطای قابل مدیریت تبدیل شود.
- cancellation cleanup را اجرا کند و بلعیده نشود.
- خطای یک task در TaskGroup رفتار گروه را مطابق انتظار متوقف کند.
- blocking call در مسیر event loop وجود نداشته باشد.
- ترتیب نتایج با شناسهٔ ورودی حفظ شود.
- تعداد taskهای فعال از حد تعیین‌شده فراتر نرود.

## منابع رسمی

- asyncio — https://docs.python.org/3/library/asyncio.html
- Coroutines and Tasks — https://docs.python.org/3/library/asyncio-task.html
- asyncio synchronization primitives — https://docs.python.org/3/library/asyncio-sync.html
- threading — https://docs.python.org/3/library/threading.html
- multiprocessing — https://docs.python.org/3/library/multiprocessing.html
- concurrent.futures — https://docs.python.org/3/library/concurrent.futures.html
- PEP 654 — Exception Groups and except* — https://peps.python.org/pep-0654/
