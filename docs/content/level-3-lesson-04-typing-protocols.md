# PYTHON BRICKS — Level 3, Book 4, Lesson 4
## Type Hints و Protocolها: قراردادها را قبل از اجرا روشن کن

**شناسهٔ پیشنهادی:** `typing-protocols`  
**پیش‌نیاز:** تابع، کلاس، وراثت، composition، dataclass، iterable و دکوراتور  
**زمان پیشنهادی:** ۱۵۰ تا ۲۱۰ دقیقه  
**نسخه:** Python 3.11+؛ نکته‌های نسخه‌ای در متن مشخص شده‌اند.

## خروجی‌های یادگیری

در پایان درس می‌توانی:
1. تفاوت type hint، type checker و اعتبارسنجی زمان اجرا را توضیح دهی.
2. نوع‌های ساده، collectionها، union، optional و callable را درست annotation کنی.
3. از type alias و generic برای حذف تکرار و حفظ دقت استفاده کنی.
4. قرارداد رفتاری را با `Protocol` تعریف کنی، بدون تحمیل وراثت.
5. تفاوت Protocol و ABC را با توجه به trade-off انتخاب کنی.
6. از `TypedDict` برای توصیف داده‌های دیکشنری و از `TypeGuard` یا `TypeIs` برای narrowing استفاده کنی.
7. مرزهای ورودی خارجی را در زمان اجرا اعتبارسنجی کنی و به annotation به‌تنهایی اعتماد نکنی.

---

## ۱. فهمیدن: annotation قولی دربارهٔ شکل داده است، نه قفل زمان اجرا

پایتون به‌طور پیش‌فرض پویا است. این کد اجرا می‌شود، حتی اگر نوع ورودی با annotation ناسازگار باشد:

```python
def add_tax(price: float) -> float:
    return price * 1.09

print(add_tax("100"))
```

در زمان اجرا خطای `TypeError` رخ می‌دهد؛ اما دلیلش این نیست که پایتون annotation را enforce کرده است. تابع تلاش کرده رشته را در عدد اعشاری ضرب کند.

Type hintها برای خواننده، IDE و ابزارهایی مانند mypy و Pyright هستند. آن‌ها می‌توانند پیش از اجرا ناسازگاری را پیدا کنند، اما خود مفسر عموماً آن‌ها را به قانون اجباری تبدیل نمی‌کند.

سه مفهوم را جدا نگه دار:

- **Annotation:** توضیح نوع مورد انتظار در کد.
- **Static type checker:** تحلیل کد بدون اجرای مسیرهای معمول برنامه.
- **Runtime validation:** بررسی واقعی داده در زمان اجرا، مخصوصاً در مرزهای اعتماد.

### یک مثال

```python
def greet(name: str) -> str:
    return f"سلام {name}"

greet(42)  # ابزار type checking باید هشدار دهد
```

ممکن است اجرای تابع در این مثال به‌خاطر تبدیل ضمنی رشته‌ای f-string موفق شود؛ این موفقیت به معنی درست‌بودن فراخوانی از نظر قرارداد نیست. type checker کیفیت قرارداد را بررسی می‌کند، نه فقط اینکه آیا یک ورودی تصادفاً اجرا می‌شود.

## ۲. نوع‌های پایه و collectionها

```python
def average(values: list[float]) -> float:
    if not values:
        raise ValueError("فهرست نباید خالی باشد")
    return sum(values) / len(values)

def find_user(user_id: int) -> dict[str, str] | None:
    if user_id == 1:
        return {"name": "Ava"}
    return None
```

در Python 3.9 به بعد می‌توان از `list[int]` و `dict[str, int]` استفاده کرد. در نسخه‌های قدیمی‌تر معمولاً `List` و `Dict` از `typing` استفاده می‌شدند.

`T | None` در Python 3.10+ شکل کوتاه‌تر `Optional[T]` است. Optional به معنی «ممکن است مقدار نداشته باشد» است، نه «پارامتر اختیاری با مقدار پیش‌فرض».

```python
def load_config(path: str | None = None) -> dict[str, str]:
    ...
```

اینجا پارامتر اختیاری است چون مقدار پیش‌فرض دارد؛ نوع آن هم می‌تواند رشته یا None باشد.

## ۳. tuple، set، mapping و iterable

نوع را بر اساس قراردادی که واقعاً نیاز داری انتخاب کن:

```python
from collections.abc import Iterable, Mapping, Sequence

def print_names(names: Iterable[str]) -> None:
    for name in names:
        print(name)

def first_name(names: Sequence[str]) -> str | None:
    return names[0] if names else None

def show_settings(settings: Mapping[str, str]) -> None:
    for key, value in settings.items():
        print(key, value)
```

- `Iterable[T]`: فقط نیاز داری بتوانی روی داده پیمایش کنی.
- `Sequence[T]`: ترتیب و دسترسی با index مهم است.
- `Mapping[K, V]`: فقط قرارداد خواندن نگاشت را نیاز داری.
- `list[T]`: وقتی واقعاً به قابلیت‌های قابل‌تغییر list نیاز داری.

**اصل طراحی:** محدودترین قرارداد کافی را بپذیر. اگر تابع فقط پیمایش می‌خواهد، الزام به list انعطاف بی‌دلیل را از بین می‌برد.

## ۴. Union و Literal

`Union` یعنی یک مقدار می‌تواند یکی از چند نوع باشد. در نسخه‌های جدید از `|` استفاده می‌شود.

```python
def normalise_id(value: int | str) -> str:
    return str(value).strip()
```

وقتی مجموعهٔ مقادیر محدود و مشخص است، `Literal` قرارداد را دقیق‌تر می‌کند:

```python
from typing import Literal

Mode = Literal["read", "write", "append"]

def open_mode(mode: Mode) -> None:
    ...
```

`Literal` اعتبارسنجی runtime انجام نمی‌دهد. اگر مقدار از JSON، فرم یا شبکه می‌آید، باید آن را در زمان اجرا بررسی کنی.

## ۵. Type alias و نام‌گذاری قراردادها

```python
type UserId = int  # Python 3.12+

# برای نسخه‌های پایین‌تر:
from typing import TypeAlias
UserId: TypeAlias = int

def get_user(user_id: UserId) -> str:
    return f"user:{user_id}"
```

Alias وقتی مفید است که نام دامنه‌ای معنا را روشن کند. اما alias ساده معمولاً نوع جدید و غیرقابل‌جایگزین ایجاد نمی‌کند؛ برای تمایز واقعی شناسه‌ها می‌توان از `NewType` استفاده کرد:

```python
from typing import NewType

UserId = NewType("UserId", int)
OrderId = NewType("OrderId", int)

def load_user(user_id: UserId) -> None:
    ...

user_id = UserId(10)
order_id = OrderId(10)
```

`NewType` در runtime تقریباً بدون هزینه به مقدار پایه تبدیل می‌شود؛ ارزش اصلی‌اش برای static checker است. آن را با کلاس اعتبارسنجی‌شده اشتباه نگیر.

## ۶. Generic: یک الگوریتم برای چند نوع، بدون از دست‌دادن اطلاعات نوع

فرض کن تابعی می‌خواهی که اولین عضو یک دنباله را برگرداند. اگر ورودی رشته‌ای باشد، خروجی باید رشته باشد؛ اگر ورودی عددی باشد، خروجی عددی.

```python
from collections.abc import Sequence
from typing import TypeVar

T = TypeVar("T")

def first(items: Sequence[T]) -> T:
    if not items:
        raise ValueError("items خالی است")
    return items[0]

name = first(["Ava", "Mina"])  # str
number = first([10, 20, 30])   # int
```

`T` متغیر نوع است. رابطهٔ ورودی و خروجی را حفظ می‌کند؛ در مقابل، استفاده از `Any` این رابطه را پاک می‌کند.

در Python 3.12+ می‌توان generic را با syntax جدید نوشت:

```python
def first[T](items: Sequence[T]) -> T:
    if not items:
        raise ValueError("items خالی است")
    return items[0]
```

برای سازگاری پروژه، syntax را مطابق حداقل نسخهٔ پایتون انتخاب کن.

## ۷. Protocol: قرارداد بر اساس قابلیت، نه شجره‌نامه

گاهی تابع فقط نیاز دارد شیئی متد `read` داشته باشد. لازم نیست کلاس آن از یک کلاس پایهٔ خاص ارث ببرد.

```python
from typing import Protocol

class Reader(Protocol):
    def read(self, size: int = -1) -> str:
        ...

def load_text(reader: Reader) -> str:
    return reader.read()
```

هر کلاسی که از نظر ساختاری این قرارداد را رعایت کند می‌تواند به تابع داده شود؛ لازم نیست صریحاً از `Reader` ارث ببرد.

```python
class MemoryReader:
    def __init__(self, text: str):
        self.text = text

    def read(self, size: int = -1) -> str:
        return self.text if size < 0 else self.text[:size]

print(load_text(MemoryReader("Python")))
```

این رویکرد **structural typing** نام دارد؛ یعنی سازگاری بر اساس شکل و قابلیت‌های شیء سنجیده می‌شود. در مقابل، وراثت و بسیاری از ABCها به رابطهٔ صریح و nominal تکیه دارند.

### Protocol با attribute

```python
class HasName(Protocol):
    name: str

def display(item: HasName) -> str:
    return item.name.upper()
```

اگر فقط خواندن لازم است، attribute را read-only تعریف کن تا قرارداد بی‌جهت سخت‌گیرانه نشود:

```python
from typing import Protocol

class Named(Protocol):
    @property
    def name(self) -> str:
        ...
```

### Protocol پارامتردار

```python
from typing import Protocol, TypeVar

T = TypeVar("T")

class Store(Protocol[T]):
    def get(self, key: str) -> T | None:
        ...

    def save(self, key: str, value: T) -> None:
        ...
```

حالا Store[str] و Store[int] قراردادهای متفاوت و قابل بررسی دارند.

## ۸. Protocol یا ABC؟

از Protocol استفاده کن وقتی:
- می‌خواهی چند پیاده‌سازی مستقل با یک قرارداد مشترک همکاری کنند.
- نمی‌خواهی کلاس‌ها به یک سلسله‌مراتب ارث‌بری وابسته شوند.
- هدف اصلی، بررسی ایستای سازگاری است.

از ABC استفاده کن وقتی:
- می‌خواهی رابطهٔ ارث‌بری صریح باشد.
- متد مشترک یا state مشترک ارائه می‌کنی.
- می‌خواهی در زمان اجرا از abstract class بودن جلوگیری کنی.

Protocol به‌طور معمول تضمین runtime نمی‌دهد. حتی `@runtime_checkable` فقط بررسی ساختاری محدودی برای وجود attributeها انجام می‌دهد و امضا و نوع آن‌ها را به‌طور کامل اعتبارسنجی نمی‌کند.

## ۹. TypedDict برای داده‌های دیکشنری

وقتی ساختار JSON یا دیکشنری مشخصی داری، TypedDict از `dict[str, object]` دقیق‌تر است:

```python
from typing import TypedDict, NotRequired

class UserPayload(TypedDict):
    id: int
    name: str
    nickname: NotRequired[str]

def user_label(payload: UserPayload) -> str:
    nickname = payload.get("nickname")
    return nickname or payload["name"]
```

TypedDict یک کلاس runtime معمولی برای اعتبارسنجی داده نیست. اگر payload از اینترنت یا کاربر می‌آید، وجود کلیدها و نوع مقادیر را واقعاً بررسی کن یا از کتابخانهٔ validation استفاده کن.

## ۱۰. Narrowing: نوع را با شرط قابل اثبات محدود کن

```python
def describe(value: int | str) -> str:
    if isinstance(value, int):
        return f"عدد با دو برابر {value * 2}"
    return value.upper()
```

پس از شرط، checker می‌تواند بفهمد در شاخهٔ اول مقدار int و در شاخهٔ دوم str است. این فرایند type narrowing نام دارد.

برای predicateهای سفارشی می‌توان از `TypeGuard` استفاده کرد:

```python
from typing import TypeGuard

def is_str_list(values: list[object]) -> TypeGuard[list[str]]:
    return all(isinstance(value, str) for value in values)
```

در Python 3.13+، `TypeIs` نیز برای narrowing دوطرفه در دسترس است. انتخاب ابزار باید با نسخهٔ پشتیبانی‌شدهٔ پروژه سازگار باشد.

## ۱۱. Any، object و Never

این سه را با هم اشتباه نگیر:

- `Any`: عملاً بررسی نوع را برای آن مقدار کنار می‌گذارد؛ انتشار آن می‌تواند خطا را پنهان کند.
- `object`: هر شیء پایتونی را می‌پذیرد، اما پیش از استفاده باید نوعش را بررسی کنی.
- `Never`: نشان می‌دهد مسیر عادی بازگشت ندارد، مثلاً تابعی که همیشه exception بالا می‌فرستد.

```python
def parse(value: object) -> int:
    if isinstance(value, int):
        return value
    raise TypeError("عدد لازم است")
```

در کدهای جدی، `object` همراه با narrowing معمولاً از `Any` امن‌تر است.

## ۱۲. Annotation جای validation را نمی‌گیرد

مرزهای ورودی خارجی را نامطمئن فرض کن:

```python
def parse_age(raw: object) -> int:
    if isinstance(raw, bool):
        # bool زیرکلاس int است؛ اگر سن بولی را قبول نمی‌کنی، جدا بررسی کن.
        raise ValueError("سن نامعتبر است")
    if not isinstance(raw, int):
        raise TypeError("سن باید عدد صحیح باشد")
    if not 0 <= raw <= 130:
        raise ValueError("سن خارج از محدوده است")
    return raw
```

نکتهٔ مهم: در پایتون `isinstance(True, int)` برابر True است. اگر دامنهٔ مسئله bool را نمی‌پذیرد، باید آن را صریحاً رد کنی.

برای داده‌های پیچیدهٔ JSON، validation دستی یا کتابخانهٔ schema validation لازم است. type hint به‌تنهایی دادهٔ خراب را امن نمی‌کند.

## ۱۳. اجرای type checker در workflow

یک پروژهٔ تیمی باید:
1. ابزار را انتخاب کند؛ مثلاً mypy یا Pyright.
2. نسخه و تنظیمات را در مخزن ثبت کند.
3. type check را در CI اجرا کند.
4. خطاهای موجود را مرحله‌ای کاهش دهد، نه اینکه همه‌جا `Any` بگذارد.
5. مرزهای خارجی را runtime validate کند.
6. annotationها را هم‌زمان با تغییر قرارداد به‌روز کند.

نمونهٔ فرمان‌ها بسته به ابزار:

```bash
python -m pip install mypy
mypy src
```

یا Pyright را در محیط پروژه نصب و در CI اجرا کن. از انتخاب هم‌زمان چند ابزار بدون دلیل و پیکربندی متناقض پرهیز کن.

## مرحلهٔ تحلیل

کد را بررسی کن:

```python
from typing import Protocol

class Saver(Protocol):
    def save(self, text: str) -> None:
        ...

class ConsoleSaver:
    def save(self, text: str) -> None:
        print(text)

def publish(saver: Saver, message: str) -> None:
    saver.save(message)

publish(ConsoleSaver(), "سلام")
```

پرسش‌ها:
- آیا ConsoleSaver مجبور است از Saver ارث ببرد؟ خیر.
- قرارداد لازم چیست؟ متد save با ورودی str و خروجی None.
- آیا Protocol به‌تنهایی دادهٔ ورودی را در runtime validate می‌کند؟ خیر.

## مرحلهٔ ساخت

یک سامانهٔ اعلان کوچک طراحی کن:

1. یک Protocol به نام `Notifier` تعریف کن که `send(message: str) -> None` داشته باشد.
2. دو پیاده‌سازی مستقل بساز: `ConsoleNotifier` و `MemoryNotifier`.
3. تابع `notify_all` یک iterable از Notifier بگیرد و پیام را برای همه ارسال کند.
4. نوع پیام را str نگه دار و ورودی خالی را طبق تصمیم طراحی مدیریت کن.
5. یک TypedDict برای payload ورودی شامل `message` و `priority` تعریف کن.
6. دادهٔ ورودی را در runtime بررسی کن؛ priority فقط یکی از مقادیر مجاز باشد.
7. با type checker بررسی کن که یک پیاده‌سازی ناقص یا با امضای اشتباه پذیرفته نشود.

---

## اشتباهات رایج

- تصور اینکه annotation جلوی ورودی نامعتبر را در زمان اجرا می‌گیرد.
- استفاده از `Any` برای ساکت‌کردن checker به‌جای حل مشکل.
- الزام به `list[T]` وقتی `Iterable[T]` کافی است.
- استفاده از Protocol برای اعتبارسنجی امنیتی دادهٔ خارجی.
- تصور اینکه `@runtime_checkable` همهٔ امضاها و نوع‌ها را بررسی می‌کند.
- فراموش‌کردن اینکه bool زیرکلاس int است.
- استفاده از syntax جدید بدون تعیین حداقل نسخهٔ Python.
- تعریف Protocol بسیار بزرگ که چند مسئولیت نامرتبط را ترکیب می‌کند.

## جمع‌بندی

Type hintها قرارداد را قابل‌خواندن و قابل‌تحلیل می‌کنند؛ static checker بخشی از خطاها را پیش از اجرا پیدا می‌کند؛ runtime validation از مرزهای اعتماد محافظت می‌کند. Generic رابطهٔ نوع ورودی و خروجی را حفظ می‌کند، Protocol همکاری بر اساس قابلیت را ممکن می‌سازد و TypedDict شکل داده‌های دیکشنری را توصیف می‌کند. هیچ‌کدام جای تست و طراحی درست را نمی‌گیرند.

## واژه‌نامه

- **Annotation:** نشانه‌گذاری نوع در کد.
- **Static analysis:** تحلیل بدون اجرای عادی برنامه.
- **Type narrowing:** محدودکردن نوع ممکن با شرط.
- **Generic:** تعریف کد قابل استفاده برای چند نوع با حفظ اطلاعات نوع.
- **Structural typing:** سازگاری بر اساس قابلیت‌ها و ساختار.
- **Protocol:** تعریف قرارداد ساختاری.
- **Nominal typing:** سازگاری بر اساس نوع یا رابطهٔ ارث‌بری صریح.
- **TypedDict:** توصیف ساختار مورد انتظار یک دیکشنری.
- **Runtime validation:** بررسی واقعی داده هنگام اجرا.

## تمرین‌ها

### تمرین ۱ — چندگزینه‌ای
کدام جمله درست است؟
- الف) Type hint همیشه در runtime enforce می‌شود.
- ب) Protocol الزاماً نیازمند ارث‌بری صریح است.
- ج) Static checker می‌تواند برخی ناسازگاری‌ها را پیش از اجرا پیدا کند.
- د) TypedDict به‌تنهایی JSON را validate می‌کند.

**پاسخ:** ج.

### تمرین ۲ — پیش‌بینی خروجی
```python
def label(value: int | str) -> str:
    if isinstance(value, int):
        return str(value + 1)
    return value.upper()

print(label(4))
print(label("py"))
```
**پاسخ:**
```text
5
PY
```

### تمرین ۳ — پاسخ کوتاه
تفاوت `Iterable[str]` و `list[str]` چیست؟

**پاسخ معیار:** Iterable فقط امکان پیمایش را قرارداد می‌کند؛ list یک ساختار مشخص و قابل‌تغییر با قابلیت‌های فهرست را الزام می‌کند.

### تمرین ۴ — کدنویسی
تابع generic به نام `last_item` بنویس که یک Sequence از T بگیرد و T برگرداند؛ اگر خالی بود ValueError بدهد.

**پاسخ نمونه:**
```python
from collections.abc import Sequence
from typing import TypeVar

T = TypeVar("T")

def last_item(items: Sequence[T]) -> T:
    if not items:
        raise ValueError("items خالی است")
    return items[-1]
```

### تمرین ۵ — اشکال‌زدایی
چرا این کد برای دادهٔ خارجی کافی نیست؟
```python
from typing import TypedDict

class Payload(TypedDict):
    age: int

def process(payload: Payload) -> int:
    return payload["age"]
```

**پاسخ:** TypedDict فقط قرارداد ایستای شکل دیکشنری را توصیف می‌کند. دادهٔ JSON در runtime ممکن است age نداشته باشد یا رشته باشد؛ باید parse و validate شود.

### تمرین ۶ — تحلیل Protocol
یک کلاس دارای متد `send(self, message: str) -> None` است، اما از Protocol مربوطه ارث نبرده. آیا می‌تواند با قرارداد structural سازگار باشد؟

**پاسخ:** بله؛ اگر ساختار و امضای مورد انتظار را رعایت کند، checker می‌تواند آن را سازگار تشخیص دهد.

### تمرین ۷ — طراحی
برای تابعی که فقط روی داده پیمایش می‌کند، چرا Iterable بهتر از list است؟ یک مورد بگو که Sequence لازم باشد.

**پاسخ معیار:** Iterable قرارداد کوچک‌تر و انعطاف‌پذیرتر است؛ برای index یا دسترسی چندباره و ترتیب پایدار می‌توان Sequence خواست.

### تمرین ۸ — پروژه
سامانهٔ اعلان مرحلهٔ ساخت را کامل کن. دو پیاده‌سازی مستقل، Protocol، TypedDict، runtime validation، تست واحد و گزارش type checker را تحویل بده.

**معیار قبولی:** پیاده‌سازی‌ها بدون ارث‌بری صریح پذیرفته شوند؛ پیام نامعتبر رد شود؛ همهٔ اعلان‌ها دریافت شوند؛ پیاده‌سازی ناقص در static check خطا بدهد؛ تست‌های خطا و حالت مرزی وجود داشته باشند.

## آزمون پایانی

۱. سه نقش جداگانهٔ annotation، static checker و runtime validation چیست؟  
۲. چرا Optional با پارامتر دارای مقدار پیش‌فرض یک مفهوم نیست؟  
۳. چه زمانی Iterable را به list ترجیح می‌دهی؟  
۴. Generic چه رابطه‌ای را حفظ می‌کند؟  
۵. تفاوت اصلی Protocol و ABC چیست؟  
۶. چرا TypedDict دادهٔ ورودی شبکه را validate نمی‌کند؟  
۷. تفاوت Any و object چیست؟  
۸. چرا bool در اعتبارسنجی عدد صحیح می‌تواند edge case باشد؟

### پاسخ‌نامهٔ آزمون

۱. annotation قرارداد را بیان می‌کند؛ checker ناسازگاری را ایستا تحلیل می‌کند؛ validation دادهٔ واقعی را هنگام اجرا می‌سنجد.  
۲. Optional به امکان None در نوع اشاره دارد؛ مقدار پیش‌فرض تعیین می‌کند آرگومان را می‌توان حذف کرد.  
۳. وقتی فقط پیمایش لازم است و نمی‌خواهم نوع container را محدود کنم.  
۴. پیوند نوع ورودی و خروجی یا چند جایگاه مرتبط را حفظ می‌کند.  
۵. Protocol سازگاری ساختاری را می‌سنجد؛ ABC معمولاً رابطهٔ صریح و امکان پیاده‌سازی مشترک را فراهم می‌کند.  
۶. TypedDict ابزار type checking است و اعتبارسنج runtime انجام نمی‌دهد.  
۷. Any بررسی نوع را عملاً خاموش می‌کند؛ object امن‌تر است اما پیش از استفاده نیازمند narrowing است.  
۸. چون bool زیرکلاس int است و isinstance(True, int) درست است؛ باید در صورت نامعتبر بودن بولی آن را جدا رد کرد.

## روبریک ۱۰۰ امتیازی

- annotation دقیق و درست: ۱۰
- انتخاب abstraction مناسب collection: ۱۰
- استفادهٔ درست از union و narrowing: ۱۰
- generic با حفظ نوع: ۱۵
- Protocol و دو پیاده‌سازی مستقل: ۲۰
- TypedDict و runtime validation: ۱۵
- تست و edge case: ۱۰
- خوانایی، سازگاری نسخه و مستندسازی: ۱۰

**حد قبولی پیشنهادی:** ۷۰ از ۱۰۰؛ اما پروژه باید همهٔ موارد امنیتی ورودی و تست‌های اصلی را بگذراند.

## آزمون‌های فنی پیشنهادی برای ارزیابی خودکار

- ورودی int و str برای union؛ ورودی نامعتبر برای تابعی که runtime validation دارد.
- Sequence خالی و غیرخالی برای generic.
- پیاده‌سازی Protocol بدون ارث‌بری صریح.
- رد پیاده‌سازی با نام متد یا نوع خروجی اشتباه توسط static checker.
- TypedDict با کلید اجباری مفقود و مقدار با نوع اشتباه در validator.
- bool در تابع پذیرندهٔ int.
- ورودی generator برای تابع پذیرندهٔ Iterable.
- عدم استفادهٔ بی‌دلیل از Any.
- سازگاری syntax با حداقل نسخهٔ پشتیبانی‌شده.

## منابع رسمی

- Python typing: https://docs.python.org/3/library/typing.html
- Python collections.abc: https://docs.python.org/3/library/collections.abc.html
- PEP 544 — Protocols: https://peps.python.org/pep-0544/
- PEP 589 — TypedDict: https://peps.python.org/pep-0589/
- PEP 695 — Type Parameter Syntax: https://peps.python.org/pep-0695/
