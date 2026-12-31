import type { Lesson } from '../../types';

const BLOCKING_ANSWER =
  'time.sleep کل thread event loop را متوقف می‌کند و سایر taskها فرصت اجرا ندارند؛ در coroutine باید از await asyncio.sleep استفاده شود.';

const CANCEL_ANSWER =
  'worker پس از cleanup باید CancelledError را دوباره بالا بفرستد تا زمان‌بندی بفهمد task لغو شده و لغو ساختاریافته و چرخهٔ عمر والد/فرزند درست بماند.';

const TOOL_ANSWER =
  'برای دانلود هم‌زمان صدها صفحه، async I/O یا thread pool بسته به کتابخانهٔ شبکه را بررسی می‌کنم. برای فشرده‌سازی CPU-heavy، process pool یا کتابخانهٔ native که GIL را آزاد می‌کند مناسب‌تر است.';

const SERVICES_SOLUTION = `import asyncio


async def check_service(service, timeout):
    try:
        async with asyncio.timeout(timeout):
            await asyncio.sleep(service.get("delay", 0))
            if service.get("error"):
                raise RuntimeError(service["error"])
            return {"id": service["id"], "status": "ok"}
    except TimeoutError:
        return {"id": service["id"], "status": "timeout"}
    except RuntimeError:
        return {"id": service["id"], "status": "error"}


async def check_services(services, limit=3, timeout=0.2):
    semaphore = asyncio.Semaphore(limit)

    async def run(service):
        async with semaphore:
            return await check_service(service, timeout)

    return await asyncio.gather(*(run(service) for service in services))`;

export const concurrencyAsyncIoLesson: Lesson = {
  id: 'concurrency-async-io',
  bookId: 'advanced-python',
  chapterId: 'concurrency-and-async',
  number: 5,
  title: 'هم‌زمانی و Async I/O: کارها را بدون انتظار بیهوده مدیریت کن',
  summary:
    'concurrency، parallelism و async I/O را جدا کن، coroutine و event loop را بفهم، با gather و TaskGroup کارها را هماهنگ کن و timeout، cancellation و محدودیت هم‌زمانی را درست مدیریت کن.',
  level: 'advanced',
  durationMinutes: 210,
  objectives: [
    'concurrency، parallelism و asynchronous I/O را از هم تفکیک کنی.',
    'تشخیص بدهی چه کاری CPU-bound و چه کاری I/O-bound است.',
    'event loop، coroutine، task و awaitable را توضیح بدهی.',
    'از async/await و asyncio برای کارهای I/O هم‌زمان استفاده کنی.',
    'cancellation، timeout و exception را درست مدیریت کنی.',
    'از TaskGroup برای مدیریت ساختاریافتهٔ taskها استفاده کنی.',
    'محدودیت‌های thread، process و GIL را در انتخاب راهکار لحاظ کنی.',
    'از اجرای موازی بی‌حد، نشت task و مسدودکردن event loop جلوگیری کنی.',
  ],
  prerequisites: ['typing-protocols', 'context-managers'],
  skills: ['async I/O', 'coroutine', 'TaskGroup', 'timeout', 'cancellation', 'concurrency'],
  stages: {
    understand: [
      { kind: 'h', text: 'مسئله: زمان صرف‌شده برای انتظار' },
      {
        kind: 'p',
        text:
          'فرض کن باید اطلاعات سه سرویس را دریافت کنی. هر درخواست دو ثانیه منتظر شبکه می‌ماند. اگر درخواست‌ها را یکی‌یکی انجام دهی، زمان کل تقریباً شش ثانیه است. اگر مستقل باشند و انتظارهایشان هم‌پوشانی داشته باشد، زمان کل می‌تواند نزدیک دو ثانیه به‌علاوهٔ سربار شود.',
      },
      {
        kind: 'p',
        text:
          'این مثال دربارهٔ concurrency است: چند کار در بازهٔ زمانی مشترک پیش می‌روند؛ لزوماً در یک لحظه روی چند هسته اجرا نمی‌شوند. Parallelism یعنی چند محاسبه واقعاً در یک زمان روی چند هسته یا پردازنده اجرا شوند. Asynchronous I/O راهی است تا هنگام انتظار برای عملیات I/O، برنامه بتواند کار دیگری انجام دهد. این سه مفهوم مرتبط‌اند، اما مترادف نیستند.',
      },
      { kind: 'h', text: 'CPU-bound یا I/O-bound؟' },
      {
        kind: 'list',
        items: [
          'I/O-bound: زمان عمده صرف انتظار برای شبکه، دیسک یا سرویس خارجی می‌شود.',
          'CPU-bound: زمان عمده صرف محاسبه، فشرده‌سازی، رمزنگاری یا پردازش سنگین داده می‌شود.',
        ],
      },
      {
        kind: 'p',
        text:
          'asyncio معمولاً برای I/O-bound مناسب است؛ اجرای یک محاسبهٔ سنگین و بدون await در coroutine، event loop را مسدود می‌کند. برای CPU-bound معمولاً processها یا ابزارهای native که GIL را آزاد می‌کنند مناسب‌ترند. Threadها برای I/O یا کتابخانه‌هایی که GIL را آزاد می‌کنند مفیدند، اما در CPython معمولی نباید فرض کرد چند thread کد Python خالص را هم‌زمان روی چند هسته اجرا می‌کنند.',
      },
      { kind: 'h', text: 'Coroutine چیست؟' },
      {
        kind: 'code',
        code: `async def fetch_name():
    return "Python"

result = fetch_name()
print(result)`,
      },
      {
        kind: 'p',
        text:
          'فراخوانی تابع async معمولاً coroutine object می‌سازد؛ بدنه صرفاً با فراخوانی معمولی کامل اجرا نمی‌شود. برای پیش‌برد coroutine باید آن را await کنی یا به event loop بسپاری.',
      },
      {
        kind: 'code',
        code: `import asyncio

async def fetch_name():
    return "Python"

async def main():
    result = await fetch_name()
    print(result)

asyncio.run(main())`,
      },
      { kind: 'output', text: 'Python' },
      {
        kind: 'p',
        text:
          'asyncio.run event loop را برای اجرای نقطهٔ ورود برنامه مدیریت می‌کند. معمولاً آن را از داخل تابعی که خودش در حال اجرا داخل event loop است صدا نمی‌زنیم.',
      },
      { kind: 'h', text: 'await نقطهٔ واگذاری کنترل است' },
      {
        kind: 'p',
        text:
          'وقتی coroutine به یک awaitable واقعی می‌رسد، ممکن است کنترل را به event loop واگذار کند تا کار دیگری پیش برود.',
      },
      {
        kind: 'code',
        code: `import asyncio

async def download(name: str, delay: float) -> str:
    print(f"شروع {name}")
    await asyncio.sleep(delay)
    print(f"پایان {name}")
    return f"{name}: done"

async def main():
    first = await download("A", 2)
    second = await download("B", 2)
    print(first, second)

asyncio.run(main())`,
      },
      {
        kind: 'p',
        text:
          'این مثال با وجود async بودن، درخواست‌ها را یکی‌یکی await می‌کند؛ پس انتظارها هم‌پوشانی ندارند. async بودن یک تابع به‌تنهایی به معنی اجرای هم‌زمان چند کار نیست.',
      },
      { kind: 'h', text: 'ساخت task برای هم‌پوشانی انتظارها' },
      {
        kind: 'code',
        code: `import asyncio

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

asyncio.run(main())`,
      },
      {
        kind: 'p',
        text:
          'Task یک coroutine را برای اجرا در event loop زمان‌بندی می‌کند. هر دو task می‌توانند در زمان انتظار یکدیگر پیش بروند. برای چند کار مستقل، asyncio.gather هم کاربرد دارد. نتیجه‌ها به ترتیب ورودی برگردانده می‌شوند، نه لزوماً ترتیب اتمام. رفتار خطا و لغو را باید آگاهانه طراحی کرد.',
      },
      {
        kind: 'code',
        code: `results = await asyncio.gather(
    work("A", 1),
    work("B", 2),
    work("C", 1),
)`,
      },
      { kind: 'h', text: 'Structured concurrency با TaskGroup' },
      {
        kind: 'p',
        text:
          'در Python 3.11+، TaskGroup راهی برای محدودکردن چرخهٔ عمر taskهای فرزند به یک محدودهٔ مشخص فراهم می‌کند.',
      },
      {
        kind: 'code',
        code: `import asyncio

async def work(name: str) -> str:
    await asyncio.sleep(0.1)
    return name

async def main():
    async with asyncio.TaskGroup() as group:
        task_a = group.create_task(work("A"))
        task_b = group.create_task(work("B"))

    print(task_a.result(), task_b.result())

asyncio.run(main())`,
      },
      {
        kind: 'p',
        text:
          'خروج از بلوک TaskGroup تا پایان taskهای فرزند منتظر می‌ماند. اگر یکی از taskها با خطای مدیریت‌نشده شکست بخورد، گروه taskهای دیگر را لغو می‌کند و خطاها می‌توانند در ExceptionGroup گزارش شوند. این مدل کمک می‌کند task یتیم و چرخهٔ عمر نامشخص کمتر شود.',
      },
      { kind: 'h', text: 'محدودکردن هم‌زمانی' },
      {
        kind: 'p',
        text:
          'ساختن هزاران task یک‌باره می‌تواند حافظه، اتصال شبکه یا سرویس مقصد را تحت فشار قرار دهد. از semaphore یا صف worker استفاده کن.',
      },
      {
        kind: 'code',
        code: `import asyncio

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

asyncio.run(main())`,
      },
      {
        kind: 'p',
        text:
          'در هر لحظه حداکثر پنج coroutine داخل بخش محافظت‌شده‌اند. در برنامهٔ واقعی باید علاوه بر تعداد taskها، اندازهٔ صف، نرخ درخواست و محدودیت سرویس را نیز در نظر بگیری.',
      },
      { kind: 'h', text: 'Timeout و cancellation' },
      {
        kind: 'code',
        code: `import asyncio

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

asyncio.run(main())`,
      },
      {
        kind: 'p',
        text:
          'asyncio.timeout در Python 3.11+ در پایان مهلت، cancellation را اعمال می‌کند و بیرون بلوک به TimeoutError تبدیل می‌شود. Cancellation یک خطای معمولی برای نادیده‌گرفتن نیست؛ بخشی از قرارداد چرخهٔ عمر task است.',
      },
      {
        kind: 'code',
        code: `async def worker():
    try:
        while True:
            await asyncio.sleep(1)
    except asyncio.CancelledError:
        # آزادسازی منابع یا ثبت وضعیت
        raise`,
      },
      {
        kind: 'p',
        text:
          'معمولاً پس از cleanup باید CancelledError را دوباره بالا فرستاد. بلعیدن آن می‌تواند لغو ساختاریافته را مختل کند.',
      },
      { kind: 'h', text: 'عملیات blocking و خطر مسدودکردن event loop' },
      {
        kind: 'p',
        text:
          'این کد در coroutine اشتباه است: time.sleep(3) event loop را مسدود می‌کند. برای انتظار غیرمسدودکننده از await asyncio.sleep(3) استفاده کن. برای یک تابع blocking قدیمی که I/O انجام می‌دهد، می‌توان آن را به thread منتقل کرد:',
      },
      {
        kind: 'code',
        code: `import asyncio
import time

def legacy_io():
    time.sleep(2)
    return "finished"

async def main():
    result = await asyncio.to_thread(legacy_io)
    print(result)

asyncio.run(main())`,
      },
      {
        kind: 'p',
        text:
          'to_thread در Python 3.9+ موجود است. برای محاسبهٔ سنگین Python خالص، thread معمولاً راهکار parallelism نیست؛ process را بررسی کن.',
      },
      { kind: 'h', text: 'Thread و Process' },
      {
        kind: 'table',
        headers: ['ابزار', 'مدل', 'کاربرد رایج', 'محدودیت مهم'],
        rows: [
          ['asyncio', 'یک event loop و cooperative scheduling', 'تعداد زیاد I/O هم‌زمان', 'کد blocking loop را متوقف می‌کند'],
          ['threading', 'چند thread در یک process', 'I/O و APIهای blocking', 'اشتراک حافظه و GIL'],
          ['multiprocessing', 'چند process مستقل', 'CPU-bound و استفاده از چند هسته', 'هزینهٔ ساخت و تبادل داده'],
          ['concurrent.futures', 'رابط سطح بالاتر برای thread/process', 'اجرای کارها با executor', 'انتخاب executor همچنان مهم است'],
        ],
      },
      {
        kind: 'p',
        text:
          'در چند thread، دادهٔ mutable مشترک می‌تواند race condition ایجاد کند. از lock یا طراحی پیام‌محور استفاده کن؛ اما lock زیاد می‌تواند deadlock و پیچیدگی بسازد. Processها حافظهٔ مستقل دارند و تبادل داده هزینه دارد. تابع و داده‌ای که به process می‌فرستی باید با محدودیت‌های serialization و پلتفرم سازگار باشد.',
      },
      { kind: 'h', text: 'اشتباه‌های رایج' },
      {
        kind: 'list',
        items: [
          'صدا زدن coroutine و فراموش‌کردن await یا زمان‌بندی آن.',
          'تصور اینکه هر تابع async خودکار concurrent است.',
          'استفاده از time.sleep یا درخواست شبکهٔ blocking داخل event loop.',
          'ساخت تعداد نامحدود task.',
          'لغو task بدون انتظار برای پایان و cleanup.',
          'بلعیدن CancelledError.',
          'استفاده از async برای محاسبهٔ CPU-bound بدون واگذاری واقعی.',
          'ایجاد taskهایی که مالک چرخهٔ عمرشان مشخص نیست.',
          'فرض اینکه ترتیب اتمام taskها برابر ترتیب شروع است.',
          'نداشتن timeout، retry محدود و backoff برای سرویس خارجی.',
        ],
      },
    ],
    analyze: [
      { kind: 'h', text: 'چرا دو await ترتیبی هم‌پوشانی ندارند؟' },
      {
        kind: 'code',
        code: `async def main():
    a = await work("A")
    b = await work("B")`,
      },
      {
        kind: 'p',
        text:
          'چون هر coroutine پیش از شروع انتظار بعدی کامل await می‌شود. برای هم‌پوشانی باید taskها را زمان‌بندی کرد یا از gather/TaskGroup استفاده کرد.',
      },
    ],
    build: [
      { kind: 'h', text: 'مرحلهٔ ساخت: جمع‌آوری وضعیت سرویس‌ها' },
      {
        kind: 'list',
        ordered: true,
        items: [
          'تابع async برای بررسی یک سرویس تعریف کن.',
          'timeout جداگانه برای هر بررسی داشته باش.',
          'حداکثر سه بررسی هم‌زمان انجام شود.',
          'نتیجهٔ موفق، timeout و خطای مورد انتظار را از هم تفکیک کن.',
          'اگر task اصلی لغو شد، taskهای فرزند و منابع را پاک‌سازی کن.',
          'برای ورودی‌های تکراری، شناسهٔ نتیجه را حفظ کن.',
          'یک نسخهٔ ترتیبی و یک نسخهٔ هم‌زمان بساز و زمان اجرا را مقایسه کن.',
          'برای تست، از sleep و خطاهای کنترل‌شده استفاده کن؛ به اینترنت واقعی وابسته نباش.',
        ],
      },
      {
        kind: 'callout',
        tone: 'warning',
        title: 'مرز لغو',
        text:
          'CancelledError را نبلع. cleanup را در finally انجام بده و سپس لغو را دوباره بالا بفرست تا والد و فرزند چرخهٔ عمر قابل پیش‌بینی داشته باشند.',
      },
    ],
    verify: [
      {
        kind: 'p',
        text:
          'این درس هشت تمرین دارد. کدهای async با asyncio واقعی و assertionهای کنترل‌شده بررسی می‌شوند؛ آزمون پایانی و روبریک برای ارزیابی انسانی جداگانه آمده‌اند.',
      },
      { kind: 'h', text: 'آزمون پایانی' },
      {
        kind: 'table',
        headers: ['پرسش', 'پاسخ'],
        rows: [
          ['concurrency و parallelism چه تفاوتی دارند؟', 'concurrency پیش‌برد چند کار در بازهٔ زمانی مشترک است؛ parallelism اجرای واقعی هم‌زمان روی منابع پردازشی متعدد است.'],
          ['فراخوانی تابع async چه چیزی می‌سازد؟', 'معمولاً coroutine object.'],
          ['چرا await ترتیبی concurrency ایجاد نمی‌کند؟', 'چون هر عملیات پیش از زمان‌بندی عملیات بعدی کامل await می‌شود.'],
          ['Task چه نقشی دارد؟', 'coroutine را در event loop زمان‌بندی و چرخهٔ اجرای آن را مدیریت می‌کند.'],
          ['TaskGroup چه مزیتی نسبت به taskهای رهاشده دارد؟', 'چرخهٔ عمر taskهای فرزند را به محدوده‌ای مشخص محدود می‌کند و خطا/لغو را ساختاریافته‌تر مدیریت می‌کند.'],
          ['cancellation را چگونه cleanup می‌کنی؟', 'در finally یا except cleanup انجام می‌دهم و معمولاً CancelledError را دوباره بالا می‌فرستم.'],
          ['چرا semaphore مفید است؟', 'تعداد عملیات هم‌زمان را محدود می‌کند تا منابع یا سرویس مقصد اشباع نشوند.'],
          ['برای CPU-bound در CPython معمولی چه گزینه‌ای را بررسی می‌کنی؟', 'ProcessPoolExecutor یا multiprocessing؛ یا کتابخانهٔ native مناسب.'],
        ],
      },
      { kind: 'h', text: 'روبریک ۱۰۰ امتیازی' },
      {
        kind: 'table',
        headers: ['بخش', 'امتیاز'],
        rows: [
          ['تفکیک مفاهیم concurrency/parallelism', '10'],
          ['coroutine و event loop', '15'],
          ['اجرای concurrent صحیح', '15'],
          ['محدودیت هم‌زمانی', '10'],
          ['timeout و cancellation', '15'],
          ['انتخاب thread/process/async متناسب با مسئله', '15'],
          ['تست و مدیریت خطا', '10'],
          ['خوانایی و مستندسازی', '10'],
        ],
      },
      {
        kind: 'callout',
        tone: 'warning',
        title: 'حد قبولی',
        text:
          'حد قبولی پیشنهادی ۷۵ از ۱۰۰ است؛ مدیریت cancellation و timeout باید بدون نقص باشد. این نمره جایگزین تست واقعی رفتار async نیست.',
      },
      { kind: 'h', text: 'آزمون‌های فنی پیشنهادی' },
      {
        kind: 'list',
        items: [
          'coroutine بدون await شناسایی شود.',
          'دو sleep مستقل با gather هم‌پوشانی داشته باشند.',
          'سقف semaphore رعایت شود.',
          'timeout به خطای قابل مدیریت تبدیل شود.',
          'cancellation cleanup را اجرا کند و بلعیده نشود.',
          'خطای یک task در TaskGroup رفتار گروه را مطابق انتظار متوقف کند.',
          'blocking call در مسیر event loop وجود نداشته باشد.',
          'ترتیب نتایج با شناسهٔ ورودی حفظ شود.',
          'تعداد taskهای فعال از حد تعیین‌شده فراتر نرود.',
        ],
      },
    ],
  },
  perspectives: {
    beginner:
      'async def یک coroutine می‌سازد؛ تا آن را await نکنی اجرا نمی‌شود. gather و TaskGroup به چند کار اجازه می‌دهند در زمان انتظار یکدیگر پیش بروند.',
    intermediate:
      'برای I/O از asyncio و برای CPU-bound از process استفاده کن. تعداد taskها را با semaphore محدود کن، timeout بگذار و CancelledError را پس از cleanup دوباره بالا بفرست.',
    advanced:
      'مدل اجرا را بر اساس workload انتخاب کن، نه مد. lifecycle task، مرز cancellation، backpressure، timeout، retry idempotent و observability را با هم طراحی کن و رفتار را با تست‌های کنترل‌شده اثبات کن.',
  },
  examples: [
    {
      id: 'async-coroutine-run',
      title: 'coroutine با asyncio.run',
      code: `import asyncio

async def fetch_name():
    return "Python"

async def main():
    result = await fetch_name()
    print(result)

asyncio.run(main())`,
      expectedOutput: 'Python',
      editable: true,
    },
    {
      id: 'async-gather',
      title: 'هم‌پوشانی با gather',
      code: `import asyncio

async def work(name):
    await asyncio.sleep(0)
    return name

async def main():
    results = await asyncio.gather(work("A"), work("B"))
    print(results)

asyncio.run(main())`,
      expectedOutput: "['A', 'B']",
      editable: true,
    },
    {
      id: 'async-taskgroup',
      title: 'TaskGroup',
      code: `import asyncio

async def work(name):
    await asyncio.sleep(0)
    return name

async def main():
    async with asyncio.TaskGroup() as group:
        a = group.create_task(work("A"))
        b = group.create_task(work("B"))
    print(a.result(), b.result())

asyncio.run(main())`,
      expectedOutput: 'A B',
      editable: true,
    },
    {
      id: 'async-timeout',
      title: 'timeout',
      code: `import asyncio

async def main():
    try:
        async with asyncio.timeout(0.01):
            await asyncio.sleep(1)
    except TimeoutError:
        print("timeout")

asyncio.run(main())`,
      expectedOutput: 'timeout',
      editable: true,
    },
    {
      id: 'async-to-thread',
      title: 'انتقال blocking I/O به thread',
      code: `import asyncio
import time

def legacy_io():
    time.sleep(0.01)
    return "finished"

async def main():
    result = await asyncio.to_thread(legacy_io)
    print(result)

asyncio.run(main())`,
      expectedOutput: 'finished',
      editable: true,
    },
  ],
  exercises: [
    {
      id: 'async-mc-parallelism',
      type: 'multiple-choice',
      title: 'نمونهٔ parallelism',
      prompt: 'کدام مورد نمونهٔ parallelism است؟',
      options: [
        'یک coroutine هنگام انتظار شبکه کنترل را واگذار می‌کند.',
        'دو process روی دو هسته محاسبه می‌کنند.',
        'دو تابع به‌ترتیب اجرا می‌شوند.',
        'یک تابع async تعریف می‌شود.',
      ],
      correctIndex: 1,
      optionExplanations: [
        'نادرست: این concurrency است، نه لزوماً اجرای هم‌زمان روی چند هسته.',
        'درست: دو process مستقل روی دو هسته واقعاً هم‌زمان محاسبه می‌کنند.',
        'نادرست: اجرای ترتیبی parallelism نیست.',
        'نادرست: تعریف async به‌تنهایی اجرای هم‌زمان نمی‌سازد.',
      ],
      hints: ['parallelism به چند منبع پردازشی نیاز دارد.', 'processها حافظهٔ مستقل دارند.'],
      solution: 'دو process روی دو هسته محاسبه می‌کنند.',
      explanation: 'parallelism اجرای واقعی هم‌زمان روی منابع پردازشی متعدد است؛ دو process نمونهٔ روشنی است.',
    },
    {
      id: 'async-predict-gather',
      type: 'predict-output',
      title: 'خروجی gather',
      prompt: 'خروجی را دقیق بنویس.',
      code: `import asyncio

async def work(name):
    await asyncio.sleep(0)
    return name

async def main():
    results = await asyncio.gather(work("A"), work("B"))
    print(results)

asyncio.run(main())`,
      expectedOutput: "['A', 'B']",
      hints: ['gather نتیجه‌ها را به ترتیب ورودی برمی‌گرداند.', 'خروجی list است.'],
      solution: "['A', 'B']",
      explanation: 'gather نتیجه‌ها را به ترتیب ورودی برمی‌گرداند، نه لزوماً ترتیب اتمام.',
    },
    {
      id: 'async-short-blocking',
      type: 'short-answer',
      title: 'خطر time.sleep',
      prompt: 'چرا time.sleep داخل coroutine مشکل‌ساز است؟',
      acceptedAnswers: [BLOCKING_ANSWER, 'event loop را مسدود می‌کند', 'blocking'],
      hints: ['thread event loop را متوقف می‌کند.', 'از await asyncio.sleep استفاده کن.'],
      solution: BLOCKING_ANSWER,
      explanation:
        'time.sleep thread event loop را متوقف می‌کند و taskهای دیگر نمی‌توانند پیش بروند.',
    },
    {
      id: 'async-code-double',
      type: 'code',
      title: 'double_after_delay با gather',
      prompt:
        'تابع async double_after_delay بنویس که ورودی عددی بگیرد، یک ثانیه await کند و دو برابر آن را برگرداند. آن را برای سه ورودی با gather اجرا کن.',
      starterCode: `import asyncio


async def double_after_delay(value: int) -> int:
    pass


async def main():
    pass


asyncio.run(main())`,
      tests: `import asyncio
from time import perf_counter

async def check():
    started = perf_counter()
    results = await asyncio.gather(
        double_after_delay(2),
        double_after_delay(3),
        double_after_delay(4),
    )
    elapsed = perf_counter() - started
    assert results == [4, 6, 8], "results must preserve input order"
    assert elapsed < 2.5, "three one-second waits must overlap"

asyncio.run(check())`,
      hints: ['در بدنه از await asyncio.sleep(1) استفاده کن.', 'gather سه coroutine را هم‌زمان زمان‌بندی می‌کند.', 'نتیجه‌ها را به ترتیب ورودی برگردان.'],
      solution: `import asyncio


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


asyncio.run(main())`,
      expectedOutput: '[4, 6, 8]',
      explanation:
        'gather سه انتظار یک‌ثانیه‌ای را هم‌پوشانی می‌دهد و نتیجه‌ها را به ترتیب ورودی برمی‌گرداند.',
      independent: true,
    },
    {
      id: 'async-debug-await',
      type: 'debug',
      title: 'coroutine را اجرا کن',
      prompt: 'این کد coroutine را اجرا نمی‌کند. آن را اصلاح کن تا پیام در event loop ثبت شود.',
      starterCode: `import asyncio


async def greet(events):
    events.append("hello")


def main(events):
    greet(events)`,
      tests: `import asyncio

events = []
asyncio.run(main(events))
assert events == ["hello"], "main must await the coroutine"`,
      hints: ['main باید async باشد.', 'از await greet(events) استفاده کن.', 'نقطهٔ ورود را با asyncio.run اجرا کن.'],
      solution: `import asyncio


async def greet(events):
    events.append("hello")


async def main(events):
    await greet(events)`,
      explanation:
        'فراخوانی greet بدون await فقط coroutine object می‌سازد. main باید async باشد و coroutine را await کند.',
    },
    {
      id: 'async-short-cancel',
      type: 'short-answer',
      title: 'چرا CancelledError دوباره بالا می‌رود؟',
      prompt: 'چرا worker باید معمولاً پس از cleanup، CancelledError را دوباره بالا بفرستد؟',
      acceptedAnswers: [CANCEL_ANSWER, 'تا لغو را منتشر کند', 'لغو ساختاریافته'],
      hints: ['والد باید بداند task لغو شده است.', 'بلعیدن لغو، چرخهٔ عمر را مختل می‌کند.'],
      solution: CANCEL_ANSWER,
      explanation:
        'دوباره بالا فرستادن CancelledError به زمان‌بندی و والد اجازه می‌دهد لغو را تشخیص دهند و cleanup ساختاریافته بماند.',
    },
    {
      id: 'async-short-tools',
      type: 'short-answer',
      title: 'انتخاب ابزار',
      prompt:
        'برای دانلود هم‌زمان صدها صفحهٔ وب و برای فشرده‌سازی CPU-heavy یک مجموعه تصویر، چه ابزارهایی را بررسی می‌کنی؟',
      acceptedAnswers: [TOOL_ANSWER, 'async I/O', 'process pool', 'thread pool'],
      hints: ['دانلود I/O-bound است.', 'فشرده‌سازی CPU-bound است و GIL مهم می‌شود.'],
      solution: TOOL_ANSWER,
      explanation:
        'دانلود از async I/O یا thread pool و فشرده‌سازی از process pool یا کتابخانهٔ native آزادکنندهٔ GIL استفاده می‌کند.',
    },
    {
      id: 'async-code-services',
      type: 'code',
      title: 'بررسی محدود سرویس‌ها',
      prompt:
        'check_service و check_services را بساز: هر بررسی timeout جدا دارد، حداکثر limit بررسی هم‌زمان است، موفق/timeout/خطا از هم جدا می‌شوند و ترتیب نتیجه‌ها با ورودی حفظ می‌شود.',
      starterCode: `import asyncio


async def check_service(service, timeout):
    pass


async def check_services(services, limit=3, timeout=0.2):
    pass`,
      tests: `import asyncio
from time import perf_counter

async def scenario():
    services = [
        {"id": "a", "delay": 0.01},
        {"id": "b", "delay": 0.01},
        {"id": "slow", "delay": 0.2},
        {"id": "bad", "delay": 0.01, "error": "boom"},
    ]
    results = await check_services(services, limit=2, timeout=0.05)
    assert results == [
        {"id": "a", "status": "ok"},
        {"id": "b", "status": "ok"},
        {"id": "slow", "status": "timeout"},
        {"id": "bad", "status": "error"},
    ], "statuses and input order must be preserved"

    started = perf_counter()
    many = await check_services(
        [{"id": str(i), "delay": 0.1} for i in range(4)],
        limit=2,
        timeout=1,
    )
    elapsed = perf_counter() - started
    assert len(many) == 4
    assert all(item["status"] == "ok" for item in many)
    assert elapsed < 0.35, "semaphore must bound concurrency"

    duplicates = await check_services(
        [{"id": "same", "delay": 0}, {"id": "same", "delay": 0}],
        limit=2,
        timeout=1,
    )
    assert duplicates == [
        {"id": "same", "status": "ok"},
        {"id": "same", "status": "ok"},
    ]

    task = asyncio.create_task(
        check_services([{"id": "cancel", "delay": 1}], limit=1, timeout=2)
    )
    await asyncio.sleep(0.01)
    task.cancel()
    try:
        await task
    except asyncio.CancelledError:
        pass
    else:
        raise AssertionError("cancellation must propagate")

asyncio.run(scenario())`,
      hints: [
        'از asyncio.timeout برای هر بررسی استفاده کن.',
        'TimeoutError را به status timeout تبدیل کن.',
        'Semaphore را دور فراخوانی check_service بگذار.',
        'CancelledError را نگیر یا دوباره بالا بفرست.',
      ],
      solution: SERVICES_SOLUTION,
      explanation:
        'Semaphore سقف هم‌زمانی را حفظ می‌کند، timeout هر بررسی را محدود می‌کند، gather ترتیب ورودی را حفظ می‌کند و cancellation بدون بلعیدن منتشر می‌شود.',
      independent: true,
    },
  ],
  contentLocale: 'fa',
  analogy:
    'event loop مثل میز پذیرش یک رستوران است: کارمند منتظر غذا نمی‌ماند، سفارش را ثبت می‌کند و سراغ سفارش بعدی می‌رود. TaskGroup مثل بستن حساب یک میز است: تا همهٔ سفارش‌های آن میز تعیین تکلیف نشوند، پرونده بسته نمی‌شود.',
  keyTerms: [
    { term: 'concurrency', definition: 'پیش‌برد چند کار در یک بازهٔ زمانی مشترک، بدون الزام اجرای هم‌زمان روی چند هسته.' },
    { term: 'parallelism', definition: 'اجرای واقعی چند محاسبه در یک زمان روی منابع پردازشی متعدد.' },
    { term: 'coroutine', definition: 'تابع async که با await می‌تواند کنترل را به event loop واگذار کند.' },
    { term: 'event loop', definition: 'حلقه‌ای که coroutineها و taskها را زمان‌بندی و اجرا می‌کند.' },
    { term: 'TaskGroup', definition: 'مدیریت ساختاریافتهٔ گروهی از taskهای فرزند با انتظار و لغو مشخص.' },
    { term: 'cancellation', definition: 'درخواست توقف یک task که معمولاً با CancelledError منتشر می‌شود.' },
    { term: 'semaphore', definition: 'ابزار محدودکردن تعداد عملیات هم‌زمان.' },
  ],
  walkthrough: {
    description:
      'این تابع یک سرویس را با timeout بررسی می‌کند و نتیجه را به وضعیت قابل گزارش تبدیل می‌کند.',
    lines: [
      { code: 'async def check_service(service, timeout):', explanation: 'بررسی یک سرویس async است.' },
      { code: '    try:', explanation: 'خطاهای مورد انتظار در محدودهٔ کنترل‌شده مدیریت می‌شوند.' },
      { code: '        async with asyncio.timeout(timeout):', explanation: 'کل بررسی یک مهلت دارد.' },
      { code: '            await asyncio.sleep(service.get("delay", 0))', explanation: 'انتظار غیرمسدودکننده جایگزین I/O واقعی است.' },
      { code: '            if service.get("error"):', explanation: 'خطای کنترل‌شده برای تست شبیه‌سازی می‌شود.' },
      { code: '                raise RuntimeError(service["error"])', explanation: 'خطا بالا می‌رود تا به status error تبدیل شود.' },
      { code: '            return {"id": service["id"], "status": "ok"}', explanation: 'شناسه و وضعیت موفق حفظ می‌شوند.' },
      { code: '    except TimeoutError:', explanation: 'مهلت تمام‌شده به وضعیت timeout تبدیل می‌شود.' },
      { code: '        return {"id": service["id"], "status": "timeout"}', explanation: 'نتیجهٔ timeout قابل گزارش است.' },
      { code: '    except RuntimeError:', explanation: 'خطای مورد انتظار سرویس جدا می‌شود.' },
      { code: '        return {"id": service["id"], "status": "error"}', explanation: 'خطا به نتیجهٔ ساختاریافته تبدیل می‌شود.' },
    ],
  },
  commonMistakes: [
    { mistake: 'صدا زدن coroutine و فراموش‌کردن await یا زمان‌بندی آن.', fix: 'coroutine را await کن یا با create_task/gather/TaskGroup زمان‌بندی کن.' },
    { mistake: 'تصور اینکه هر تابع async خودکار concurrent است.', fix: 'انتظارها باید هم‌پوشانی داده شوند؛ await ترتیبی این کار را نمی‌کند.' },
    { mistake: 'استفاده از time.sleep یا درخواست شبکهٔ blocking داخل event loop.', fix: 'از await asyncio.sleep یا asyncio.to_thread استفاده کن.' },
    { mistake: 'ساخت تعداد نامحدود task.', fix: 'با semaphore یا worker pool سقف هم‌زمانی بگذار.' },
    { mistake: 'لغو task بدون انتظار برای پایان و cleanup.', fix: 'task را cancel کن و منتظر پایانش بمان.' },
    { mistake: 'بلعیدن CancelledError.', fix: 'cleanup را انجام بده و لغو را دوباره بالا بفرست.' },
    { mistake: 'استفاده از async برای CPU-bound بدون واگذاری واقعی.', fix: 'process pool یا کتابخانهٔ native را بررسی کن.' },
    { mistake: 'فرض اینکه ترتیب اتمام taskها برابر ترتیب شروع است.', fix: 'نتیجه‌ها را با شناسه یا ترتیب ورودی به هم وصل کن.' },
  ],
  recap: [
    'concurrency هم‌پوشانی زمانی است؛ parallelism اجرای هم‌زمان روی چند منبع پردازشی.',
    'asyncio برای I/O-bound مناسب است و CPU-bound به process یا native نیاز دارد.',
    'فراخوانی coroutine بدون await آن را اجرا نمی‌کند.',
    'gather نتیجه‌ها را به ترتیب ورودی برمی‌گرداند.',
    'TaskGroup چرخهٔ عمر و خطای taskهای فرزند را ساختاریافته می‌کند.',
    'semaphore سقف هم‌زمانی را حفظ می‌کند.',
    'timeout و cancellation بخشی از قرارداد چرخهٔ عمر task هستند.',
    'blocking call در event loop بقیهٔ کارها را متوقف می‌کند.',
  ],
  nextSteps: [
    'نسخهٔ ترتیبی و هم‌زمان بررسی سرویس‌ها را از نظر زمان مقایسه کن.',
    'یک timeout واقعی و یک cancellation با cleanup بساز.',
    'برای دانلود و فشرده‌سازی، انتخاب async/thread/process را با دلیل مستند کن.',
  ],
  references: [
    { title: 'asyncio', url: 'https://docs.python.org/3/library/asyncio.html', note: 'مرجع رسمی async I/O و event loop.' },
    { title: 'Coroutines and Tasks', url: 'https://docs.python.org/3/library/asyncio-task.html', note: 'Task، gather، TaskGroup و timeout.' },
    { title: 'asyncio synchronization primitives', url: 'https://docs.python.org/3/library/asyncio-sync.html', note: 'Semaphore و هماهنگی.' },
    { title: 'threading', url: 'https://docs.python.org/3/library/threading.html', note: 'Thread و lock.' },
    { title: 'multiprocessing', url: 'https://docs.python.org/3/library/multiprocessing.html', note: 'Process و parallelism.' },
    { title: 'concurrent.futures', url: 'https://docs.python.org/3/library/concurrent.futures.html', note: 'Executorهای thread/process.' },
    { title: 'PEP 654 — Exception Groups', url: 'https://peps.python.org/pep-0654/', note: 'ExceptionGroup و except*.' },
  ],
};
