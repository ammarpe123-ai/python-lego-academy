# PYTHON BRICKS — Level 2, Lesson 4
## طراحی با Dataclass: داده را روشن، معتبر و قابل اعتماد مدل کن

**شناسهٔ پیشنهادی:** `designing-with-dataclasses`  
**کتاب:** پایتون شیءگرا (`object-oriented-python`)  
**فصل:** طراحی با دیتاکلاس‌ها (`designing-with-dataclasses`)  
**زمان هدف:** 65 تا 85 دقیقه  
**پیش‌نیاز:** کلاس و نمونه، سازنده، متدهای ویژه، برابری، نوع‌های پایه

---

## 1) خروجی‌های یادگیری

پس از این درس باید بتوانی:

1. تشخیص دهی چه زمانی یک کلاس عمدتاً برای نگهداری داده است و `dataclass` انتخاب مناسبی است.
2. تفاوت `field(default_factory=...)` با مقدار پیش‌فرض قابل‌تغییر را توضیح دهی.
3. از `frozen=True` برای مدل‌کردن شیء مقدار تغییرناپذیر استفاده کنی و محدودیت آن را بفهمی.
4. اعتبارسنجی ورودی را در مرز ساخت شیء انجام دهی.
5. بین `__post_init__`، `InitVar`، `slots=True` و `kw_only=True` انتخاب آگاهانه داشته باشی.
6. مدل داده را از منطق کسب‌وکار و ورودی/خروجی جدا نگه داری.
7. یک مدل دامنه را با تست‌های مرزی و برابری بررسی کنی.

## 2) چرا dataclass به وجود آمده است؟

بسیاری از کلاس‌ها در اصل فقط داده را نگه می‌دارند. مثلاً یک نقطهٔ دوبعدی، یک بازهٔ زمانی، یک سفارش یا تنظیمات یک برنامه. اگر برای هرکدام کلاس معمولی بسازیم، ممکن است بارها کد تکراری بنویسیم: سازنده، نمایش متنی، مقایسهٔ مقدارها و گاهی هش.

```python
class Point:
    def __init__(self, x, y):
        self.x = x
        self.y = y

    def __repr__(self):
        return f"Point(x={self.x!r}, y={self.y!r})"

    def __eq__(self, other):
        if not isinstance(other, Point):
            return NotImplemented
        return self.x == other.x and self.y == other.y
```

این کد درست است، اما بخش زیادی از آن زیرساخت نگهداری داده است. `dataclass` می‌تواند این رفتارهای تکراری را بر اساس فیلدهای تعریف‌شده تولید کند:

```python
from dataclasses import dataclass

@dataclass
class Point:
    x: float
    y: float


first = Point(2, 3)
second = Point(2, 3)
print(first)
print(first == second)
```

خروجی:

```text
Point(x=2, y=3)
True
```

دکوراتور `@dataclass` کلاس را جادویی نمی‌کند؛ بر اساس فیلدهایی که با annotation تعریف شده‌اند، متدهایی مانند `__init__`، `__repr__` و `__eq__` را تولید می‌کند (با توجه به تنظیمات). annotationها به‌تنهایی در پایتون معمولاً نوع را در زمان اجرا enforce نمی‌کنند.

**قاعدهٔ انتخاب:** اگر کلاس عمدتاً یک رکورد داده است، dataclass را بررسی کن. اگر کلاس رفتار پیچیده، چرخهٔ عمر یا قواعد ساختاری غیرمعمول دارد، کلاس معمولی ممکن است روشن‌تر باشد.

## 3) فیلدها و مقدارهای پیش‌فرض

```python
from dataclasses import dataclass

@dataclass
class User:
    username: str
    active: bool = True


user = User("sara")
print(user.username)
print(user.active)
```

خروجی:

```text
sara
True
```

فیلدهای بدون مقدار پیش‌فرض باید پیش از فیلدهای دارای مقدار پیش‌فرض بیایند. این محدودیت شبیه ترتیب پارامترهای معمولی تابع است.

### خطر مقدار پیش‌فرض mutable

این الگو اشتباه است:

```python
@dataclass
class Team:
    members: list[str] = []
```

چرا؟ چون فهرست قابل تغییر است و اگر چند نمونه آن را مشترک ببینند، تغییر یک نمونه می‌تواند روی نمونهٔ دیگر اثر بگذارد. dataclassهای استاندارد برای مقدار پیش‌فرض mutable معمولاً خطا می‌دهند تا این اشتباه رخ ندهد.

راه درست:

```python
from dataclasses import dataclass, field

@dataclass
class Team:
    name: str
    members: list[str] = field(default_factory=list)


first = Team("A")
second = Team("B")
first.members.append("Nima")
print(first.members)
print(second.members)
```

خروجی:

```text
['Nima']
[]
```

تابع `default_factory` برای هر نمونه یک فهرست تازه می‌سازد. از نوشتن `field(default_factory=list)` به‌جای `members=[]` استفاده کن.

## 4) اعتبارسنجی: annotation ضمانت نیست

این تعریف:

```python
@dataclass
class Product:
    price: float
```

به این معنا نیست که پایتون جلوی `Product("cheap")` را می‌گیرد. annotation ابزار مستندسازی، تحلیل ایستا و ابزارهای توسعه است؛ برای اعتبارسنجی زمان اجرا باید قاعده بنویسی یا از کتابخانهٔ مناسب استفاده کنی.

برای اعتبارسنجی بعد از مقداردهی اولیه، `__post_init__` اجرا می‌شود:

```python
from dataclasses import dataclass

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
print(keyboard)
```

در این مدل پول را با عدد صحیح در واحد کوچک‌تر (مثلاً سنت) نگه می‌داریم تا خطای گردکردن float وارد محاسبات مالی نشود.

### اعتبارسنجی را کجا انجام دهیم؟

- ورودی کاربر یا فایل: در مرز ورود داده، پیام خطای قابل فهم تولید کن.
- مدل دامنه: قواعدی را نگه دارد که همیشه باید برای آن شیء درست باشند.
- منطق کسب‌وکار: قواعدی که به چند شیء یا وضعیت بیرونی وابسته‌اند، معمولاً در سرویس/تابع دامنه قرار می‌گیرند.

هر قاعده را در یک جا نگه دار؛ اعتبارسنجی تکراری و متناقض نساز.

## 5) __post_init__ و InitVar

`__post_init__` پس از سازندهٔ تولیدشده اجرا می‌شود. برای اعتبارسنجی یا محاسبهٔ فیلدهای وابسته مفید است.

گاهی ورودی‌ای فقط برای ساخت شیء لازم است و نباید بخشی از وضعیت نهایی آن بماند. برای این حالت `InitVar` داریم:

```python
from dataclasses import dataclass, InitVar, field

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
print(hasattr(account, "raw_password"))
```

خروجی:

```text
sara
13
False
```

این مثال فقط برای فهم مکانیزم است؛ در برنامهٔ واقعی رمز عبور خام را ذخیره یا چاپ نکن. احراز هویت نیازمند هش امن با الگوریتم مناسب و سیاست‌های امنیتی جداگانه است.

## 6) شیء مقدار و frozen=True

بعضی مدل‌ها بهتر است پس از ساخته‌شدن تغییر نکنند؛ مثلاً مختصات، شناسهٔ سفارش یا مبلغ یک تراکنش ثبت‌شده. برای چنین مدل‌هایی می‌توان از `frozen=True` استفاده کرد:

```python
from dataclasses import dataclass

@dataclass(frozen=True)
class Coordinate:
    latitude: float
    longitude: float


point = Coordinate(29.5, 60.8)
print(point)
# point.latitude = 30  # raises FrozenInstanceError
```

این ویژگی جلوی انتساب معمول به فیلدها را می‌گیرد، اما **تغییرناپذیری عمیق (deep immutability) تضمین نمی‌کند**. اگر یک فهرست قابل تغییر داخل شیء frozen باشد، محتویات همان فهرست ممکن است همچنان تغییر کند.

برای مدل مقدار، نوع‌های تغییرناپذیر مثل tuple، str، int و Decimal را ترجیح بده. `frozen=True` به‌تنهایی یک شیء دارای فهرست را کاملاً immutable نمی‌کند.

Dataclassهای frozen در شرایط مناسب می‌توانند hash تولید کنند، اما hashability را کورکورانه فرض نکن؛ فیلدهای مشارکت‌کننده در hash باید خودشان قابل هش باشند.

## 7) مقایسه و ترتیب

به‌صورت پیش‌فرض dataclassها بر اساس فیلدها برابری ارزشی می‌سازند. اگر `order=True` باشد، عملگرهای مقایسهٔ ترتیبی نیز بر اساس ترتیب فیلدها تولید می‌شوند:

```python
from dataclasses import dataclass

@dataclass(order=True)
class Version:
    major: int
    minor: int
    patch: int


print(Version(2, 1, 0) < Version(2, 2, 0))
```

خروجی `True` است؛ مقایسه ابتدا major، سپس minor و بعد patch را بررسی می‌کند.

اما آیا ترتیب فیلدها واقعاً همان ترتیب معنایی دامنه است؟ برای مدل‌هایی که ترتیب طبیعی ندارند، `order=True` نگذار. مثلاً مقایسهٔ دو کاربر با ترتیب نام و سن لزوماً معنای کاربردی ندارد.

## 8) field: کنترل رفتار هر ویژگی

تابع `field()` تنظیمات دقیق‌تری برای یک فیلد فراهم می‌کند:

- `default_factory`: سازندهٔ مقدار پیش‌فرض تازه برای هر نمونه.
- `repr=False`: فیلد در نمایش repr نیاید.
- `compare=False`: فیلد در مقایسهٔ برابری/ترتیب مشارکت نکند.
- `init=False`: در پارامترهای سازندهٔ تولیدشده نباشد.
- `kw_only=True`: فقط با نام آرگومان مقدار بگیرد.

مثال:

```python
from dataclasses import dataclass, field

@dataclass
class Job:
    name: str
    internal_token: str = field(repr=False, compare=False)
    tags: list[str] = field(default_factory=list)


first = Job("build", "secret-a")
second = Job("build", "secret-b")
print(first == second)
print(first)
```

خروجی:

```text
True
Job(name='build', tags=[])
```

این مثال نشان می‌دهد repr و equality می‌توانند سیاست جداگانه داشته باشند. با این حال `repr=False` جایگزین مدیریت امن اسرار نیست؛ اسرار را تا جای ممکن اصلاً در مدل‌هایی که نمایش/لاگ می‌شوند نگه ندار.

## 9) slots و kw_only

`slots=True` در نسخه‌های جدید پایتون به dataclass اجازه می‌دهد از `__slots__` استفاده کند و معمولاً از ساخت دیکشنری ویژگی معمول برای هر نمونه جلوگیری کند. این گزینه می‌تواند حافظه را کاهش دهد و از افزودن تصادفی ویژگی‌ها جلوگیری کند؛ اما محدودیت‌هایی برای ارث‌بری، پویایی ویژگی‌ها و برخی ابزارها ایجاد می‌کند. قبل از استفاده، رفتار نسخهٔ پایتون هدف و سازگاری کلاس را تست کن.

`kw_only=True` باعث می‌شود فیلدها با نام مشخص شوند:

```python
from dataclasses import dataclass

@dataclass(kw_only=True)
class ConnectionConfig:
    host: str
    port: int = 443
    use_tls: bool = True


config = ConnectionConfig(host="example.com", port=8443)
print(config)
```

آرگومان‌های نام‌دار خوانایی فراخوانی را بالا می‌برند و جلوی اشتباه گرفتن دو مقدار هم‌نوع را می‌گیرند.

## 10) dataclass جای همهٔ کلاس‌ها را نمی‌گیرد

از dataclass استفاده نکن فقط چون مد روز است. چند پرسش:

1. آیا این کلاس عمدتاً داده را نگه می‌دارد؟
2. آیا برابری بر اساس مقدار فیلدها معنی دارد؟
3. آیا سازندهٔ تولیدشده با قواعد دامنه سازگار است؟
4. آیا تغییرپذیری فیلدها روشن است؟
5. آیا متدهای تولیدشده رفتار قابل انتظار دارند؟

اگر کلاس مسئول هماهنگی چند سرویس، مدیریت اتصال، اجرای workflow یا تغییر وضعیت پیچیده است، شاید یک کلاس معمولی با سازنده و متدهای صریح بهتر باشد. dataclass را برای مدل داده نگه دار و منطق پیچیده را به سرویس‌ها/توابعی با مسئولیت روشن منتقل کن.

## 11) آزمایشگاه: مدل سفارش

یک سفارش کوچک را مدل می‌کنیم:

```python
from dataclasses import dataclass, field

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
print(order.total_cents)
```

خروجی:

```text
6200
```

تحلیل:

- `OrderLine` یک شیء مقدار است؛ پس frozen انتخاب مناسبی است.
- `Order` یک موجودیت دارای مجموعه‌ای از ردیف‌هاست که در طول عمر سفارش می‌تواند تغییر کند.
- `default_factory=list` مانع اشتراک ناخواستهٔ فهرست بین سفارش‌ها می‌شود.
- `total_cents` دادهٔ ذخیره‌شدهٔ تکراری نیست؛ از خطوط سفارش محاسبه می‌شود، پس property مناسب است.
- اعتبارسنجی در `OrderLine` تضمین می‌کند هر ردیف معتبر ساخته شود.

## 12) اشتباه‌های رایج

1. **باور اینکه type hint ورودی را بررسی می‌کند:** annotation به‌تنهایی اعتبارسنجی زمان اجرا نیست.
2. **استفاده از [] به‌عنوان default:** برای فیلد mutable از default_factory استفاده کن.
3. **فرض deep immutability در frozen:** فیلد mutable همچنان ممکن است تغییر کند.
4. **order=True بدون معنای دامنه:** ترتیب فیلدها الزاماً ترتیب منطقی نیست.
5. **نگهداری محاسبهٔ تکراری:** اگر مقدار به‌راحتی از فیلدهای دیگر محاسبه می‌شود، property را بررسی کن تا داده‌ها از هم ناسازگار نشوند.
6. **ذخیرهٔ اسرار و تکیه بر repr=False:** پنهان‌کردن در نمایش، امنیت ذخیره‌سازی نیست.
7. **قرار دادن منطق پیچیده در __post_init__:** سازنده باید شیء معتبر بسازد؛ هماهنگی سرویس‌ها یا عملیات I/O را به آن تحمیل نکن.

## 13) تمرین ساختنی

یک سامانهٔ سبد خرید با dataclass بساز.

### مدل‌ها

`CartItem`:
- فیلدهای `sku: str`، `quantity: int` و `unit_price_cents: int`.
- sku نباید خالی باشد.
- quantity باید عدد صحیح مثبت باشد؛ bool را به‌عنوان عدد صحیح قبول نکن.
- قیمت باید عدد صحیح نامنفی باشد؛ bool را قبول نکن.
- مدل باید frozen باشد.
- property به نام `total_cents` مقدار quantity × unit_price_cents را برگرداند.

`ShoppingCart`:
- فهرست `items` با default_factory مستقل.
- متد `add(item)` فقط CartItem بپذیرد.
- property به نام `total_cents` مجموع کل را بدهد.
- متد `item_count()` تعداد واحدها را جمع بزند، نه تعداد ردیف‌ها.

کد اولیه:

```python
from dataclasses import dataclass, field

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
        pass
```

### تست‌های پذیرش آشکار

```python
first = ShoppingCart()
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
    raise AssertionError("wrong item type must fail")
```

## 14) بانک آزمون

### سؤال 1 — چندگزینه‌ای
هدف اصلی `@dataclass` چیست؟

A) تبدیل پایتون به زبان دارای type enforcement اجباری  
B) تولید متدهای رایج برای کلاس‌هایی که عمدتاً داده نگه می‌دارند  
C) ذخیرهٔ خودکار داده در پایگاه داده  
D) اجرای خودکار همهٔ تست‌ها

**پاسخ:** B  
**توضیح:** dataclass کد تکراری مانند سازنده و repr را بر اساس فیلدها تولید می‌کند؛ type hint به‌تنهایی اعتبارسنجی runtime نیست.

### سؤال 2 — پیش‌بینی خروجی
خروجی چیست؟

```python
from dataclasses import dataclass, field

@dataclass
class Group:
    names: list[str] = field(default_factory=list)

a = Group()
b = Group()
a.names.append("Mina")
print(a.names)
print(b.names)
```

**پاسخ:** `['Mina']\n[]`  
**توضیح:** factory برای هر نمونه فهرست تازه می‌سازد.

### سؤال 3 — پاسخ کوتاه
کدام پارامتر field برای ساخت مقدار mutable جداگانه برای هر نمونه استفاده می‌شود؟

**پاسخ:** `default_factory`

### سؤال 4 — چندگزینه‌ای
کدام گزاره دربارهٔ frozen dataclass درست است؟

A) تمام اشیای تو در تو را عمیقاً immutable می‌کند.  
B) انتساب معمول به فیلدها را مسدود می‌کند، اما mutableهای درون فیلد ممکن است همچنان تغییر کنند.  
C) هیچ متدی نمی‌تواند روی آن تعریف شود.  
D) همیشه هر فیلدی را hashable می‌کند.

**پاسخ:** B  
**توضیح:** frozen جلوی تغییر انتساب مستقیم فیلد را می‌گیرد، نه تغییر داخلی همهٔ اشیای mutable.

### سؤال 5 — اشکال‌زدایی
این کد چرا دو نمونه را به یک فهرست مشترک متصل می‌کند و راه درست چیست؟

```python
@dataclass
class Team:
    members: list[str] = []
```

**پاسخ:** مقدار پیش‌فرض mutable اشتباه است؛ بنویس `members: list[str] = field(default_factory=list)` و `field` را از `dataclasses` وارد کن.

### سؤال 6 — کدنویسی مستقل
`CartItem` و `ShoppingCart` را طبق تمرین ساختنی کامل کن و تست‌های آشکار را پاس کن.

**راه‌حل مرجع:**

```python
from dataclasses import dataclass, field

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
        return sum(item.quantity for item in self.items)
```

### سؤال 7 — تحلیل طراحی
چرا `total_cents` در ShoppingCart بهتر است property محاسبه‌شده باشد تا فیلدی که هر بار add دستی به‌روزرسانی می‌کند؟

**پاسخ مورد انتظار:** اگر هم فهرست و هم جمع ذخیره‌شده نگهداری شوند، ممکن است پس از تغییر/حذف ردیف‌ها ناسازگار شوند. محاسبه از منبع اصلی داده، احتمال وضعیت ناسازگار را کم می‌کند. اگر عملکرد در مقیاس بزرگ نیاز به cache داشته باشد، باید invalidation آن صریح و تست‌شده باشد.

### سؤال 8 — چالش انتقالی
یک dataclass تغییرناپذیر به نام `Temperature` بساز که مقدار عددی و واحد `"C"` یا `"F"` بگیرد، واحد نامعتبر را رد کند و یک property به نام `celsius` برای تبدیل به سلسیوس ارائه دهد. سپس توضیح بده چرا مقدار دمایی می‌تواند value object باشد.

**پاسخ نمونه:**

```python
from dataclasses import dataclass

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
        return (self.value - 32) * 5 / 9
```

## 15) نمره‌دهی و تسلط

| بخش | امتیاز |
|---|---:|
| سؤالات ۱ تا ۵ | 25 |
| پیاده‌سازی CartItem و ShoppingCart و تست‌های آشکار | 35 |
| تحلیل منبع حقیقت و total محاسبه‌شده | 15 |
| چالش Temperature و توضیح value object | 15 |
| توضیح تفاوت frozen و deep immutability | 10 |
| **مجموع** | **100** |

**شرط تسلط:** حداقل ۸۰ از ۱۰۰ و عبور از تمام تست‌های کدنویسی.

## 16) تست‌های پنهان پیشنهادی

- ردکردن bool برای quantity و price با وجود اینکه bool زیرنوع int است.
- ردکردن float، رشته و None برای فیلدهای عدد صحیح.
- sku با فاصلهٔ ابتدا و انتها پذیرفته شود یا طبق سیاست درس trim شود؛ رفتار باید صریح و یکدست باشد.
- ساخت چند سبد مستقل و اطمینان از عدم اشتراک فهرست.
- پس از شکست add، سبد تغییر نکند.
- frozen بودن CartItem با تلاش برای انتساب مجدد آزمایش شود.
- total و item_count پس از چند ردیف و مقادیر صفر قیمت درست باشند.
- نوع نامعتبر در ShoppingCart.add رد شود.
- ورودی‌های مرزی بسیار بزرگ overflow منطقی ایجاد نکنند (عدد صحیح پایتون اندازهٔ دلخواه دارد، اما زمان/منابع باید معقول بمانند).

## 17) جمع‌بندی

- dataclass ابزار مناسبی برای مدل‌های داده‌ای با رفتارهای تکراری استاندارد است.
- annotation به‌تنهایی نوع را در زمان اجرا enforce نمی‌کند.
- برای mutable default از default_factory استفاده کن.
- __post_init__ جای مناسبی برای اعتبارسنجی ناوردای خود شیء است.
- frozen=True انتساب فیلد را محدود می‌کند، اما deep immutability نمی‌دهد.
- field می‌تواند در repr، equality، سازنده و default رفتار هر فیلد را تنظیم کند.
- محاسبهٔ مقدار مشتق‌شده با property اغلب از ذخیرهٔ تکراری آن مطمئن‌تر است.
- مدل داده را از orchestration و I/O جدا نگه دار.

## 18) منابع رسمی

- Dataclasses: https://docs.python.org/3/library/dataclasses.html
- PEP 557 — Data Classes: https://peps.python.org/pep-0557/
- Python typing: https://docs.python.org/3/library/typing.html
- Decimal — fixed and floating point arithmetic: https://docs.python.org/3/library/decimal.html

