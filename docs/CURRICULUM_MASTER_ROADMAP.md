# PYTHON BRICKS — نقشهٔ جامع برنامهٔ درسی

> این سند نقشهٔ مرجع محتوای آموزشی است؛ وجود یک عنوان در این نقشه به‌معنای تألیف یا پیاده‌سازی آن درس در سایت نیست. وضعیت هر درس باید بر اساس فایل محتوای واقعی و اتصال آن به curriculum به‌روزرسانی شود.

## فلسفه و استاندارد دوره
هدف، تربیت برنامه‌نویسی است که بتواند مسئله را صورت‌بندی کند، راه‌حل را طراحی کند، کد قابل‌خواندن و قابل‌نگهداری بنویسد، تست و اشکال‌زدایی کند، از ابزارهای توسعه استفاده کند و نرم‌افزار قابل‌استقرار بسازد. یادگیری صرفاً با تماشای مثال یا حفظ syntax کامل نمی‌شود.

هر درس باید داشته باشد:
1. پیش‌نیاز و هدف‌های قابل سنجش.
2. توضیح مفهومی و مدل ذهنی، نه فقط فهرست دستورها.
3. مثال قدم‌به‌قدم با خروجی و تحلیل.
4. خطاهای رایج، edge case و نکات طراحی.
5. مرحله‌های فهمیدن، تحلیل، ساختن و اثبات.
6. تمرین‌های متنوع: پیش‌بینی خروجی، توضیح، کدنویسی، دیباگ و طراحی.
7. پاسخ تشریحی و روبریک نمره‌دهی.
8. آزمون‌های قابل اجرا و معیار قبولی.
9. پروژه یا پیوند روشن به پروژهٔ نهایی.
10. منابع رسمی و یادداشت نسخهٔ پایتون.

## کتاب ۱ — مبانی تفکر محاسباتی و شروع برنامه‌نویسی
- حل مسئله، تجزیه، انتزاع، الگوریتم، شبه‌کد و فلوچارت
- محیط اجرا، مفسر، فایل اسکریپت، REPL، خط فرمان
- متغیر، نام‌گذاری، مقدار و نوع
- عدد، رشته، بولین، None
- عملگرها، تقدم، تبدیل نوع
- ورودی و خروجی، قالب‌بندی رشته
- شرط، منطق بولی، truthiness
- حلقهٔ while و for، range، break، continue
- خطاهای نحوی و زمان اجرا، خواندن traceback
- توابع پایه، پارامتر، مقدار بازگشتی
- پروژه: برنامهٔ تعاملی مدیریت هزینهٔ روزانه

## کتاب ۲ — ساختمان داده‌ها و تسلط بر زبان
- رشته‌ها و عملیات متنی، slicing و متدها
- list، tuple، set، dict و انتخاب ساختار مناسب
- mutability، identity، equality، aliasing و کپی
- comprehensionها و generator expression
- unpacking، enumerate، zip، sorted، key
- توابع پیشرفته: scope، closure، lambda، توابع مرتبه‌بالا
- ماژول، import، package، ساختار پروژه
- فایل‌های متنی، CSV، JSON و pathlib
- استثناها، raise، try/except/else/finally و exception سفارشی
- تاریخ و زمان، اعداد اعشاری و دقت
- پروژه: تحلیل‌گر دادهٔ فایل‌های CSV/JSON

## کتاب ۳ — برنامه‌نویسی شیءگرا و طراحی مدل
- کلاس، نمونه، attribute و method
- وضعیت و رفتار، invariant و اعتبارسنجی
- encapsulation و property
- classmethod، staticmethod و attributeهای کلاس
- composition، delegation و dependency injection
- inheritance، overriding، super و MRO
- polymorphism، ABC و protocol
- اصول SOLID با مثال و نقد trade-offها
- مدل دادهٔ پایتون: repr، str، equality، hash، iteration و context protocol
- dataclass، field، frozen، slots و اعتبارسنجی
- طراحی API شیءگرا، coupling و cohesion
- پروژه: سامانهٔ مدیریت کتابخانه یا فروشگاه با مدل دامنه

## کتاب ۴ — پایتون پیشرفته و مدل اجرای زبان
- iterator و iterable، generator و yield
- generator delegation و yield from
- decorator، closure و functools
- context manager و contextlib
- descriptor و property عمیق‌تر
- typing، generic، Protocol، TypedDict و type narrowing
- annotation و introspection
- کار با حافظه، reference، garbage collection و چرخه‌ها
- concurrency: thread، process و محدودیت GIL
- async/await، coroutine، task، cancellation و async context
- performance، profiling، caching و بهینه‌سازی سنجیده
- پروژه: پردازش جریانی داده و سرویس asynchronous

## کتاب ۵ — مهندسی نرم‌افزار و ابزارهای توسعه
- Git: commit، branch، merge، rebase، conflict و workflow
- خط فرمان، محیط مجازی و مدیریت وابستگی
- pip، pyproject.toml، lockfile و نسخه‌بندی
- قالب‌بندی، lint، static analysis و type checking
- طراحی ساختار پوشه‌ها و مرزبندی ماژول‌ها
- logging، configuration و مدیریت secrets
- debugging، debugger، breakpoint و تحلیل traceback
- مستندسازی، docstring، README و API docs
- code review، refactoring، clean code و technical debt
- طراحی قرارداد، backward compatibility و semantic versioning
- پروژه: تبدیل یک اسکریپت به بستهٔ قابل نگهداری

## کتاب ۶ — تست، کیفیت و قابلیت اطمینان
- unit، integration، end-to-end و acceptance testing
- pytest، fixture، parametrization و monkeypatch
- تست exception، edge case و property-based thinking
- mock و fake؛ چه زمانی mock نکنیم
- coverage و محدودیت آن
- تست مبتنی بر property و fuzzing مقدماتی
- تست عملکرد و regression
- طراحی testable code و dependency seams
- CI، pipeline و quality gates
- پروژه: افزودن suite کامل تست به برنامهٔ قبلی

## کتاب ۷ — الگوریتم و ساختمان داده برای حل مسئله
- پیچیدگی زمانی و فضایی، Big-O و تحلیل عملی
- جست‌وجو و مرتب‌سازی
- stack، queue، deque و linked concepts
- hash table و collision
- recursion و backtracking
- درخت، heap و priority queue
- graph، BFS، DFS و shortest path
- greedy، divide and conquer و dynamic programming
- انتخاب الگوریتم با توجه به محدودیت داده
- پروژه: حل و تحلیل مجموعه‌ای از مسائل الگوریتمی

## کتاب ۸ — داده، شبکه و پایگاه داده
- مدل‌سازی داده و نرمال‌سازی رابطه‌ای
- SQL: SELECT، JOIN، GROUP BY، subquery و index
- تراکنش، ACID، isolation و migration
- کار با SQLite و سپس یک پایگاه دادهٔ server
- HTTP، DNS، TCP/IP و TLS در حد کاربرد توسعه‌دهنده
- JSON، REST، status code، pagination و idempotency
- کلاینت HTTP، timeout، retry و rate limit
- serialization، validation و schema
- caching و صف پیام در سطح مقدماتی
- پروژه: برنامهٔ داده‌محور با API و پایگاه داده

## کتاب ۹ — توسعهٔ وب و سرویس‌های کاربردی با پایتون
- معماری وب و چرخهٔ درخواست/پاسخ
- انتخاب یک چارچوب وب و شناخت routing، middleware و lifecycle
- طراحی REST API و قرارداد خطا
- authentication، authorization، session و password hashing
- ORM، migration و مدیریت تراکنش
- background jobs و scheduled tasks
- upload/download و پردازش فایل امن
- امنیت وب: injection، XSS، CSRF، SSRF و secrets
- observability: log، metric، trace و health check
- پروژه: سرویس واقعی با API، کاربران، تست و مستندات

## کتاب ۱۰ — استقرار، امنیت و پروژهٔ نهایی
- Linux و فرایندها، environment variables و permissions
- packaging و اجرای production
- Docker و مفاهیم container
- reverse proxy، HTTPS و دامنه
- CI/CD، release و rollback
- monitoring، backup و disaster recovery
- threat modeling، least privilege و مدیریت آسیب‌پذیری
- performance و load testing
- معماری لایه‌ای، modular monolith و شناخت microservices
- پروژهٔ نهایی: تحلیل نیاز، طراحی، پیاده‌سازی، تست، مستندسازی، استقرار و نگهداری

## شاخه‌های تخصصی پس از هستهٔ اصلی
این شاخه‌ها نباید با هستهٔ پایتون قاطی شوند؛ هرکدام مسیر جداگانه با پیش‌نیاز مشخص می‌خواهند:
- تحلیل داده و علم داده: NumPy، pandas، visualization و آمار
- یادگیری ماشین و هوش مصنوعی: جبر خطی، احتمال، ارزیابی مدل و MLOps
- اتوماسیون و ابزارسازی: سیستم‌عامل، مرورگر، پردازش فایل و job scheduling
- توسعهٔ دسکتاپ: GUI، event loop و بسته‌بندی
- توسعهٔ موبایل: معماری موبایل و اتصال به backend
- امنیت نرم‌افزار: secure coding، تحلیل آسیب‌پذیری و دفاع
- سیستم‌ها و کارایی: شبکه، پردازش موازی، native extensions

## دروازه‌های مهارتی
- دروازهٔ ۱: حل مسئله و نوشتن برنامه‌های کوچک بدون کپی‌کردن.
- دروازهٔ ۲: انتخاب درست ساختار داده و طراحی توابع و ماژول‌ها.
- دروازهٔ ۳: طراحی مدل شیءگرا با مرزهای روشن.
- دروازهٔ ۴: استفادهٔ سنجیده از قابلیت‌های پیشرفتهٔ زبان.
- دروازهٔ ۵: Git، محیط، وابستگی و ابزارهای کیفیت.
- دروازهٔ ۶: تست و دیباگ مستقل.
- دروازهٔ ۷: تحلیل الگوریتم و داده.
- دروازهٔ ۸: ساخت API داده‌محور.
- دروازهٔ ۹: ساخت سرویس امن و قابل نگهداری.
- دروازهٔ ۱۰: تحویل پروژهٔ production-ready با مستندات و استقرار.

## معیار فارغ‌التحصیلی
دانشجو باید بدون راهنمایی خط‌به‌خط:
- مسئله و نیازمندی را دقیق بنویسد.
- طراحی و trade-off را توضیح دهد.
- کد ماژولار و قابل‌خواندن بنویسد.
- تست‌های معنادار و edge case بسازد.
- با Git کار کند و تغییرات را بازبینی کند.
- خطا را از روی شواهد ریشه‌یابی کند.
- داده و API را امن مدیریت کند.
- پروژه را مستند، بسته‌بندی و مستقر کند.
- تصمیم‌های فنی و محدودیت‌ها را شفاف گزارش دهد.

## قواعد صداقت محتوا
- عنوان در roadmap، درس تألیف‌شده محسوب نمی‌شود.
- فایل Markdown تألیف‌شده، به‌معنای ادغام در سایت نیست.
- ادغام در سایت، به‌معنای تست کامل در مرورگر نیست.
- تست unit، به‌معنای آزمون همهٔ مسیرهای واقعی نیست.
- درصد تکمیل فقط با inventory قابل‌ردیابی درس‌ها و معیار پذیرش محاسبه شود.
