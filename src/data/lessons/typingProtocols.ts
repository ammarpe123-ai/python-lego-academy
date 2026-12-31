import type { Lesson } from '../../types';

const ITERABLE_ANSWER =
  'Iterable فقط امکان پیمایش را قرارداد می‌کند؛ list یک ساختار مشخص و قابل‌تغییر با قابلیت‌های فهرست را الزام می‌کند.';

const STRUCTURAL_ANSWER =
  'بله؛ اگر ساختار و امضای مورد انتظار را رعایت کند، checker می‌تواند آن را با Protocol سازگار تشخیص دهد، بدون وراثت صریح.';

const DESIGN_ANSWER =
  'Iterable قرارداد کوچک‌تر و انعطاف‌پذیرتر است و تابع را به هر منبع قابل پیمایش باز می‌کند. وقتی index، دسترسی چندباره یا ترتیب پایدار لازم است، Sequence انتخاب مناسب‌تری است.';

const NOTIFICATION_SOLUTION = `from collections.abc import Iterable
from typing import Literal, Protocol, TypedDict


class Notifier(Protocol):
    def send(self, message: str) -> None:
        ...


class ConsoleNotifier:
    def send(self, message: str) -> None:
        print(message)


class MemoryNotifier:
    def __init__(self) -> None:
        self.messages: list[str] = []

    def send(self, message: str) -> None:
        self.messages.append(message)


class NotificationPayload(TypedDict):
    message: str
    priority: Literal["low", "normal", "high"]


def parse_payload(raw: object) -> NotificationPayload:
    if not isinstance(raw, dict):
        raise TypeError("payload must be a dict")
    message = raw.get("message")
    priority = raw.get("priority")
    if not isinstance(message, str) or not message.strip():
        raise ValueError("message must be a non-empty string")
    if priority not in ("low", "normal", "high"):
        raise ValueError("priority is not allowed")
    return {"message": message, "priority": priority}


def notify_all(notifiers: Iterable[Notifier], message: str) -> None:
    if not isinstance(message, str) or not message.strip():
        raise ValueError("message must be a non-empty string")
    for notifier in notifiers:
        notifier.send(message)`;

export const typingProtocolsLesson: Lesson = {
  id: 'typing-protocols',
  bookId: 'advanced-python',
  chapterId: 'typing-and-protocols',
  number: 4,
  title: 'Type Hints و Protocolها: قراردادها را قبل از اجرا روشن کن',
  summary:
    'annotation را از type checker و runtime validation جدا کن، collectionها و union را دقیق annotate کن، Generic و Protocol بساز و TypedDict را با اعتبارسنجی واقعی ترکیب کن.',
  level: 'advanced',
  durationMinutes: 180,
  objectives: [
    'تفاوت type hint، type checker و اعتبارسنجی زمان اجرا را توضیح بدهی.',
    'نوع‌های ساده، collectionها، union، optional و callable را درست annotation کنی.',
    'از type alias و generic برای حذف تکرار و حفظ دقت استفاده کنی.',
    'قرارداد رفتاری را با Protocol تعریف کنی، بدون تحمیل وراثت.',
    'تفاوت Protocol و ABC را با توجه به trade-off انتخاب کنی.',
    'از TypedDict برای توصیف داده‌های دیکشنری و از TypeGuard یا TypeIs برای narrowing استفاده کنی.',
    'مرزهای ورودی خارجی را در زمان اجرا اعتبارسنجی کنی و به annotation به‌تنهایی اعتماد نکنی.',
  ],
  prerequisites: ['designing-with-dataclasses', 'decorators'],
  skills: ['type hints', 'Protocol', 'TypedDict', 'Generic', 'runtime validation'],
  stages: {
    understand: [
      { kind: 'h', text: 'annotation قولی دربارهٔ شکل داده است، نه قفل زمان اجرا' },
      {
        kind: 'p',
        text:
          'پایتون به‌طور پیش‌فرض پویا است. این کد اجرا می‌شود، حتی اگر نوع ورودی با annotation ناسازگار باشد:',
      },
      {
        kind: 'code',
        code: `def add_tax(price: float) -> float:
    return price * 1.09

print(add_tax("100"))`,
      },
      {
        kind: 'p',
        text:
          'در زمان اجرا خطای TypeError رخ می‌دهد؛ اما دلیلش این نیست که پایتون annotation را enforce کرده است. تابع تلاش کرده رشته را در عدد اعشاری ضرب کند.',
      },
      {
        kind: 'p',
        text:
          'Type hintها برای خواننده، IDE و ابزارهایی مانند mypy و Pyright هستند. آن‌ها می‌توانند پیش از اجرا ناسازگاری را پیدا کنند، اما خود مفسر عموماً آن‌ها را به قانون اجباری تبدیل نمی‌کند. سه مفهوم را جدا نگه دار: Annotation توضیح نوع مورد انتظار است؛ static type checker کد را بدون اجرای مسیرهای معمول تحلیل می‌کند؛ runtime validation دادهٔ واقعی را در مرزهای اعتماد بررسی می‌کند.',
      },
      {
        kind: 'code',
        code: `def greet(name: str) -> str:
    return f"سلام {name}"

greet(42)  # ابزار type checking باید هشدار دهد`,
      },
      {
        kind: 'p',
        text:
          'ممکن است اجرای تابع در این مثال به‌خاطر تبدیل ضمنی رشته‌ای f-string موفق شود؛ این موفقیت به معنی درست‌بودن فراخوانی از نظر قرارداد نیست. type checker کیفیت قرارداد را بررسی می‌کند، نه فقط اینکه آیا یک ورودی تصادفاً اجرا می‌شود.',
      },
      { kind: 'h', text: 'نوع‌های پایه و collectionها' },
      {
        kind: 'code',
        code: `def average(values: list[float]) -> float:
    if not values:
        raise ValueError("فهرست نباید خالی باشد")
    return sum(values) / len(values)

def find_user(user_id: int) -> dict[str, str] | None:
    if user_id == 1:
        return {"name": "Ava"}
    return None`,
      },
      {
        kind: 'p',
        text:
          'در Python 3.9 به بعد می‌توان از list[int] و dict[str, int] استفاده کرد. در نسخه‌های قدیمی‌تر معمولاً List و Dict از typing استفاده می‌شدند. T | None در Python 3.10+ شکل کوتاه‌تر Optional[T] است. Optional به معنی «ممکن است مقدار نداشته باشد» است، نه «پارامتر اختیاری با مقدار پیش‌فرض».',
      },
      {
        kind: 'code',
        code: `def load_config(path: str | None = None) -> dict[str, str]:
    ...`,
      },
      {
        kind: 'p',
        text:
          'اینجا پارامتر اختیاری است چون مقدار پیش‌فرض دارد؛ نوع آن هم می‌تواند رشته یا None باشد.',
      },
      { kind: 'h', text: 'tuple، set، mapping و iterable' },
      {
        kind: 'code',
        code: `from collections.abc import Iterable, Mapping, Sequence

def print_names(names: Iterable[str]) -> None:
    for name in names:
        print(name)

def first_name(names: Sequence[str]) -> str | None:
    return names[0] if names else None

def show_settings(settings: Mapping[str, str]) -> None:
    for key, value in settings.items():
        print(key, value)`,
      },
      {
        kind: 'list',
        items: [
          'Iterable[T]: فقط نیاز داری بتوانی روی داده پیمایش کنی.',
          'Sequence[T]: ترتیب و دسترسی با index مهم است.',
          'Mapping[K, V]: فقط قرارداد خواندن نگاشت را نیاز داری.',
          'list[T]: وقتی واقعاً به قابلیت‌های قابل‌تغییر list نیاز داری.',
        ],
      },
      {
        kind: 'callout',
        tone: 'tip',
        title: 'اصل طراحی',
        text:
          'محدودترین قرارداد کافی را بپذیر. اگر تابع فقط پیمایش می‌خواهد، الزام به list انعطاف بی‌دلیل را از بین می‌برد.',
      },
      { kind: 'h', text: 'Union و Literal' },
      {
        kind: 'p',
        text:
          'Union یعنی یک مقدار می‌تواند یکی از چند نوع باشد. در نسخه‌های جدید از | استفاده می‌شود. وقتی مجموعهٔ مقادیر محدود و مشخص است، Literal قرارداد را دقیق‌تر می‌کند.',
      },
      {
        kind: 'code',
        code: `from typing import Literal

def normalise_id(value: int | str) -> str:
    return str(value).strip()

Mode = Literal["read", "write", "append"]

def open_mode(mode: Mode) -> None:
    ...`,
      },
      {
        kind: 'p',
        text:
          'Literal اعتبارسنجی runtime انجام نمی‌دهد. اگر مقدار از JSON، فرم یا شبکه می‌آید، باید آن را در زمان اجرا بررسی کنی.',
      },
      { kind: 'h', text: 'Type alias و نام‌گذاری قراردادها' },
      {
        kind: 'code',
        code: `type UserId = int  # Python 3.12+

# برای نسخه‌های پایین‌تر:
from typing import TypeAlias
UserId: TypeAlias = int

def get_user(user_id: UserId) -> str:
    return f"user:{user_id}"`,
      },
      {
        kind: 'p',
        text:
          'Alias وقتی مفید است که نام دامنه‌ای معنا را روشن کند. اما alias ساده معمولاً نوع جدید و غیرقابل‌جایگزین ایجاد نمی‌کند؛ برای تمایز واقعی شناسه‌ها می‌توان از NewType استفاده کرد. NewType در runtime تقریباً بدون هزینه به مقدار پایه تبدیل می‌شود؛ ارزش اصلی‌اش برای static checker است. آن را با کلاس اعتبارسنجی‌شده اشتباه نگیر.',
      },
      {
        kind: 'code',
        code: `from typing import NewType

UserId = NewType("UserId", int)
OrderId = NewType("OrderId", int)

def load_user(user_id: UserId) -> None:
    ...

user_id = UserId(10)
order_id = OrderId(10)`,
      },
      { kind: 'h', text: 'Generic: یک الگوریتم برای چند نوع' },
      {
        kind: 'code',
        code: `from collections.abc import Sequence
from typing import TypeVar

T = TypeVar("T")

def first(items: Sequence[T]) -> T:
    if not items:
        raise ValueError("items خالی است")
    return items[0]

name = first(["Ava", "Mina"])  # str
number = first([10, 20, 30])   # int`,
      },
      {
        kind: 'p',
        text:
          'T متغیر نوع است. رابطهٔ ورودی و خروجی را حفظ می‌کند؛ در مقابل، استفاده از Any این رابطه را پاک می‌کند. در Python 3.12+ می‌توان generic را با syntax جدید def first[T](items: Sequence[T]) -> T نوشت. برای سازگاری پروژه، syntax را مطابق حداقل نسخهٔ پایتون انتخاب کن.',
      },
      {
        kind: 'code',
        code: `def first[T](items: Sequence[T]) -> T:
    if not items:
        raise ValueError("items خالی است")
    return items[0]`,
      },
      { kind: 'h', text: 'Protocol: قرارداد بر اساس قابلیت، نه شجره‌نامه' },
      {
        kind: 'p',
        text:
          'گاهی تابع فقط نیاز دارد شیئی متد read داشته باشد. لازم نیست کلاس آن از یک کلاس پایهٔ خاص ارث ببرد. هر کلاسی که از نظر ساختاری این قرارداد را رعایت کند می‌تواند به تابع داده شود؛ لازم نیست صریحاً از Reader ارث ببرد. این رویکرد structural typing نام دارد؛ سازگاری بر اساس شکل و قابلیت‌های شیء سنجیده می‌شود.',
      },
      {
        kind: 'code',
        code: `from typing import Protocol

class Reader(Protocol):
    def read(self, size: int = -1) -> str:
        ...

class MemoryReader:
    def __init__(self, text: str):
        self.text = text

    def read(self, size: int = -1) -> str:
        return self.text if size < 0 else self.text[:size]

def load_text(reader: Reader) -> str:
    return reader.read()

print(load_text(MemoryReader("Python")))`,
      },
      { kind: 'output', text: 'Python' },
      {
        kind: 'p',
        text:
          'Protocol با attribute نیز ممکن است. اگر فقط خواندن لازم است، attribute را read-only تعریف کن تا قرارداد بی‌جهت سخت‌گیرانه نشود. Protocol پارامتردار مانند Store[T] قراردادهای متفاوت و قابل بررسی می‌سازد.',
      },
      {
        kind: 'code',
        code: `class HasName(Protocol):
    name: str

def display(item: HasName) -> str:
    return item.name.upper()

class Named(Protocol):
    @property
    def name(self) -> str:
        ...`,
      },
      {
        kind: 'code',
        code: `from typing import Protocol, TypeVar

T = TypeVar("T")

class Store(Protocol[T]):
    def get(self, key: str) -> T | None:
        ...

    def save(self, key: str, value: T) -> None:
        ...`,
      },
      { kind: 'h', text: 'Protocol یا ABC؟' },
      {
        kind: 'table',
        headers: ['انتخاب', 'چه زمانی'],
        rows: [
          ['Protocol', 'چند پیاده‌سازی مستقل با قرارداد مشترک؛ بدون وابستگی به سلسله‌مراتب ارث‌بری؛ بررسی ایستای سازگاری.'],
          ['ABC', 'رابطهٔ ارث‌بری صریح؛ متد یا state مشترک؛ جلوگیری از ساخت نمونهٔ abstract در runtime.'],
        ],
      },
      {
        kind: 'callout',
        tone: 'warning',
        title: 'Protocol جای امنیت نیست',
        text:
          'Protocol به‌طور معمول تضمین runtime نمی‌دهد. حتی @runtime_checkable فقط بررسی ساختاری محدودی برای وجود attributeها انجام می‌دهد و امضا و نوع آن‌ها را به‌طور کامل اعتبارسنجی نمی‌کند.',
      },
      { kind: 'h', text: 'TypedDict برای داده‌های دیکشنری' },
      {
        kind: 'code',
        code: `from typing import TypedDict, NotRequired

class UserPayload(TypedDict):
    id: int
    name: str
    nickname: NotRequired[str]

def user_label(payload: UserPayload) -> str:
    nickname = payload.get("nickname")
    return nickname or payload["name"]`,
      },
      {
        kind: 'p',
        text:
          'TypedDict یک کلاس runtime معمولی برای اعتبارسنجی داده نیست. اگر payload از اینترنت یا کاربر می‌آید، وجود کلیدها و نوع مقادیر را واقعاً بررسی کن یا از کتابخانهٔ validation استفاده کن.',
      },
      { kind: 'h', text: 'Narrowing: نوع را با شرط قابل اثبات محدود کن' },
      {
        kind: 'code',
        code: `def describe(value: int | str) -> str:
    if isinstance(value, int):
        return f"عدد با دو برابر {value * 2}"
    return value.upper()`,
      },
      {
        kind: 'p',
        text:
          'پس از شرط، checker می‌تواند بفهمد در شاخهٔ اول مقدار int و در شاخهٔ دوم str است. این فرایند type narrowing نام دارد. برای predicateهای سفارشی می‌توان از TypeGuard استفاده کرد؛ در Python 3.13+ TypeIs نیز برای narrowing دوطرفه در دسترس است.',
      },
      {
        kind: 'code',
        code: `from typing import TypeGuard

def is_str_list(values: list[object]) -> TypeGuard[list[str]]:
    return all(isinstance(value, str) for value in values)`,
      },
      { kind: 'h', text: 'Any، object و Never' },
      {
        kind: 'list',
        items: [
          'Any: عملاً بررسی نوع را برای آن مقدار کنار می‌گذارد؛ انتشار آن می‌تواند خطا را پنهان کند.',
          'object: هر شیء پایتونی را می‌پذیرد، اما پیش از استفاده باید نوعش را بررسی کنی.',
          'Never: نشان می‌دهد مسیر عادی بازگشت ندارد، مثلاً تابعی که همیشه exception بالا می‌فرستد.',
        ],
      },
      {
        kind: 'code',
        code: `def parse(value: object) -> int:
    if isinstance(value, int):
        return value
    raise TypeError("عدد لازم است")`,
      },
      {
        kind: 'p',
        text:
          'در کدهای جدی، object همراه با narrowing معمولاً از Any امن‌تر است.',
      },
      { kind: 'h', text: 'Annotation جای validation را نمی‌گیرد' },
      {
        kind: 'code',
        code: `def parse_age(raw: object) -> int:
    if isinstance(raw, bool):
        # bool زیرکلاس int است؛ اگر سن بولی را قبول نمی‌کنی، جدا بررسی کن.
        raise ValueError("سن نامعتبر است")
    if not isinstance(raw, int):
        raise TypeError("سن باید عدد صحیح باشد")
    if not 0 <= raw <= 130:
        raise ValueError("سن خارج از محدوده است")
    return raw`,
      },
      {
        kind: 'p',
        text:
          'در پایتون isinstance(True, int) برابر True است. اگر دامنهٔ مسئله bool را نمی‌پذیرد، باید آن را صریحاً رد کنی. برای داده‌های پیچیدهٔ JSON، validation دستی یا کتابخانهٔ schema validation لازم است. type hint به‌تنهایی دادهٔ خراب را امن نمی‌کند.',
      },
      { kind: 'h', text: 'اجرای type checker در workflow' },
      {
        kind: 'list',
        ordered: true,
        items: [
          'ابزار را انتخاب کن؛ مثلاً mypy یا Pyright.',
          'نسخه و تنظیمات را در مخزن ثبت کن.',
          'type check را در CI اجرا کن.',
          'خطاهای موجود را مرحله‌ای کاهش بده، نه اینکه همه‌جا Any بگذاری.',
          'مرزهای خارجی را runtime validate کن.',
          'annotationها را هم‌زمان با تغییر قرارداد به‌روز کن.',
        ],
      },
      {
        kind: 'code',
        code: `python -m pip install mypy
mypy src`,
      },
      {
        kind: 'p',
        text:
          'یا Pyright را در محیط پروژه نصب و در CI اجرا کن. از انتخاب هم‌زمان چند ابزار بدون دلیل و پیکربندی متناقض پرهیز کن.',
      },
    ],
    analyze: [
      { kind: 'h', text: 'تحلیل Protocol' },
      {
        kind: 'code',
        code: `from typing import Protocol

class Saver(Protocol):
    def save(self, text: str) -> None:
        ...

class ConsoleSaver:
    def save(self, text: str) -> None:
        print(text)

def publish(saver: Saver, message: str) -> None:
    saver.save(message)

publish(ConsoleSaver(), "سلام")`,
      },
      {
        kind: 'list',
        items: [
          'آیا ConsoleSaver مجبور است از Saver ارث ببرد؟ خیر.',
          'قرارداد لازم چیست؟ متد save با ورودی str و خروجی None.',
          'آیا Protocol به‌تنهایی دادهٔ ورودی را در runtime validate می‌کند؟ خیر.',
        ],
      },
    ],
    build: [
      { kind: 'h', text: 'مرحلهٔ ساخت: سامانهٔ اعلان' },
      {
        kind: 'list',
        ordered: true,
        items: [
          'یک Protocol به نام Notifier تعریف کن که send(message: str) -> None داشته باشد.',
          'دو پیاده‌سازی مستقل بساز: ConsoleNotifier و MemoryNotifier.',
          'تابع notify_all یک iterable از Notifier بگیرد و پیام را برای همه ارسال کند.',
          'نوع پیام را str نگه دار و ورودی خالی را طبق تصمیم طراحی مدیریت کن.',
          'یک TypedDict برای payload ورودی شامل message و priority تعریف کن.',
          'دادهٔ ورودی را در runtime بررسی کن؛ priority فقط یکی از مقادیر مجاز باشد.',
          'با type checker بررسی کن که یک پیاده‌سازی ناقص یا با امضای اشتباه پذیرفته نشود.',
        ],
      },
      {
        kind: 'callout',
        tone: 'tip',
        title: 'مرز اعتماد',
        text:
          'Protocol و TypedDict قرارداد را برای انسان و checker روشن می‌کنند، اما داده‌ای که از شبکه می‌آید باید در runtime با بررسی نوع، کلید و دامنه اعتبارسنجی شود.',
      },
    ],
    verify: [
      {
        kind: 'p',
        text:
          'این درس هشت تمرین دارد. کدها با assertionهای واقعی بررسی می‌شوند؛ آزمون پایانی و روبریک برای ارزیابی انسانی جداگانه آمده‌اند.',
      },
      { kind: 'h', text: 'آزمون پایانی' },
      {
        kind: 'table',
        headers: ['پرسش', 'پاسخ'],
        rows: [
          ['سه نقش جداگانهٔ annotation، static checker و runtime validation چیست؟', 'annotation قرارداد را بیان می‌کند؛ checker ناسازگاری را ایستا تحلیل می‌کند؛ validation دادهٔ واقعی را هنگام اجرا می‌سنجد.'],
          ['چرا Optional با پارامتر دارای مقدار پیش‌فرض یک مفهوم نیست؟', 'Optional به امکان None در نوع اشاره دارد؛ مقدار پیش‌فرض تعیین می‌کند آرگومان را می‌توان حذف کرد.'],
          ['چه زمانی Iterable را به list ترجیح می‌دهی؟', 'وقتی فقط پیمایش لازم است و نمی‌خواهم نوع container را محدود کنم.'],
          ['Generic چه رابطه‌ای را حفظ می‌کند؟', 'پیوند نوع ورودی و خروجی یا چند جایگاه مرتبط را حفظ می‌کند.'],
          ['تفاوت اصلی Protocol و ABC چیست؟', 'Protocol سازگاری ساختاری را می‌سنجد؛ ABC معمولاً رابطهٔ صریح و امکان پیاده‌سازی مشترک را فراهم می‌کند.'],
          ['چرا TypedDict دادهٔ ورودی شبکه را validate نمی‌کند؟', 'TypedDict ابزار type checking است و اعتبارسنج runtime انجام نمی‌دهد.'],
          ['تفاوت Any و object چیست؟', 'Any بررسی نوع را عملاً خاموش می‌کند؛ object امن‌تر است اما پیش از استفاده نیازمند narrowing است.'],
          ['چرا bool در اعتبارسنجی عدد صحیح می‌تواند edge case باشد؟', 'چون bool زیرکلاس int است و isinstance(True, int) درست است؛ باید در صورت نامعتبر بودن بولی آن را جدا رد کرد.'],
        ],
      },
      { kind: 'h', text: 'روبریک ۱۰۰ امتیازی' },
      {
        kind: 'table',
        headers: ['بخش', 'امتیاز'],
        rows: [
          ['annotation دقیق و درست', '10'],
          ['انتخاب abstraction مناسب collection', '10'],
          ['استفادهٔ درست از union و narrowing', '10'],
          ['generic با حفظ نوع', '15'],
          ['Protocol و دو پیاده‌سازی مستقل', '20'],
          ['TypedDict و runtime validation', '15'],
          ['تست و edge case', '10'],
          ['خوانایی، سازگاری نسخه و مستندسازی', '10'],
        ],
      },
      {
        kind: 'callout',
        tone: 'warning',
        title: 'حد قبولی',
        text:
          'حد قبولی پیشنهادی ۷۰ از ۱۰۰ است؛ اما پروژه باید همهٔ موارد امنیتی ورودی و تست‌های اصلی را بگذراند. این نمره جایگزین اجرای واقعی تست‌ها نیست.',
      },
      { kind: 'h', text: 'آزمون‌های فنی پیشنهادی برای ارزیابی خودکار' },
      {
        kind: 'list',
        items: [
          'ورودی int و str برای union؛ ورودی نامعتبر برای تابعی که runtime validation دارد.',
          'Sequence خالی و غیرخالی برای generic.',
          'پیاده‌سازی Protocol بدون ارث‌بری صریح.',
          'رد پیاده‌سازی با نام متد یا نوع خروجی اشتباه توسط static checker.',
          'TypedDict با کلید اجباری مفقود و مقدار با نوع اشتباه در validator.',
          'bool در تابع پذیرندهٔ int.',
          'ورودی generator برای تابع پذیرندهٔ Iterable.',
          'عدم استفادهٔ بی‌دلیل از Any.',
          'سازگاری syntax با حداقل نسخهٔ پشتیبانی‌شده.',
        ],
      },
    ],
  },
  perspectives: {
    beginner:
      'annotation به انسان و ابزار می‌گوید چه نوعی انتظار داری؛ اما جلوی دادهٔ خراب را در runtime نمی‌گیرد. برای ورودی کاربر یا شبکه باید خودت بررسی کنی.',
    intermediate:
      'قرارداد کوچک‌تر را انتخاب کن: Iterable به‌جای list وقتی فقط پیمایش لازم است. Generic رابطهٔ ورودی و خروجی را حفظ می‌کند. Protocol سازگاری ساختاری می‌دهد و TypedDict شکل دیکشنری را توصیف می‌کند.',
    advanced:
      'مرزهای اعتماد را صریح جدا کن: annotation و checker برای طراحی و تحلیل، validator برای دادهٔ خارجی. Protocol را کوچک و cohesive نگه دار، Any را محدود کن و نسخهٔ syntax را با حداقل Python هماهنگ کن.',
  },
  examples: [
    {
      id: 'typing-average',
      title: 'collection و union',
      code: `def average(values: list[float]) -> float:
    if not values:
        raise ValueError("فهرست نباید خالی باشد")
    return sum(values) / len(values)

def find_user(user_id: int) -> dict[str, str] | None:
    if user_id == 1:
        return {"name": "Ava"}
    return None

print(average([2.0, 4.0]))
print(find_user(1))`,
      expectedOutput: '3.0\n{\'name\': \'Ava\'}',
      editable: true,
    },
    {
      id: 'typing-iterable',
      title: 'Iterable، Sequence و Mapping',
      code: `from collections.abc import Iterable, Mapping, Sequence

def total(values: Iterable[int]) -> int:
    return sum(values)

def first_name(names: Sequence[str]) -> str | None:
    return names[0] if names else None

def setting(settings: Mapping[str, str], key: str) -> str | None:
    return settings.get(key)

print(total(number for number in range(4)))
print(first_name(("Ava", "Mina")))
print(setting({"theme": "dark"}, "theme"))`,
      expectedOutput: '6\nAva\ndark',
      editable: true,
    },
    {
      id: 'typing-generic',
      title: 'Generic با TypeVar',
      code: `from collections.abc import Sequence
from typing import TypeVar

T = TypeVar("T")

def first(items: Sequence[T]) -> T:
    if not items:
        raise ValueError("items خالی است")
    return items[0]

print(first(["Ava", "Mina"]))
print(first([10, 20, 30]))`,
      expectedOutput: 'Ava\n10',
      editable: true,
    },
    {
      id: 'typing-protocol',
      title: 'Protocol بدون وراثت صریح',
      code: `from typing import Protocol

class Reader(Protocol):
    def read(self, size: int = -1) -> str:
        ...

class MemoryReader:
    def __init__(self, text: str):
        self.text = text

    def read(self, size: int = -1) -> str:
        return self.text if size < 0 else self.text[:size]

def load_text(reader: Reader) -> str:
    return reader.read()

print(load_text(MemoryReader("Python")))`,
      expectedOutput: 'Python',
      editable: true,
    },
    {
      id: 'typing-typeddict',
      title: 'TypedDict و کلید اختیاری',
      code: `from typing import TypedDict, NotRequired

class UserPayload(TypedDict):
    id: int
    name: str
    nickname: NotRequired[str]

def user_label(payload: UserPayload) -> str:
    nickname = payload.get("nickname")
    return nickname or payload["name"]

print(user_label({"id": 1, "name": "Ava"}))
print(user_label({"id": 1, "name": "Ava", "nickname": "Avi"}))`,
      expectedOutput: 'Ava\nAvi',
      editable: true,
    },
    {
      id: 'typing-narrowing',
      title: 'narrowing با isinstance',
      code: `def describe(value: int | str) -> str:
    if isinstance(value, int):
        return f"عدد با دو برابر {value * 2}"
    return value.upper()

print(describe(4))
print(describe("py"))`,
      expectedOutput: 'عدد با دو برابر 8\nPY',
      editable: true,
    },
    {
      id: 'typing-validation',
      title: 'اعتبارسنجی runtime با bool',
      code: `def parse_age(raw: object) -> int:
    if isinstance(raw, bool):
        raise ValueError("سن نامعتبر است")
    if not isinstance(raw, int):
        raise TypeError("سن باید عدد صحیح باشد")
    if not 0 <= raw <= 130:
        raise ValueError("سن خارج از محدوده است")
    return raw

print(parse_age(30))
try:
    parse_age(True)
except ValueError:
    print("bool رد شد")`,
      expectedOutput: '30\nbool رد شد',
      editable: true,
    },
  ],
  exercises: [
    {
      id: 'typing-mc-contract',
      type: 'multiple-choice',
      title: 'کدام جمله درست است؟',
      prompt: 'کدام جمله دربارهٔ type hint و Protocol درست است؟',
      options: [
        'Type hint همیشه در runtime enforce می‌شود.',
        'Protocol الزاماً نیازمند ارث‌بری صریح است.',
        'Static checker می‌تواند برخی ناسازگاری‌ها را پیش از اجرا پیدا کند.',
        'TypedDict به‌تنهایی JSON را validate می‌کند.',
      ],
      correctIndex: 2,
      optionExplanations: [
        'نادرست: annotation معمولاً در runtime enforce نمی‌شود.',
        'نادرست: Protocol بر سازگاری ساختاری تکیه دارد.',
        'درست: checker برخی ناسازگاری‌ها را بدون اجرای برنامه تحلیل می‌کند.',
        'نادرست: TypedDict یک قرارداد ایستاست، نه validator داده.',
      ],
      hints: ['annotation و runtime validation دو چیزند.', 'Protocol به وراثت صریح نیاز ندارد.'],
      solution: 'Static checker می‌تواند برخی ناسازگاری‌ها را پیش از اجرا پیدا کند.',
      explanation: 'type checker ابزار تحلیل ایستاست؛ خود مفسر annotation را به قانون runtime تبدیل نمی‌کند.',
    },
    {
      id: 'typing-predict-label',
      type: 'predict-output',
      title: 'خروجی label را پیش‌بینی کن',
      prompt: 'خروجی را دقیق بنویس؛ هر خروجی در یک خط.',
      code: `def label(value: int | str) -> str:
    if isinstance(value, int):
        return str(value + 1)
    return value.upper()

print(label(4))
print(label("py"))`,
      expectedOutput: '5\nPY',
      hints: ['isinstance(4, int) درست است.', 'رشته upper می‌شود.'],
      solution: '5\nPY',
      explanation: 'شاخهٔ int مقدار 4 را یک واحد افزایش می‌دهد و شاخهٔ str رشته را بزرگ می‌کند.',
    },
    {
      id: 'typing-short-iterable',
      type: 'short-answer',
      title: 'Iterable یا list؟',
      prompt: 'تفاوت Iterable[str] و list[str] چیست؟',
      acceptedAnswers: [ITERABLE_ANSWER, 'Iterable فقط پیمایش', 'list ساختار مشخص'],
      hints: ['قرارداد را کوچک نگه دار.', 'list قابلیت‌های بیشتری الزام می‌کند.'],
      solution: ITERABLE_ANSWER,
      explanation:
        'Iterable فقط پیمایش را می‌خواهد؛ list یک container مشخص و mutable را الزام می‌کند و انعطاف را کم می‌کند.',
    },
    {
      id: 'typing-code-last-item',
      type: 'code',
      title: 'تابع generic last_item',
      prompt:
        'تابع generic به نام last_item بنویس که یک Sequence از T بگیرد و T برگرداند؛ اگر خالی بود ValueError بدهد.',
      starterCode: `from collections.abc import Sequence
from typing import TypeVar

T = TypeVar("T")


def last_item(items: Sequence[T]) -> T:
    pass`,
      tests: `assert last_item([1, 2, 3]) == 3
assert last_item(("a", "b")) == "b"
assert last_item("py") == "y"
assert last_item([None]) is None

try:
    last_item([])
except ValueError:
    pass
else:
    raise AssertionError("empty sequence must raise ValueError")`,
      hints: ['از items[-1] استفاده کن.', 'پیش از دسترسی، خالی‌بودن را بررسی کن.'],
      solution: `from collections.abc import Sequence
from typing import TypeVar

T = TypeVar("T")


def last_item(items: Sequence[T]) -> T:
    if not items:
        raise ValueError("items خالی است")
    return items[-1]`,
      explanation:
        'Sequence امکان index و len را می‌دهد؛ بررسی خالی‌بودن پیش از items[-1] از IndexError جلوگیری می‌کند.',
      independent: true,
    },
    {
      id: 'typing-debug-payload',
      type: 'debug',
      title: 'TypedDict را validator نکن',
      prompt:
        'این کد برای دادهٔ خارجی کافی نیست. آن را طوری اصلاح کن که کلید گمشده، نوع اشتباه، bool و مقدار خارج از محدوده را در runtime رد کند.',
      starterCode: `from typing import TypedDict


class Payload(TypedDict):
    age: int


def process(payload: Payload) -> int:
    return payload["age"]`,
      tests: `def expect_error(function, exception, label):
    try:
        function()
    except exception:
        return
    raise AssertionError(label)

assert process({"age": 30}) == 30
assert process({"age": 0}) == 0
assert process({"age": 130}) == 130
expect_error(lambda: process({}), (TypeError, ValueError), "missing age must fail")
expect_error(lambda: process({"age": "30"}), (TypeError, ValueError), "string age must fail")
expect_error(lambda: process({"age": True}), (TypeError, ValueError), "bool must fail")
expect_error(lambda: process({"age": -1}), ValueError, "negative age must fail")
expect_error(lambda: process({"age": 131}), ValueError, "too-large age must fail")`,
      hints: ['payload.get("age") را بگیر و نوعش را بررسی کن.', 'bool زیرکلاس int است؛ جدا رد کن.', 'محدودهٔ ۰ تا ۱۳۰ را بررسی کن.'],
      solution: `from typing import TypedDict


class Payload(TypedDict):
    age: int


def process(payload: Payload) -> int:
    if not isinstance(payload, dict):
        raise TypeError("payload must be a dict")
    age = payload.get("age")
    if isinstance(age, bool) or not isinstance(age, int):
        raise TypeError("age must be an integer")
    if not 0 <= age <= 130:
        raise ValueError("age out of range")
    return age`,
      explanation:
        'TypedDict فقط قرارداد ایستاست. process اکنون وجود کلید، نوع، bool و دامنه را در runtime بررسی می‌کند.',
    },
    {
      id: 'typing-short-protocol',
      type: 'short-answer',
      title: 'Protocol بدون وراثت',
      prompt:
        'یک کلاس دارای متد send(self, message: str) -> None است، اما از Protocol مربوطه ارث نبرده. آیا می‌تواند با قرارداد structural سازگار باشد؟',
      acceptedAnswers: [STRUCTURAL_ANSWER, 'بله', 'سازگار ساختاری'],
      hints: ['Protocol بر شکل و قابلیت تکیه دارد.', 'وراثت صریح شرط نیست.'],
      solution: STRUCTURAL_ANSWER,
      explanation:
        'Protocol سازگاری ساختاری را می‌سنجد؛ کلاس بدون وراثت صریح می‌تواند قرارداد را رعایت کند.',
    },
    {
      id: 'typing-short-design',
      type: 'short-answer',
      title: 'Iterable یا Sequence؟',
      prompt:
        'برای تابعی که فقط روی داده پیمایش می‌کند، چرا Iterable بهتر از list است؟ یک مورد بگو که Sequence لازم باشد.',
      acceptedAnswers: [DESIGN_ANSWER, 'Iterable انعطاف‌پذیرتر است', 'Sequence برای index'],
      hints: ['قرارداد کوچک‌تر، وابستگی کمتری می‌سازد.', 'index و ترتیب پایدار به Sequence نیاز دارد.'],
      solution: DESIGN_ANSWER,
      explanation:
        'Iterable فقط پیمایش می‌خواهد؛ Sequence وقتی لازم است که index یا دسترسی چندباره و ترتیب پایدار بخشی از قرارداد باشد.',
    },
    {
      id: 'typing-code-notifier',
      type: 'code',
      title: 'سامانهٔ اعلان با Protocol و TypedDict',
      prompt:
        'Notifier را به‌صورت Protocol، دو پیاده‌سازی ConsoleNotifier و MemoryNotifier، TypedDict payload، parse_payload با validation و notify_all را بساز. پیاده‌سازی‌ها نباید از Protocol ارث ببرند.',
      starterCode: `from collections.abc import Iterable
from typing import Literal, Protocol, TypedDict


class Notifier(Protocol):
    def send(self, message: str) -> None:
        ...


class ConsoleNotifier:
    pass


class MemoryNotifier:
    pass


class NotificationPayload(TypedDict):
    message: str
    priority: Literal["low", "normal", "high"]


def parse_payload(raw: object) -> NotificationPayload:
    pass


def notify_all(notifiers: Iterable[Notifier], message: str) -> None:
    pass`,
      tests: `import io
from contextlib import redirect_stdout

memory = MemoryNotifier()
buffer = io.StringIO()
with redirect_stdout(buffer):
    notify_all([ConsoleNotifier(), memory], "سلام")
assert buffer.getvalue() == "سلام\\n"
assert memory.messages == ["سلام"]
assert Notifier not in ConsoleNotifier.__mro__, "ConsoleNotifier must not inherit the Protocol"
assert Notifier not in MemoryNotifier.__mro__, "MemoryNotifier must not inherit the Protocol"

def expect_error(function, exception, label):
    try:
        function()
    except exception:
        return
    raise AssertionError(label)

valid = parse_payload({"message": "هشدار", "priority": "high"})
assert valid["message"] == "هشدار"
assert valid["priority"] == "high"
assert parse_payload({"message": "x", "priority": "low", "extra": 1})["priority"] == "low"
expect_error(lambda: parse_payload("bad"), TypeError, "non-dict payload must fail")
expect_error(lambda: parse_payload({"priority": "high"}), ValueError, "missing message must fail")
expect_error(lambda: parse_payload({"message": "   ", "priority": "low"}), ValueError, "blank message must fail")
expect_error(lambda: parse_payload({"message": 3, "priority": "low"}), ValueError, "non-string message must fail")
expect_error(lambda: parse_payload({"message": "x", "priority": "urgent"}), ValueError, "bad priority must fail")
expect_error(lambda: notify_all([memory], ""), ValueError, "blank notify message must fail")`,
      hints: [
        'ConsoleNotifier پیام را چاپ می‌کند و MemoryNotifier آن را در self.messages نگه می‌دارد.',
        'parse_payload باید dict بودن، message غیرخالی و priority مجاز را بررسی کند.',
        'notify_all باید پیام خالی را رد کند و برای همهٔ notifierها send را صدا بزند.',
      ],
      solution: NOTIFICATION_SOLUTION,
      explanation:
        'Protocol قرارداد ساختاری می‌دهد، TypedDict شکل payload را توصیف می‌کند و parse_payload مرز اعتماد را در runtime اعتبارسنجی می‌کند. هیچ پیاده‌سازی مجبور به وراثت از Protocol نیست.',
      independent: true,
    },
  ],
  contentLocale: 'fa',
  analogy:
    'Type hint مثل نقشهٔ راه است، نه دیوار بتنی: مسیر درست را نشان می‌دهد و ابزار می‌تواند ناسازگاری را ببیند، اما دادهٔ واقعی هنوز باید در دروازهٔ runtime بازرسی شود. Protocol مثل قرارداد رفتاری است: مهم است که شیء چه کاری می‌تواند انجام دهد، نه اینکه در کدام خانواده به دنیا آمده است.',
  keyTerms: [
    { term: 'annotation', definition: 'نشانه‌گذاری نوع مورد انتظار در کد که معمولاً در runtime enforce نمی‌شود.' },
    { term: 'static type checker', definition: 'ابزاری که کد را بدون اجرای عادی تحلیل می‌کند و ناسازگاری نوع را گزارش می‌دهد.' },
    { term: 'runtime validation', definition: 'بررسی واقعی نوع و ساختار داده در زمان اجرا، مخصوصاً در مرزهای اعتماد.' },
    { term: 'Protocol', definition: 'تعریف قرارداد ساختاری بر اساس متدها و attributeها، بدون نیاز به وراثت صریح.' },
    { term: 'TypedDict', definition: 'توصیف شکل و نوع کلیدهای یک دیکشنری برای type checker.' },
    { term: 'generic', definition: 'کد قابل استفاده برای چند نوع با حفظ رابطهٔ نوع ورودی و خروجی.' },
    { term: 'narrowing', definition: 'محدودکردن نوع ممکن یک مقدار با شرط قابل اثبات.' },
  ],
  walkthrough: {
    description:
      'این تابع یک قرارداد کوچک Iterable می‌پذیرد و بدون وابستگی به list، مجموع را محاسبه می‌کند.',
    lines: [
      { code: 'from collections.abc import Iterable', explanation: 'قرارداد پیمایش از collections.abc وارد می‌شود.' },
      { code: 'def total(values: Iterable[int]) -> int:', explanation: 'ورودی فقط باید قابل پیمایش باشد و خروجی int است.' },
      { code: '    return sum(values)', explanation: 'sum هر iterable از اعداد را می‌پذیرد.' },
      { code: 'print(total(number for number in range(4)))', explanation: 'یک generator هم قرارداد Iterable را رعایت می‌کند.' },
    ],
  },
  commonMistakes: [
    { mistake: 'تصور اینکه annotation جلوی ورودی نامعتبر را در زمان اجرا می‌گیرد.', fix: 'دادهٔ خارجی را در runtime با isinstance، وجود کلید و دامنه بررسی کن.' },
    { mistake: 'استفاده از Any برای ساکت‌کردن checker به‌جای حل مشکل.', fix: 'Any را محدود کن و object را با narrowing به کار ببر.' },
    { mistake: 'الزام به list[T] وقتی Iterable[T] کافی است.', fix: 'کوچک‌ترین قرارداد کافی را انتخاب کن.' },
    { mistake: 'استفاده از Protocol برای اعتبارسنجی امنیتی دادهٔ خارجی.', fix: 'Protocol قرارداد ساختاری است؛ validation runtime جدا لازم است.' },
    { mistake: 'تصور اینکه @runtime_checkable همهٔ امضاها و نوع‌ها را بررسی می‌کند.', fix: 'محدودیت آن را بشناس و اعتبارسنجی کامل را خودت انجام بده.' },
    { mistake: 'فراموش‌کردن اینکه bool زیرکلاس int است.', fix: 'در validator عددی، bool را صریحاً رد کن.' },
    { mistake: 'استفاده از syntax جدید بدون تعیین حداقل نسخهٔ Python.', fix: 'حداقل نسخه و سازگاری syntax را مستند کن.' },
    { mistake: 'تعریف Protocol بسیار بزرگ که چند مسئولیت نامرتبط را ترکیب می‌کند.', fix: 'Protocol را کوچک و cohesive نگه دار.' },
  ],
  recap: [
    'Type hint قرارداد را برای انسان و checker روشن می‌کند، اما runtime validation نیست.',
    'Iterable، Sequence، Mapping و list قراردادهای متفاوتی دارند.',
    'Union و Optional محدودیت نوع را بیان می‌کنند؛ Literal مجموعهٔ مقادیر را محدود می‌کند.',
    'Generic رابطهٔ نوع ورودی و خروجی را حفظ می‌کند.',
    'Protocol سازگاری ساختاری می‌دهد و وراثت صریح لازم نیست.',
    'TypedDict شکل دیکشنری را توصیف می‌کند، نه اعتبارسنجی داده.',
    'bool زیرکلاس int است و در validator عددی edge case مهمی است.',
  ],
  nextSteps: [
    'last_item را با list، tuple، str و ورودی خالی آزمایش کن.',
    'parse_payload را با JSON خراب و priority نامعتبر امتحان کن.',
    'یک Protocol کوچک برای ذخیره‌سازی بساز و دو پیاده‌سازی مستقل را با type checker بررسی کن.',
  ],
  references: [
    { title: 'Python typing', url: 'https://docs.python.org/3/library/typing.html', note: 'مرجع رسمی type hints، Protocol، TypedDict و Generic.' },
    { title: 'collections.abc', url: 'https://docs.python.org/3/library/collections.abc.html', note: 'قراردادهای Iterable، Sequence و Mapping.' },
    { title: 'PEP 544 — Protocols', url: 'https://peps.python.org/pep-0544/', note: 'structural subtyping و Protocol.' },
    { title: 'PEP 589 — TypedDict', url: 'https://peps.python.org/pep-0589/', note: 'توصیف نوع دیکشنری.' },
    { title: 'PEP 695 — Type Parameter Syntax', url: 'https://peps.python.org/pep-0695/', note: 'syntax جدید generic در Python 3.12+.' },
  ],
};
