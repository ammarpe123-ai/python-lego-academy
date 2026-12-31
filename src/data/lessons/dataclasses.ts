import type { Lesson } from '../../types';

const TOTAL_PROPERTY_ANSWER =
  'اگر هم فهرست و هم جمع ذخیره‌شده نگهداری شوند، ممکن است پس از تغییر یا حذف ردیف‌ها ناسازگار شوند. محاسبه از منبع اصلی داده، احتمال وضعیت ناسازگار را کم می‌کند؛ اگر عملکرد در مقیاس بزرگ به cache نیاز داشته باشد، invalidation آن باید صریح و تست‌شده باشد.';

const TEMPERATURE_SOLUTION = `from dataclasses import dataclass


@dataclass(frozen=True)
class Temperature:
    value: float
    unit: str

    def __post_init__(self):
        if self.unit not in {"C", "F"}:
            raise ValueError("unit must be C or F")

    @property
    def celsius(self):
        if self.unit == "C":
            return self.value
        return (self.value - 32) * 5 / 9`;

export const designingWithDataclassesLesson: Lesson = {
  id: 'designing-with-dataclasses',
  bookId: 'object-oriented-python',
  chapterId: 'designing-with-dataclasses',
  number: 4,
  title: 'طراحی با Dataclass: داده را روشن، معتبر و قابل اعتماد مدل کن',
  summary:
    'داده را با dataclass روشن و معتبر مدل کن: default_factory، __post_init__، InitVar، frozen، order، field و مرزهای دامنه را آگاهانه انتخاب کن.',
  level: 'intermediate',
  durationMinutes: 75,
  objectives: [
    'تشخیص بده چه زمانی یک کلاس عمدتاً برای نگهداری داده است و dataclass انتخاب مناسبی است.',
    'تفاوت field(default_factory=...) با مقدار پیش‌فرض قابل‌تغییر را توضیح بده.',
    'از frozen=True برای مدل‌کردن شیء مقدار تغییرناپذیر استفاده کن و محدودیت آن را بفهم.',
    'اعتبارسنجی ورودی را در مرز ساخت شیء انجام بده.',
    'بین __post_init__، InitVar، slots=True و kw_only=True انتخاب آگاهانه داشته باش.',
    'مدل داده را از منطق کسب‌وکار و ورودی/خروجی جدا نگه دار.',
    'یک مدل دامنه را با تست‌های مرزی و برابری بررسی کن.',
  ],
  prerequisites: ['python-data-model'],
  skills: ['دیتاکلاس', 'شیء مقدار', 'اعتبارسنجی', 'default_factory', 'مدل دامنه'],
  stages: {
    understand: [
      {
        kind: 'p',
        text:
          'بسیاری از کلاس‌ها در اصل فقط داده را نگه می‌دارند. مثلاً یک نقطهٔ دوبعدی، یک بازهٔ زمانی، یک سفارش یا تنظیمات یک برنامه. اگر برای هرکدام کلاس معمولی بسازیم، ممکن است بارها کد تکراری بنویسیم: سازنده، نمایش متنی، مقایسهٔ مقدارها و گاهی هش.',
      },
      {
        kind: 'code',
        code: `class Point:
    def __init__(self, x, y):
        self.x = x
        self.y = y

    def __repr__(self):
        return f"Point(x={self.x!r}, y={self.y!r})"

    def __eq__(self, other):
        if not isinstance(other, Point):
            return NotImplemented
        return self.x == other.x and self.y == other.y`,
      },
      {
        kind: 'p',
        text:
          'این کد درست است، اما بخش زیادی از آن زیرساخت نگهداری داده است. dataclass می‌تواند این رفتارهای تکراری را بر اساس فیلدهای تعریف‌شده تولید کند:',
      },
      {
        kind: 'code',
        code: `from dataclasses import dataclass

@dataclass
class Point:
    x: float
    y: float


first = Point(2, 3)
second = Point(2, 3)
print(first)
print(first == second)`,
      },
      { kind: 'output', text: 'Point(x=2, y=3)\nTrue' },
      {
        kind: 'p',
        text:
          'دکوراتور @dataclass کلاس را جادویی نمی‌کند؛ بر اساس فیلدهایی که با annotation تعریف شده‌اند، متدهایی مانند __init__، __repr__ و __eq__ را تولید می‌کند (با توجه به تنظیمات). annotationها به‌تنهایی در پایتون معمولاً نوع را در زمان اجرا enforce نمی‌کنند.',
      },
      {
        kind: 'callout',
        tone: 'tip',
        title: 'قاعدهٔ انتخاب',
        text:
          'اگر کلاس عمدتاً یک رکورد داده است، dataclass را بررسی کن. اگر کلاس رفتار پیچیده، چرخهٔ عمر یا قواعد ساختاری غیرمعمول دارد، کلاس معمولی ممکن است روشن‌تر باشد.',
      },
      { kind: 'h', text: 'فیلدها و مقدارهای پیش‌فرض' },
      {
        kind: 'code',
        code: `from dataclasses import dataclass

@dataclass
class User:
    username: str
    active: bool = True


user = User("sara")
print(user.username)
print(user.active)`,
      },
      { kind: 'output', text: 'sara\nTrue' },
      {
        kind: 'p',
        text:
          'فیلدهای بدون مقدار پیش‌فرض باید پیش از فیلدهای دارای مقدار پیش‌فرض بیایند. این محدودیت شبیه ترتیب پارامترهای معمولی تابع است.',
      },
      {
        kind: 'p',
        text:
          'این الگو اشتباه است: members: list[str] = []. چون فهرست قابل تغییر است و اگر چند نمونه آن را مشترک ببینند، تغییر یک نمونه می‌تواند روی نمونهٔ دیگر اثر بگذارد. dataclassهای استاندارد برای مقدار پیش‌فرض mutable معمولاً خطا می‌دهند تا این اشتباه رخ ندهد.',
      },
      {
        kind: 'code',
        code: `from dataclasses import dataclass, field

@dataclass
class Team:
    name: str
    members: list[str] = field(default_factory=list)


first = Team("A")
second = Team("B")
first.members.append("Nima")
print(first.members)
print(second.members)`,
      },
      { kind: 'output', text: "['Nima']\n[]" },
      {
        kind: 'p',
        text:
          'تابع default_factory برای هر نمونه یک فهرست تازه می‌سازد. از نوشتن field(default_factory=list) به‌جای members=[] استفاده کن.',
      },
      { kind: 'h', text: 'اعتبارسنجی: annotation ضمانت نیست' },
      {
        kind: 'p',
        text:
          'تعریف price: float به این معنا نیست که پایتون جلوی Product("cheap") را می‌گیرد. annotation ابزار مستندسازی، تحلیل ایستا و ابزارهای توسعه است؛ برای اعتبارسنجی زمان اجرا باید قاعده بنویسی یا از کتابخانهٔ مناسب استفاده کنی.',
      },
      {
        kind: 'code',
        code: `from dataclasses import dataclass

@dataclass
class Product:
    name: str
    price_cents: int

    def __post_init__(self):
        if not isinstance(self.name, str) or not self.name.strip():
            raise ValueError("name cannot be empty")
        if not isinstance(self.price_cents, int):
            raise TypeError("price_cents must be an integer")
        if self.price_cents < 0:
            raise ValueError("price cannot be negative")


keyboard = Product("Keyboard", 2500)
print(keyboard)`,
      },
      {
        kind: 'p',
        text:
          'در این مدل پول را با عدد صحیح در واحد کوچک‌تر (مثلاً سنت) نگه می‌داریم تا خطای گردکردن float وارد محاسبات مالی نشود.',
      },
      {
        kind: 'list',
        items: [
          'ورودی کاربر یا فایل: در مرز ورود داده، پیام خطای قابل فهم تولید کن.',
          'مدل دامنه: قواعدی را نگه دارد که همیشه باید برای آن شیء درست باشند.',
          'منطق کسب‌وکار: قواعدی که به چند شیء یا وضعیت بیرونی وابسته‌اند، معمولاً در سرویس/تابع دامنه قرار می‌گیرند.',
        ],
      },
      {
        kind: 'p',
        text: 'هر قاعده را در یک جا نگه دار؛ اعتبارسنجی تکراری و متناقض نساز.',
      },
      { kind: 'h', text: '__post_init__ و InitVar' },
      {
        kind: 'p',
        text:
          '__post_init__ پس از سازندهٔ تولیدشده اجرا می‌شود. برای اعتبارسنجی یا محاسبهٔ فیلدهای وابسته مفید است. گاهی ورودی‌ای فقط برای ساخت شیء لازم است و نباید بخشی از وضعیت نهایی آن بماند. برای این حالت InitVar داریم:',
      },
      {
        kind: 'code',
        code: `from dataclasses import dataclass, InitVar, field

@dataclass
class Account:
    username: str
    raw_password: InitVar[str]
    password_length: int = field(init=False)

    def __post_init__(self, raw_password):
        if len(raw_password) < 8:
            raise ValueError("password is too short")
        self.password_length = len(raw_password)


account = Account("sara", "long-password")
print(account.username)
print(account.password_length)
print(hasattr(account, "raw_password"))`,
      },
      { kind: 'output', text: 'sara\n13\nFalse' },
      {
        kind: 'p',
        text:
          'این مثال فقط برای فهم مکانیزم است؛ در برنامهٔ واقعی رمز عبور خام را ذخیره یا چاپ نکن. احراز هویت نیازمند هش امن با الگوریتم مناسب و سیاست‌های امنیتی جداگانه است.',
      },
      { kind: 'h', text: 'شیء مقدار و frozen=True' },
      {
        kind: 'p',
        text:
          'بعضی مدل‌ها بهتر است پس از ساخته‌شدن تغییر نکنند؛ مثلاً مختصات، شناسهٔ سفارش یا مبلغ یک تراکنش ثبت‌شده. برای چنین مدل‌هایی می‌توان از frozen=True استفاده کرد:',
      },
      {
        kind: 'code',
        code: `from dataclasses import dataclass

@dataclass(frozen=True)
class Coordinate:
    latitude: float
    longitude: float


point = Coordinate(29.5, 60.8)
print(point)
# point.latitude = 30  # raises FrozenInstanceError`,
      },
      { kind: 'output', text: 'Coordinate(latitude=29.5, longitude=60.8)' },
      {
        kind: 'p',
        text:
          'این ویژگی جلوی انتساب معمول به فیلدها را می‌گیرد، اما تغییرناپذیری عمیق (deep immutability) تضمین نمی‌کند. اگر یک فهرست قابل تغییر داخل شیء frozen باشد، محتویات همان فهرست ممکن است همچنان تغییر کند. برای مدل مقدار، نوع‌های تغییرناپذیر مثل tuple، str، int و Decimal را ترجیح بده.',
      },
      {
        kind: 'p',
        text:
          'Dataclassهای frozen در شرایط مناسب می‌توانند hash تولید کنند، اما hashability را کورکورانه فرض نکن؛ فیلدهای مشارکت‌کننده در hash باید خودشان قابل هش باشند.',
      },
      { kind: 'h', text: 'مقایسه و ترتیب' },
      {
        kind: 'code',
        code: `from dataclasses import dataclass

@dataclass(order=True)
class Version:
    major: int
    minor: int
    patch: int


print(Version(2, 1, 0) < Version(2, 2, 0))`,
      },
      { kind: 'output', text: 'True' },
      {
        kind: 'p',
        text:
          'خروجی True است؛ مقایسه ابتدا major، سپس minor و بعد patch را بررسی می‌کند. اما آیا ترتیب فیلدها واقعاً همان ترتیب معنایی دامنه است؟ برای مدل‌هایی که ترتیب طبیعی ندارند، order=True نگذار. مثلاً مقایسهٔ دو کاربر با ترتیب نام و سن لزوماً معنای کاربردی ندارد.',
      },
      { kind: 'h', text: 'field: کنترل رفتار هر ویژگی' },
      {
        kind: 'list',
        items: [
          'default_factory: سازندهٔ مقدار پیش‌فرض تازه برای هر نمونه.',
          'repr=False: فیلد در نمایش repr نیاید.',
          'compare=False: فیلد در مقایسهٔ برابری/ترتیب مشارکت نکند.',
          'init=False: در پارامترهای سازندهٔ تولیدشده نباشد.',
          'kw_only=True: فقط با نام آرگومان مقدار بگیرد.',
        ],
      },
      {
        kind: 'code',
        code: `from dataclasses import dataclass, field

@dataclass
class Job:
    name: str
    internal_token: str = field(repr=False, compare=False)
    tags: list[str] = field(default_factory=list)


first = Job("build", "secret-a")
second = Job("build", "secret-b")
print(first == second)
print(first)`,
      },
      { kind: 'output', text: "True\nJob(name='build', tags=[])" },
      {
        kind: 'p',
        text:
          'این مثال نشان می‌دهد repr و equality می‌توانند سیاست جداگانه داشته باشند. با این حال repr=False جایگزین مدیریت امن اسرار نیست؛ اسرار را تا جای ممکن اصلاً در مدل‌هایی که نمایش/لاگ می‌شوند نگه ندار.',
      },
      { kind: 'h', text: 'slots و kw_only' },
      {
        kind: 'p',
        text:
          'slots=True در نسخه‌های جدید پایتون به dataclass اجازه می‌دهد از __slots__ استفاده کند و معمولاً از ساخت دیکشنری ویژگی معمول برای هر نمونه جلوگیری کند. این گزینه می‌تواند حافظه را کاهش دهد و از افزودن تصادفی ویژگی‌ها جلوگیری کند؛ اما محدودیت‌هایی برای ارث‌بری، پویایی ویژگی‌ها و برخی ابزارها ایجاد می‌کند. قبل از استفاده، رفتار نسخهٔ پایتون هدف و سازگاری کلاس را تست کن.',
      },
      {
        kind: 'code',
        code: `from dataclasses import dataclass

@dataclass(kw_only=True)
class ConnectionConfig:
    host: str
    port: int = 443
    use_tls: bool = True


config = ConnectionConfig(host="example.com", port=8443)
print(config)`,
      },
      { kind: 'output', text: "ConnectionConfig(host='example.com', port=8443, use_tls=True)" },
      {
        kind: 'p',
        text:
          'آرگومان‌های نام‌دار خوانایی فراخوانی را بالا می‌برند و جلوی اشتباه گرفتن دو مقدار هم‌نوع را می‌گیرند.',
      },
    ],
    analyze: [
      { kind: 'h', text: 'dataclass جای همهٔ کلاس‌ها را نمی‌گیرد' },
      {
        kind: 'p',
        text:
          'از dataclass استفاده نکن فقط چون مد روز است. چند پرسش راهنما:',
      },
      {
        kind: 'list',
        ordered: true,
        items: [
          'آیا این کلاس عمدتاً داده را نگه می‌دارد؟',
          'آیا برابری بر اساس مقدار فیلدها معنی دارد؟',
          'آیا سازندهٔ تولیدشده با قواعد دامنه سازگار است؟',
          'آیا تغییرپذیری فیلدها روشن است؟',
          'آیا متدهای تولیدشده رفتار قابل انتظار دارند؟',
        ],
      },
      {
        kind: 'p',
        text:
          'اگر کلاس مسئول هماهنگی چند سرویس، مدیریت اتصال، اجرای workflow یا تغییر وضعیت پیچیده است، شاید یک کلاس معمولی با سازنده و متدهای صریح بهتر باشد. dataclass را برای مدل داده نگه دار و منطق پیچیده را به سرویس‌ها/توابعی با مسئولیت روشن منتقل کن.',
      },
      { kind: 'h', text: 'آزمایشگاه: مدل سفارش' },
      {
        kind: 'code',
        code: `from dataclasses import dataclass, field

@dataclass(frozen=True)
class OrderLine:
    sku: str
    quantity: int
    unit_price_cents: int

    def __post_init__(self):
        if not self.sku.strip():
            raise ValueError("sku is required")
        if self.quantity <= 0:
            raise ValueError("quantity must be positive")
        if self.unit_price_cents < 0:
            raise ValueError("unit price cannot be negative")

    @property
    def total_cents(self):
        return self.quantity * self.unit_price_cents


@dataclass
class Order:
    order_id: str
    lines: list[OrderLine] = field(default_factory=list)

    def add_line(self, line):
        if not isinstance(line, OrderLine):
            raise TypeError("line must be an OrderLine")
        self.lines.append(line)

    @property
    def total_cents(self):
        return sum(line.total_cents for line in self.lines)


order = Order("ORD-100")
order.add_line(OrderLine("KB-1", 2, 2500))
order.add_line(OrderLine("MS-2", 1, 1200))
print(order.total_cents)`,
      },
      { kind: 'output', text: '6200' },
      {
        kind: 'list',
        items: [
          'OrderLine یک شیء مقدار است؛ پس frozen انتخاب مناسبی است.',
          'Order یک موجودیت دارای مجموعه‌ای از ردیف‌هاست که در طول عمر سفارش می‌تواند تغییر کند.',
          'default_factory=list مانع اشتراک ناخواستهٔ فهرست بین سفارش‌ها می‌شود.',
          'total_cents دادهٔ ذخیره‌شدهٔ تکراری نیست؛ از خطوط سفارش محاسبه می‌شود، پس property مناسب است.',
          'اعتبارسنجی در OrderLine تضمین می‌کند هر ردیف معتبر ساخته شود.',
        ],
      },
    ],
    build: [
      {
        kind: 'p',
        text: 'یک سامانهٔ سبد خرید با dataclass بساز.',
      },
      { kind: 'h', text: 'مدل‌ها' },
      {
        kind: 'list',
        items: [
          'CartItem: فیلدهای sku: str، quantity: int و unit_price_cents: int.',
          'sku نباید خالی باشد.',
          'quantity باید عدد صحیح مثبت باشد؛ bool را به‌عنوان عدد صحیح قبول نکن.',
          'قیمت باید عدد صحیح نامنفی باشد؛ bool را قبول نکن.',
          'مدل باید frozen باشد.',
          'property به نام total_cents مقدار quantity × unit_price_cents را برگرداند.',
          'ShoppingCart: فهرست items با default_factory مستقل.',
          'متد add(item) فقط CartItem بپذیرد.',
          'property به نام total_cents مجموع کل را بدهد.',
          'متد item_count() تعداد واحدها را جمع بزند، نه تعداد ردیف‌ها.',
        ],
      },
      {
        kind: 'code',
        caption: 'کد اولیه',
        code: `from dataclasses import dataclass, field

@dataclass(frozen=True)
class CartItem:
    sku: str
    quantity: int
    unit_price_cents: int

    def __post_init__(self):
        pass

    @property
    def total_cents(self):
        pass


@dataclass
class ShoppingCart:
    items: list[CartItem] = field(default_factory=list)

    def add(self, item):
        pass

    @property
    def total_cents(self):
        pass

    def item_count(self):
        pass`,
      },
      { kind: 'h', text: 'تست‌های پذیرش آشکار' },
      {
        kind: 'code',
        code: `first = ShoppingCart()
second = ShoppingCart()
first.add(CartItem("A-1", 2, 500))
first.add(CartItem("B-2", 1, 1200))
assert first.total_cents == 2200
assert first.item_count() == 3
assert second.total_cents == 0
assert second.item_count() == 0
assert CartItem("A-1", 2, 500).total_cents == 1000

try:
    CartItem(" ", 1, 500)
except ValueError:
    pass
else:
    raise AssertionError("blank sku must fail")

try:
    CartItem("A-1", True, 500)
except TypeError:
    pass
else:
    raise AssertionError("bool quantity must fail")

try:
    first.add("not an item")
except TypeError:
    pass
else:
    raise AssertionError("wrong item type must fail")`,
      },
      {
        kind: 'callout',
        tone: 'tip',
        title: 'مرز اعتبارسنجی',
        text:
          'CartItem یک شیء مقدار است: اعتبارسنجی در __post_init__ و تغییرناپذیری با frozen. ShoppingCart فقط CartItem معتبر را می‌پذیرد و total را از فهرست محاسبه می‌کند.',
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
          ['پیاده‌سازی CartItem و ShoppingCart و تست‌های آشکار', '35'],
          ['تحلیل منبع حقیقت و total محاسبه‌شده', '15'],
          ['چالش Temperature و توضیح value object', '15'],
          ['توضیح تفاوت frozen و deep immutability', '10'],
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
        tone: 'tip',
        title: 'بررسی‌های اجرایی',
        text:
          'کد را اجرا کن و بازخورد assertionها را بخوان. برای دیدن پاسخ، ابتدا تلاش کن یا همهٔ راهنماها را باز کن.',
      },
    ],
  },
  perspectives: {
    beginner:
      'dataclass برای کلاسی است که بیشتر داده نگه می‌دارد. برای فهرست، مقدار پیش‌فرض مشترک نساز؛ default_factory=list برای هر نمونه فهرست تازه می‌سازد. annotation نوع را در زمان اجرا بررسی نمی‌کند.',
    intermediate:
      'اعتبارسنجی ناورداها را در __post_init__ انجام بده، mutable default را با field(default_factory=...) بساز، و برای شیء مقدار frozen را در نظر بگیر. frozen فقط انتساب فیلد را می‌بندد؛ محتوای فهرست درون آن ممکن است تغییر کند.',
    advanced:
      'field کنترل دقیق repr، compare، init و default را می‌دهد. order=True فقط وقتی معنا دارد که ترتیب فیلدها ترتیب دامنه باشد. total محاسبه‌شده با property از دادهٔ تکراری مطمئن‌تر است، اما cache نیازمند invalidation صریح و تست‌شده است.',
  },
  examples: [
    {
      id: 'dataclass-point',
      title: 'Point با dataclass',
      code: `from dataclasses import dataclass

@dataclass
class Point:
    x: float
    y: float


first = Point(2, 3)
second = Point(2, 3)
print(first)
print(first == second)`,
      expectedOutput: 'Point(x=2, y=3)\nTrue',
      editable: true,
    },
    {
      id: 'dataclass-default-factory',
      title: 'default_factory برای فهرست',
      code: `from dataclasses import dataclass, field

@dataclass
class Team:
    name: str
    members: list[str] = field(default_factory=list)


first = Team("A")
second = Team("B")
first.members.append("Nima")
print(first.members)
print(second.members)`,
      expectedOutput: "['Nima']\n[]",
      editable: true,
    },
    {
      id: 'dataclass-product-validation',
      title: 'اعتبارسنجی در __post_init__',
      code: `from dataclasses import dataclass

@dataclass
class Product:
    name: str
    price_cents: int

    def __post_init__(self):
        if not isinstance(self.name, str) or not self.name.strip():
            raise ValueError("name cannot be empty")
        if not isinstance(self.price_cents, int):
            raise TypeError("price_cents must be an integer")
        if self.price_cents < 0:
            raise ValueError("price cannot be negative")


keyboard = Product("Keyboard", 2500)
print(keyboard)`,
      expectedOutput: "Product(name='Keyboard', price_cents=2500)",
      editable: true,
    },
    {
      id: 'dataclass-order-model',
      title: 'مدل سفارش و total محاسبه‌شده',
      code: `from dataclasses import dataclass, field

@dataclass(frozen=True)
class OrderLine:
    sku: str
    quantity: int
    unit_price_cents: int

    def __post_init__(self):
        if not self.sku.strip():
            raise ValueError("sku is required")
        if self.quantity <= 0:
            raise ValueError("quantity must be positive")
        if self.unit_price_cents < 0:
            raise ValueError("unit price cannot be negative")

    @property
    def total_cents(self):
        return self.quantity * self.unit_price_cents


@dataclass
class Order:
    order_id: str
    lines: list[OrderLine] = field(default_factory=list)

    def add_line(self, line):
        if not isinstance(line, OrderLine):
            raise TypeError("line must be an OrderLine")
        self.lines.append(line)

    @property
    def total_cents(self):
        return sum(line.total_cents for line in self.lines)


order = Order("ORD-100")
order.add_line(OrderLine("KB-1", 2, 2500))
order.add_line(OrderLine("MS-2", 1, 1200))
print(order.total_cents)`,
      expectedOutput: '6200',
      editable: true,
    },
    {
      id: 'dataclass-frozen-coordinate',
      title: 'شیء مقدار با frozen',
      code: `from dataclasses import dataclass

@dataclass(frozen=True)
class Coordinate:
    latitude: float
    longitude: float


point = Coordinate(29.5, 60.8)
print(point)`,
      expectedOutput: 'Coordinate(latitude=29.5, longitude=60.8)',
      editable: true,
    },
    {
      id: 'dataclass-field-policy',
      title: 'repr و compare مستقل',
      code: `from dataclasses import dataclass, field

@dataclass
class Job:
    name: str
    internal_token: str = field(repr=False, compare=False)
    tags: list[str] = field(default_factory=list)


first = Job("build", "secret-a")
second = Job("build", "secret-b")
print(first == second)
print(first)`,
      expectedOutput: "True\nJob(name='build', tags=[])",
      editable: true,
    },
  ],
  exercises: [
    {
      id: 'dc-mc-purpose',
      type: 'multiple-choice',
      title: 'هدف dataclass را انتخاب کن',
      prompt: 'هدف اصلی @dataclass چیست؟',
      options: [
        'تبدیل پایتون به زبان دارای type enforcement اجباری',
        'تولید متدهای رایج برای کلاس‌هایی که عمدتاً داده نگه می‌دارند',
        'ذخیرهٔ خودکار داده در پایگاه داده',
        'اجرای خودکار همهٔ تست‌ها',
      ],
      correctIndex: 1,
      optionExplanations: [
        'نادرست: annotation پایتون به‌تنهایی نوع را در زمان اجرا enforce نمی‌کند.',
        'درست: dataclass کد تکراری مانند سازنده و repr را بر اساس فیلدها تولید می‌کند.',
        'نادرست: dataclass لایهٔ ذخیره‌سازی یا ORM نیست.',
        'نادرست: dataclass هیچ تستی را اجرا نمی‌کند.',
      ],
      hints: ['به سازنده، repr و برابری فکر کن.', 'dataclass جای ORM یا type checker را نمی‌گیرد.'],
      solution: 'تولید متدهای رایج برای کلاس‌هایی که عمدتاً داده نگه می‌دارند',
      explanation: 'dataclass کد تکراری مانند سازنده و repr را بر اساس فیلدها تولید می‌کند؛ type hint به‌تنهایی اعتبارسنجی runtime نیست.',
    },
    {
      id: 'dc-predict-group',
      type: 'predict-output',
      title: 'خروجی دو Group مستقل',
      prompt: 'خروجی را دقیق بنویس:',
      code: `from dataclasses import dataclass, field

@dataclass
class Group:
    names: list[str] = field(default_factory=list)

a = Group()
b = Group()
a.names.append("Mina")
print(a.names)
print(b.names)`,
      expectedOutput: "['Mina']\n[]",
      hints: ['default_factory برای هر نمونه فهرست تازه می‌سازد.', 'دو نمونه فهرست مشترک ندارند.'],
      solution: "['Mina']\n[]",
      explanation: 'factory برای هر نمونه فهرست تازه می‌سازد؛ بنابراین a و b فهرست مستقل دارند.',
    },
    {
      id: 'dc-short-default-factory',
      type: 'short-answer',
      title: 'پارامتر فیلد mutable',
      prompt: 'کدام پارامتر field برای ساخت مقدار mutable جداگانه برای هر نمونه استفاده می‌شود؟',
      acceptedAnswers: ['default_factory', 'default factory', 'default_factory=list'],
      hints: ['این پارامتر یک تابع می‌گیرد، نه یک مقدار آماده.', 'نام آن با default شروع می‌شود.'],
      solution: 'default_factory',
      explanation: 'field(default_factory=list) برای هر نمونه مقدار تازه می‌سازد و از اشتراک فهرست جلوگیری می‌کند.',
    },
    {
      id: 'dc-mc-frozen',
      type: 'multiple-choice',
      title: 'معنای frozen را انتخاب کن',
      prompt: 'کدام گزاره دربارهٔ frozen dataclass درست است؟',
      options: [
        'تمام اشیای تو در تو را عمیقاً immutable می‌کند.',
        'انتساب معمول به فیلدها را مسدود می‌کند، اما mutableهای درون فیلد ممکن است همچنان تغییر کنند.',
        'هیچ متدی نمی‌تواند روی آن تعریف شود.',
        'همیشه هر فیلدی را hashable می‌کند.',
      ],
      correctIndex: 1,
      optionExplanations: [
        'نادرست: frozen تغییرناپذیری عمیق نمی‌دهد.',
        'درست: frozen جلوی انتساب مستقیم فیلد را می‌گیرد، نه تغییر داخلی mutableها.',
        'نادرست: frozen متدها و propertyها را ممنوع نمی‌کند.',
        'نادرست: hashability به فیلدها و تنظیمات dataclass بستگی دارد.',
      ],
      hints: ['به فهرست داخل یک شیء frozen فکر کن.', 'frozen فقط انتساب فیلد را می‌بندد.'],
      solution: 'انتساب معمول به فیلدها را مسدود می‌کند، اما mutableهای درون فیلد ممکن است همچنان تغییر کنند.',
      explanation: 'frozen جلوی تغییر انتساب مستقیم فیلد را می‌گیرد، نه تغییر داخلی همهٔ اشیای mutable.',
    },
    {
      id: 'dc-debug-mutable-default',
      type: 'debug',
      title: 'فهرست مشترک را تعمیر کن',
      prompt: 'این کد چرا دو نمونه را به یک فهرست مشترک متصل می‌کند و راه درست چیست؟',
      starterCode: `from dataclasses import dataclass

@dataclass
class Team:
    members: list[str] = []


first = Team()
second = Team()
first.members.append("Mina")
print(first.members)
print(second.members)`,
      tests: `first = Team()
second = Team()
first.members.append("Mina")
assert first.members == ["Mina"], "first team must contain Mina"
assert second.members == [], "second team must have an independent list"`,
      hints: ['مقدار پیش‌فرض mutable بین نمونه‌ها مشترک است.', 'از field(default_factory=list) استفاده کن.'],
      solution: `from dataclasses import dataclass, field

@dataclass
class Team:
    members: list[str] = field(default_factory=list)


first = Team()
second = Team()
first.members.append("Mina")
print(first.members)
print(second.members)`,
      explanation:
        'مقدار پیش‌فرض mutable اشتباه است؛ field(default_factory=list) برای هر نمونه فهرست تازه می‌سازد و field را باید از dataclasses وارد کرد.',
    },
    {
      id: 'dc-code-cart',
      type: 'code',
      title: 'سبد خرید با دیتاکلاس',
      prompt:
        'CartItem و ShoppingCart را طبق تمرین ساختنی کامل کن و تست‌های آشکار را پاس کن. بررسی‌های نهایی شامل bool، float، None، frozen و استقلال سبدها هستند.',
      starterCode: `from dataclasses import dataclass, field

@dataclass(frozen=True)
class CartItem:
    sku: str
    quantity: int
    unit_price_cents: int

    def __post_init__(self):
        pass

    @property
    def total_cents(self):
        pass


@dataclass
class ShoppingCart:
    items: list[CartItem] = field(default_factory=list)

    def add(self, item):
        pass

    @property
    def total_cents(self):
        pass

    def item_count(self):
        pass`,
      tests: `first = ShoppingCart()
second = ShoppingCart()
first.add(CartItem("A-1", 2, 500))
first.add(CartItem("B-2", 1, 1200))
assert first.total_cents == 2200, "cart total must be exact"
assert first.item_count() == 3, "item count must sum quantities, not rows"
assert second.total_cents == 0, "second cart must be independent"
assert second.item_count() == 0, "second cart must start empty"
assert CartItem("A-1", 2, 500).total_cents == 1000, "line total must be exact"

def expect_error(action, error_type, label):
    try:
        action()
    except error_type:
        return
    raise AssertionError(label)

expect_error(lambda: CartItem(" ", 1, 500), ValueError, "blank sku must fail")
expect_error(lambda: CartItem("A-1", True, 500), TypeError, "bool quantity must fail")
expect_error(lambda: CartItem("A-1", 1.5, 500), TypeError, "float quantity must fail")
expect_error(lambda: CartItem("A-1", 1, None), TypeError, "None price must fail")
expect_error(lambda: CartItem("A-1", 0, 500), ValueError, "zero quantity must fail")
expect_error(lambda: CartItem("A-1", -1, 500), ValueError, "negative quantity must fail")
expect_error(lambda: CartItem("A-1", 1, -1), ValueError, "negative price must fail")
expect_error(lambda: first.add("not an item"), TypeError, "wrong item type must fail")

before_items = list(first.items)
before_total = first.total_cents
expect_error(lambda: first.add("bad"), TypeError, "failed add must not change cart")
assert list(first.items) == before_items, "failed add must not change items"
assert first.total_cents == before_total, "failed add must not change total"

frozen_item = CartItem("F-1", 1, 100)
try:
    frozen_item.quantity = 2
except Exception:
    pass
else:
    raise AssertionError("CartItem must be frozen")

zero_price = CartItem("Z-1", 4, 0)
assert zero_price.total_cents == 0, "zero price must be allowed"
assert zero_price.quantity == 4, "quantity must remain exact"`,
      hints: [
        'در __post_init__ ابتدا bool را از int جدا کن.',
        'sku را با strip بررسی کن و total را property بساز.',
        'ShoppingCart.add باید isinstance(item, CartItem) را بررسی کند.',
        'item_count مجموع quantityهاست، نه len(items).',
      ],
      solution: `from dataclasses import dataclass, field

@dataclass(frozen=True)
class CartItem:
    sku: str
    quantity: int
    unit_price_cents: int

    def __post_init__(self):
        if not isinstance(self.sku, str) or not self.sku.strip():
            raise ValueError("sku is required")
        if isinstance(self.quantity, bool) or not isinstance(self.quantity, int):
            raise TypeError("quantity must be an integer")
        if self.quantity <= 0:
            raise ValueError("quantity must be positive")
        if isinstance(self.unit_price_cents, bool) or not isinstance(self.unit_price_cents, int):
            raise TypeError("unit price must be an integer")
        if self.unit_price_cents < 0:
            raise ValueError("unit price cannot be negative")

    @property
    def total_cents(self):
        return self.quantity * self.unit_price_cents


@dataclass
class ShoppingCart:
    items: list[CartItem] = field(default_factory=list)

    def add(self, item):
        if not isinstance(item, CartItem):
            raise TypeError("item must be a CartItem")
        self.items.append(item)

    @property
    def total_cents(self):
        return sum(item.total_cents for item in self.items)

    def item_count(self):
        return sum(item.quantity for item in self.items)`,
      explanation:
        'CartItem یک شیء مقدار frozen با اعتبارسنجی در __post_init__ است. ShoppingCart فهرست مستقل دارد، فقط CartItem می‌پذیرد و total و item_count را از منبع اصلی محاسبه می‌کند.',
      independent: true,
    },
    {
      id: 'dc-short-total-source',
      type: 'short-answer',
      title: 'منبع حقیقت total',
      prompt:
        'چرا total_cents در ShoppingCart بهتر است property محاسبه‌شده باشد تا فیلدی که هر بار add دستی به‌روزرسانی می‌کند؟',
      acceptedAnswers: [TOTAL_PROPERTY_ANSWER, 'property', 'محاسبه‌شده', 'منبع اصلی داده'],
      hints: ['دو منبع حقیقت می‌توانند ناسازگار شوند.', 'تغییر یا حذف ردیف‌ها را در نظر بگیر.'],
      solution: TOTAL_PROPERTY_ANSWER,
      explanation:
        'اگر هم فهرست و هم جمع ذخیره‌شده نگهداری شوند، ممکن است پس از تغییر/حذف ردیف‌ها ناسازگار شوند. محاسبه از منبع اصلی داده، احتمال وضعیت ناسازگار را کم می‌کند.',
    },
    {
      id: 'dc-code-temperature',
      type: 'code',
      title: 'Temperature به‌عنوان value object',
      prompt:
        'یک dataclass تغییرناپذیر به نام Temperature بساز که مقدار عددی و واحد "C" یا "F" بگیرد، واحد نامعتبر را رد کند و property به نام celsius برای تبدیل ارائه دهد.',
      starterCode: `from dataclasses import dataclass


@dataclass(frozen=True)
class Temperature:
    value: float
    unit: str

    def __post_init__(self):
        pass

    @property
    def celsius(self):
        pass`,
      tests: `assert Temperature(20, "C").celsius == 20, "Celsius input must remain unchanged"
assert abs(Temperature(32, "F").celsius - 0) < 1e-9, "32F must be 0C"
assert abs(Temperature(212, "F").celsius - 100) < 1e-9, "212F must be 100C"
assert abs(Temperature(-40, "F").celsius + 40) < 1e-9, "-40F must equal -40C"
try:
    Temperature(20, "K")
except ValueError:
    pass
else:
    raise AssertionError("invalid unit must raise ValueError")
try:
    Temperature(20, "C").value = 30
except Exception:
    pass
else:
    raise AssertionError("Temperature must be frozen")`,
      hints: ['frozen=True را روی dataclass بگذار.', 'در __post_init__ واحد را در {"C", "F"} بررسی کن.', 'برای F از (value - 32) * 5 / 9 استفاده کن.'],
      solution: TEMPERATURE_SOLUTION,
      explanation:
        'Temperature یک value object است: مقدار و واحد آن پس از ساخت تغییر نمی‌کنند، واحد در مرز ساخت اعتبارسنجی می‌شود و celsius یک نمایش مشتق‌شده است.',
      independent: true,
    },
  ],
  contentLocale: 'fa',
  analogy:
    'dataclass مثل یک قالب برچسب‌دار برای داده است: فیلدها را روشن می‌چیند، سازنده و نمایش را می‌سازد، و جای اعتبارسنجی ناورداها را مشخص می‌کند. اما محتوای داخل جعبه را خودش امن نمی‌کند؛ برای هر قاعده باید __post_init__ بنویسی.',
  keyTerms: [
    { term: 'dataclass', definition: 'دکوراتوری که برای کلاس داده‌ای، متدهای رایج مانند سازنده و repr را از فیلدها می‌سازد.' },
    { term: 'default_factory', definition: 'پارامتر field که برای هر نمونه یک مقدار پیش‌فرض تازه می‌سازد.' },
    { term: '__post_init__', definition: 'متدی که پس از سازندهٔ تولیدشده برای اعتبارسنجی یا محاسبه اجرا می‌شود.' },
    { term: 'InitVar', definition: 'ورودی فقط‌سازنده که بخشی از وضعیت نهایی dataclass نمی‌شود.' },
    { term: 'frozen', definition: 'تنظیم dataclass که انتساب به فیلدها را پس از ساخت مسدود می‌کند.' },
    { term: 'value object', definition: 'شیئی که برابری و هویت آن بر اساس مقدارهایش تعریف می‌شود و معمولاً تغییرناپذیر است.' },
    { term: 'field', definition: 'تابع تنظیم رفتار هر فیلد در default، repr، compare، init و kw_only.' },
    { term: 'deep immutability', definition: 'تغییرناپذیری کامل همهٔ اشیای تو در تو، که frozen به‌تنهایی آن را تضمین نمی‌کند.' },
  ],
  walkthrough: {
    description:
      'این مدل سفارش نشان می‌دهد OrderLine یک شیء مقدار frozen است و Order مجموعه‌ای قابل تغییر از خطوط معتبر نگه می‌دارد.',
    lines: [
      { code: 'from dataclasses import dataclass, field', explanation: 'ابزارهای dataclass و field وارد می‌شوند.' },
      { code: 'class OrderLine:', explanation: 'OrderLine یک ردیف سفارش را مدل می‌کند.' },
      { code: '    sku: str', explanation: 'شناسهٔ کالا به‌صورت فیلد تعریف می‌شود.' },
      { code: '    quantity: int', explanation: 'تعداد باید عدد صحیح باشد.' },
      { code: '    unit_price_cents: int', explanation: 'قیمت واحد به سنت ذخیره می‌شود.' },
      { code: '    def __post_init__(self):', explanation: 'پس از ساخت، ناورداهای ردیف بررسی می‌شوند.' },
      { code: '        if not self.sku.strip():', explanation: 'شناسهٔ خالی رد می‌شود.' },
      { code: '        if self.quantity <= 0:', explanation: 'تعداد صفر یا منفی رد می‌شود.' },
      { code: '        if self.unit_price_cents < 0:', explanation: 'قیمت منفی رد می‌شود.' },
      { code: '    def total_cents(self):', explanation: 'total یک property محاسبه‌شده است.' },
      { code: '        return self.quantity * self.unit_price_cents', explanation: 'جمع ردیف از دادهٔ اصلی محاسبه می‌شود.' },
      { code: 'class Order:', explanation: 'Order موجودیتی است که ردیف‌ها را نگه می‌دارد.' },
      { code: '    lines: list[OrderLine] = field(default_factory=list)', explanation: 'هر سفارش فهرست مستقل دارد.' },
      { code: '    def add_line(self, line):', explanation: 'افزودن ردیف با بررسی نوع انجام می‌شود.' },
      { code: '        self.lines.append(line)', explanation: 'فقط ردیف معتبر وارد فهرست می‌شود.' },
      { code: '    def total_cents(self):', explanation: 'جمع سفارش از total ردیف‌ها محاسبه می‌شود.' },
      { code: '        return sum(line.total_cents for line in self.lines)', explanation: 'دادهٔ تکراری ذخیره نمی‌شود.' },
      { code: 'order = Order("ORD-100")', explanation: 'یک سفارش تازه ساخته می‌شود.' },
      { code: 'print(order.total_cents)', explanation: 'جمع ۶۲۰۰ سنت چاپ می‌شود.' },
    ],
  },
  commonMistakes: [
    { mistake: 'باور اینکه type hint ورودی را بررسی می‌کند.', fix: 'annotation به‌تنهایی اعتبارسنجی زمان اجرا نیست.' },
    { mistake: 'استفاده از [] به‌عنوان default.', fix: 'برای فیلد mutable از default_factory استفاده کن.' },
    { mistake: 'فرض deep immutability در frozen.', fix: 'فیلد mutable همچنان ممکن است تغییر کند.' },
    { mistake: 'order=True بدون معنای دامنه.', fix: 'ترتیب فیلدها الزاماً ترتیب منطقی نیست.' },
    { mistake: 'نگهداری محاسبهٔ تکراری.', fix: 'اگر مقدار به‌راحتی از فیلدهای دیگر محاسبه می‌شود، property را بررسی کن تا داده‌ها از هم ناسازگار نشوند.' },
    { mistake: 'ذخیرهٔ اسرار و تکیه بر repr=False.', fix: 'پنهان‌کردن در نمایش، امنیت ذخیره‌سازی نیست.' },
    { mistake: 'قرار دادن منطق پیچیده در __post_init__.', fix: 'سازنده باید شیء معتبر بسازد؛ هماهنگی سرویس‌ها یا عملیات I/O را به آن تحمیل نکن.' },
  ],
  recap: [
    'dataclass ابزار مناسبی برای مدل‌های داده‌ای با رفتارهای تکراری استاندارد است.',
    'annotation به‌تنهایی نوع را در زمان اجرا enforce نمی‌کند.',
    'برای mutable default از default_factory استفاده کن.',
    '__post_init__ جای مناسبی برای اعتبارسنجی ناوردای خود شیء است.',
    'frozen=True انتساب فیلد را محدود می‌کند، اما deep immutability نمی‌دهد.',
    'field می‌تواند در repr، equality، سازنده و default رفتار هر فیلد را تنظیم کند.',
    'محاسبهٔ مقدار مشتق‌شده با property اغلب از ذخیرهٔ تکراری آن مطمئن‌تر است.',
    'مدل داده را از orchestration و I/O جدا نگه دار.',
  ],
  nextSteps: [
    'CartItem و ShoppingCart را با چند سبد مستقل و قیمت صفر آزمایش کن.',
    'یک value object دیگر با frozen بساز و محدودیت deep immutability را نشان بده.',
    'یک dataclass با kw_only یا slots طراحی کن و دلیل انتخابش را بنویس.',
  ],
  references: [
    { title: 'Dataclasses', url: 'https://docs.python.org/3/library/dataclasses.html', note: 'field، default_factory، frozen، InitVar و __post_init__.' },
    { title: 'PEP 557 — Data Classes', url: 'https://peps.python.org/pep-0557/', note: 'طرح و انگیزهٔ dataclass.' },
    { title: 'Python typing', url: 'https://docs.python.org/3/library/typing.html', note: 'حاشیه‌نویسی نوع و محدودیت‌های آن.' },
    { title: 'Decimal — fixed and floating point arithmetic', url: 'https://docs.python.org/3/library/decimal.html', note: 'محاسبات اعشاری دقیق برای پول.' },
  ],
};
