# PYTHON BRICKS — Level 2, Lesson 3
## مدل دادهٔ پایتون: کاری کن شیءها طبیعی رفتار کنند

**شناسهٔ پیشنهادی:** `python-data-model`  
**کتاب:** پایتون شیءگرا (`object-oriented-python`)  
**فصل:** مدل دادهٔ پایتون (`python-data-model`)  
**زمان هدف:** 65 تا 85 دقیقه  
**پیش‌نیاز:** کلاس و نمونه، ویژگی و متد، ترکیب، ارث‌بری، قرارداد رفتاری

---

## 1) خروجی‌های یادگیری

در پایان این درس می‌توانی:

1. توضیح دهی چرا عبارت‌هایی مثل `len(x)`، `x + y` و `for item in x` فقط میان‌برهای نحوی نیستند و به پروتکل‌های شیء متکی‌اند.
2. تفاوت `__str__` و `__repr__` را با هدف هرکدام بیان کنی.
3. با `__len__` و `__bool__` رفتار اندازه و حقیقت‌مندی یک شیء را تعریف کنی.
4. با `__iter__` و `__next__` یک شیء قابل پیمایش بسازی و مفهوم پایان پیمایش را بفهمی.
5. با `__eq__` و `__hash__` رابطهٔ برابری و استفاده در set/dict را درست طراحی کنی.
6. تشخیص دهی چه وقت تعریف متد ویژه مفید است و چه وقت فقط پیچیدگی اضافه می‌کند.

## 2) مدل داده چیست؟

پایتون یک زبان شیءگراست، اما نکتهٔ مهم‌تر این است که بسیاری از قابلیت‌های زبان از طریق قراردادهای مشخصی با اشیا کار می‌کنند. وقتی می‌نویسی:

```python
len(items)
```

پایتون صرفاً دنبال متدی به نام `len` روی شیء نمی‌گردد. برای شیءهای معمول، این عملیات از پروتکل طول استفاده می‌کند که با متد ویژهٔ `__len__` پیاده‌سازی می‌شود.

به همین شکل:

- `str(value)` از قرارداد تبدیل به نمایش متنی کاربرپسند استفاده می‌کند.
- `repr(value)` نمایش مناسب توسعه‌دهنده را می‌خواهد.
- `a == b` از قرارداد برابری استفاده می‌کند.
- `for x in value` از پروتکل تکرار استفاده می‌کند.
- `with resource:` از پروتکل مدیریت زمینه استفاده می‌کند.

این قراردادها بخشی از **مدل دادهٔ پایتون** هستند. متدهایی که معمولاً با دو زیرخط در ابتدا و انتها نوشته می‌شوند، متدهای ویژه یا dunder methods نام دارند. نام‌گذاری آن‌ها تصادفی نیست؛ پایتون در عملیات زبان به آن‌ها مراجعه می‌کند.

**اصل مهم:** متد ویژه را برای تغییر رفتار یک عملیات طبیعی زبان تعریف می‌کنیم، نه برای اینکه نام عجیب و جذابی به یک تابع بدهیم.

## 3) نمایش متنی: __str__ در برابر __repr__

دو هدف متفاوت داریم:

- `str(obj)`: نمایش خوانا برای کاربر.
- `repr(obj)`: نمایش دقیق‌تر و مفید برای توسعه‌دهنده؛ ترجیحاً طوری که وضعیت شیء را بدون ابهام نشان دهد.

```python
class Book:
    def __init__(self, title, pages):
        self.title = title
        self.pages = pages

    def __str__(self):
        return f"{self.title} ({self.pages} pages)"

    def __repr__(self):
        return f"Book(title={self.title!r}, pages={self.pages!r})"


book = Book("Python Basics", 240)
print(str(book))
print(repr(book))
```

خروجی:

```text
Python Basics (240 pages)
Book(title='Python Basics', pages=240)
```

در `!r` از f-string، مقدار با نمایش `repr` درج می‌شود؛ به همین دلیل رشته با کوتیشن دیده می‌شود و فاصله‌ها یا کاراکترهای خاص واضح‌ترند.

اگر فقط `__repr__` را تعریف کنی و `__str__` را تعریف نکنی، پایتون می‌تواند برای `str(obj)` از `__repr__` استفاده کند. اما برعکس، نبودن `__repr__` با تعریف `__str__` جبران نمی‌شود و نمایش پیش‌فرض معمولاً شامل نام کلاس و نشانی نمونه است.

**قاعدهٔ طراحی:** `repr` باید تا جای ممکن برای عیب‌یابی مفید و پایدار باشد؛ `str` می‌تواند برای انسان خوش‌خوان‌تر باشد.

## 4) اندازه و حقیقت‌مندی: __len__ و __bool__

فرض کن یک سبد خرید داریم. طبیعی است که `len(cart)` تعداد اقلام را بدهد. همچنین ممکن است بخواهیم سبد خالی در شرط `if cart` نادرست و سبد دارای قلم درست باشد.

```python
class Cart:
    def __init__(self):
        self.items = []

    def add(self, name):
        self.items.append(name)

    def __len__(self):
        return len(self.items)


cart = Cart()
print(len(cart))
if cart:
    print("Cart has items")
else:
    print("Cart is empty")

cart.add("keyboard")
print(len(cart))
print(bool(cart))
```

خروجی:

```text
0
Cart is empty
1
True
```

اگر `__bool__` تعریف نشده باشد، پایتون در بسیاری از موارد از `__len__` برای حقیقت‌مندی استفاده می‌کند: طول صفر یعنی False و طول غیرصفر یعنی True. اگر هیچ‌کدام وجود نداشته باشند، نمونه به‌طور پیش‌فرض True است.

```python
class AlwaysReady:
    pass

print(bool(AlwaysReady()))
```

خروجی `True` است. این موضوع ممکن است برای شیئی که مفهوم «خالی/پر» دارد، رفتاری نامنتظر باشد؛ در چنین حالتی قرارداد مناسب را تعریف کن.

نکتهٔ فنی: `__len__` باید عدد صحیح نامنفی برگرداند. مقدار نامعتبر می‌تواند هنگام فراخوانی `len` خطا ایجاد کند.

## 5) پروتکل تکرار: for چگونه کار می‌کند؟

حلقهٔ `for` با هر شیء دلخواهی کار نمی‌کند؛ شیء باید قابل پیمایش باشد. ساده‌ترین راه، پیاده‌سازی `__iter__` است که یک iterator برمی‌گرداند.

یک iterator باید `__next__` داشته باشد. هر بار که پایتون مقدار بعدی را می‌خواهد، آن را صدا می‌زند. وقتی چیزی باقی نمانده، iterator باید `StopIteration` ایجاد کند.

```python
class Countdown:
    def __init__(self, start):
        self.current = start

    def __iter__(self):
        return self

    def __next__(self):
        if self.current <= 0:
            raise StopIteration
        value = self.current
        self.current -= 1
        return value


for number in Countdown(3):
    print(number)
```

خروجی:

```text
3
2
1
```

اینجا خود شیء هم iterable است و هم iterator. این طراحی برای شمارش‌گر یک‌بارمصرف قابل قبول است، اما برای مجموعه‌ای که باید چند بار از ابتدا پیمایش شود، معمولاً بهتر است `__iter__` هر بار یک iterator تازه برگرداند.

```python
class Playlist:
    def __init__(self, songs):
        self.songs = list(songs)

    def __iter__(self):
        return iter(self.songs)


playlist = Playlist(["Intro", "Build", "Finish"])
print(list(playlist))
print(list(playlist))
```

هر دو بار همان فهرست دیده می‌شود، چون `iter(self.songs)` در هر بار فراخوانی یک iterator جدید می‌سازد.

**تفاوت مهم:**
- Iterable: شیئی که می‌توان از آن iterator گرفت.
- Iterator: شیئی که مقدار بعدی را با `next()` می‌دهد و وضعیت پیمایش را نگه می‌دارد.

یک فهرست iterable است، اما خود iterator آن نیست. تابع `iter(a_list)` iterator می‌سازد.

## 6) برابری و هش: __eq__ و __hash__

به‌صورت پیش‌فرض، دو نمونهٔ معمول از یک کلاس فقط به این دلیل برابر نیستند که ویژگی‌های یکسان دارند. ممکن است بخواهیم دو شیء `UserId(7)` از نظر مقدار برابر باشند.

```python
class UserId:
    def __init__(self, value):
        self.value = value

    def __eq__(self, other):
        if not isinstance(other, UserId):
            return NotImplemented
        return self.value == other.value


first = UserId(7)
second = UserId(7)
print(first == second)
print(first is second)
```

خروجی:

```text
True
False
```

`==` برابری ارزشی را بررسی می‌کند؛ `is` بررسی می‌کند آیا دو نام دقیقاً به یک شیء اشاره می‌کنند. این دو را اشتباه نگیر.

چرا در `__eq__` برای نوع ناسازگار `NotImplemented` برمی‌گردانیم؟ چون به پایتون فرصت می‌دهیم مقایسه را با عملوند دیگر یا قواعد پیش‌فرض ادامه دهد. برگرداندن `False` همیشه همان معنا را ندارد.

### هش چیست و چه ارتباطی با set دارد؟

ساختارهایی مثل `set` و کلیدهای `dict` برای یافتن سریع مقدار از hash استفاده می‌کنند. اگر دو شیء برابر باشند، باید hash برابر داشته باشند:

[
a == b Rightarrow hash(a) == hash(b)
]

اما برعکس آن تضمین نیست؛ دو شیء نابرابر می‌توانند hash یکسان داشته باشند (collision).

اگر `__eq__` را بازنویسی کنی ولی `__hash__` را تعریف نکنی، پایتون معمولاً شیء را unhashable می‌کند؛ چون نمی‌تواند ایمنی قرارداد را حدس بزند.

```python
class UserId:
    def __init__(self, value):
        self.value = value

    def __eq__(self, other):
        if not isinstance(other, UserId):
            return NotImplemented
        return self.value == other.value

    def __hash__(self):
        return hash(self.value)


ids = {UserId(7), UserId(7), UserId(9)}
print(len(ids))
```

خروجی:

```text
2
```

**هشدار بسیار مهم:** اگر شیئی پس از قرار گرفتن در set یا استفاده به‌عنوان کلید dict، در مقداری که hash آن را تعیین می‌کند تغییر کند، ساختار ممکن است دیگر نتواند آن را درست پیدا کند. به همین دلیل اشیای hashable باید از نظر مقدارهای مؤثر بر برابری/هش عملاً تغییرناپذیر باشند.

## 7) عملگرها و متدهای ویژه

پایتون می‌تواند عملگرها را برای انواع سفارشی معنا کند. مثلاً `__add__` رفتار `+` را تعریف می‌کند.

```python
class Money:
    def __init__(self, cents):
        if not isinstance(cents, int):
            raise TypeError("cents must be an integer")
        self.cents = cents

    def __add__(self, other):
        if not isinstance(other, Money):
            return NotImplemented
        return Money(self.cents + other.cents)

    def __repr__(self):
        return f"Money(cents={self.cents})"


total = Money(250) + Money(175)
print(total)
```

خروجی:

```text
Money(cents=425)
```

چرا مقدار پول را به سنت صحیح ذخیره کردیم؟ چون float نمایش دودویی دارد و بعضی اعشار را دقیق نشان نمی‌دهد. برای پول واقعی، معمولاً از عدد صحیح در کوچک‌ترین واحد یا `decimal.Decimal` استفاده می‌کنیم.

همهٔ عملگرها را پیاده نکن. فقط آن‌هایی را اضافه کن که معنای طبیعی و قابل انتظار دارند. اگر `a + b` برای دامنهٔ تو معنای روشن ندارد، متد `__add__` نساز.

## 8) پروتکل مدیریت زمینه: with

`with` برای منابعی مناسب است که باید بعد از استفاده آزاد یا بسته شوند؛ مثل فایل. شیء context manager معمولاً `__enter__` و `__exit__` را پیاده می‌کند.

```python
class ManagedMessage:
    def __enter__(self):
        print("enter")
        return "ready"

    def __exit__(self, exc_type, exc_value, traceback):
        print("exit")
        return False


with ManagedMessage() as message:
    print(message)
```

خروجی:

```text
enter
ready
exit
```

`__enter__` مقداری را برمی‌گرداند که بعد از `as` قرار می‌گیرد. `__exit__` هنگام خروج اجرا می‌شود، حتی اگر در بلوک خطا رخ دهد. اگر `__exit__` مقدار True برگرداند، می‌تواند استثنا را سرکوب کند؛ این کار باید آگاهانه باشد. در مثال ما False برمی‌گردد تا خطا (اگر وجود داشته باشد) ادامه پیدا کند.

برای فایل‌ها معمولاً از `with open(...)` استفاده کن؛ لازم نیست مدیریت فایل را خودت از صفر بسازی.

## 9) آزمایشگاه تحلیلی: رفتار پنهان در یک حلقه

کد زیر را تحلیل کن:

```python
class Shelf:
    def __init__(self, books):
        self.books = list(books)

    def __len__(self):
        return len(self.books)

    def __iter__(self):
        return iter(self.books)

    def __repr__(self):
        return f"Shelf({self.books!r})"


shelf = Shelf(["A", "B"])
print(len(shelf))
print(list(shelf))
print(bool(shelf))
```

خروجی:

```text
2
['A', 'B']
True
```

ردیابی:

1. سازنده ورودی را با `list(books)` به فهرست تازه‌ای تبدیل می‌کند؛ پس تغییر فهرست بیرونی لزوماً وضعیت داخلی را عوض نمی‌کند.
2. `len(shelf)` باعث فراخوانی `shelf.__len__()` می‌شود.
3. `list(shelf)` از `__iter__` iterator می‌گیرد و همهٔ مقادیر را مصرف می‌کند.
4. `bool(shelf)` چون `__bool__` نداریم، از `__len__` کمک می‌گیرد؛ طول ۲ یعنی True.

## 10) اشتباه‌های رایج و اصلاح آن‌ها

1. **استفاده از __str__ به‌جای __repr__ برای عیب‌یابی:** خروجی کاربرپسند ممکن است جزئیات لازم را پنهان کند. هر دو هدف را جدا تعریف کن.
2. **برگرداندن مقدار از __next__ پس از پایان:** iterator باید `StopIteration` بدهد؛ برگرداندن None حلقه را تمام نمی‌کند.
3. **بازگرداندن self از __iter__ برای یک مجموعهٔ تکرارپذیر:** اگر وضعیت پیمایش داخل خود مجموعه باشد، پیمایش دوم از جای قبلی ادامه می‌یابد. برای مجموعه، iterator تازه بساز.
4. **تعریف __eq__ بدون فکر به __hash__:** شیء ممکن است دیگر در set یا به‌عنوان کلید dict قابل استفاده نباشد. قرارداد برابری/هش را با هم طراحی کن.
5. **تغییر مقدار hashable پس از ورود به set:** این کار می‌تواند جست‌وجو را خراب کند. کلید را تغییرناپذیر نگه دار.
6. **تعریف __bool__ برای چیزی که مفهوم منطقی روشنی ندارد:** رفتار شرطی را قابل پیش‌بینی نگه دار؛ گاهی بهتر است اصلاً __bool__ تعریف نکنی.
7. **پیاده‌سازی بیش از حد متدهای ویژه:** هر متد باید معنای مورد انتظار پایتون را حفظ کند. رفتار غافلگیرکننده از نبودن رفتار بدتر است.

## 11) تمرین ساختنی

یک کلاس `ReadingList` بساز که فهرستی از عنوان کتاب‌ها را نگه دارد.

الزامات:

- سازنده هر iterable از عنوان‌ها را بپذیرد و یک کپی مستقل از آن بسازد.
- `len(reading_list)` تعداد عنوان‌ها را بدهد.
- حلقهٔ `for` بتواند عنوان‌ها را به ترتیب اولیه پیمایش کند.
- `bool(reading_list)` برای فهرست خالی False باشد.
- `repr(reading_list)` نمایش واضحی مانند `ReadingList(['A', 'B'])` داشته باشد.
- متد `add(title)` عنوان غیررشته‌ای یا رشتهٔ خالی/فقط فاصله را رد کند.
- عنوان معتبر پس از حذف فاصله‌های ابتدا و انتها اضافه شود.
- پیمایش دوباره از ابتدا شروع شود.

کد اولیه:

```python
class ReadingList:
    def __init__(self, titles=()):
        pass

    def add(self, title):
        pass

    def __len__(self):
        pass

    def __iter__(self):
        pass

    def __repr__(self):
        pass
```

تست‌های پذیرش آشکار:

```python
source = ["Python", "Algorithms"]
reading = ReadingList(source)
source.append("External change")
assert len(reading) == 2
assert list(reading) == ["Python", "Algorithms"]
assert list(reading) == ["Python", "Algorithms"]
assert bool(reading) is True
assert repr(reading) == "ReadingList(['Python', 'Algorithms'])"
reading.add("  Design Patterns  ")
assert list(reading) == ["Python", "Algorithms", "Design Patterns"]
empty = ReadingList()
assert len(empty) == 0
assert bool(empty) is False
```

## 12) بانک آزمون

### سؤال 1 — چندگزینه‌ای
برای نمایش قابل‌خواندن یک شیء به کاربر، کدام متد مناسب‌تر است؟

A) `__repr__`  
B) `__str__`  
C) `__next__`  
D) `__hash__`

**پاسخ:** B  
**توضیح:** `str(obj)` و `print(obj)` از نمایش متنی کاربرپسند استفاده می‌کنند. `repr` بیشتر برای نمایش دقیق و عیب‌یابی است.

### سؤال 2 — پیش‌بینی خروجی
خروجی چیست؟

```python
class Box:
    def __init__(self, items):
        self.items = items

    def __len__(self):
        return len(self.items)

box = Box([])
print(len(box))
print(bool(box))
```

**پاسخ:** `0\nFalse`  
**توضیح:** وقتی `__bool__` تعریف نشده، طول صفر باعث False شدن شیء می‌شود.

### سؤال 3 — پاسخ کوتاه
iterator پس از تمام‌شدن عناصر چه استثنایی باید ایجاد کند؟

**پاسخ:** `StopIteration`

### سؤال 4 — چندگزینه‌ای
اگر دو شیء `a` و `b` برابر باشند و قرار باشد در set استفاده شوند، کدام شرط باید برقرار باشد؟

A) `a is b`  
B) `hash(a) != hash(b)`  
C) `hash(a) == hash(b)`  
D) هر دو باید از یک متغیر ساخته شده باشند.

**پاسخ:** C  
**توضیح:** برابری باید هش برابر را نتیجه دهد؛ هش برابر الزاماً به معنی برابری نیست.

### سؤال 5 — اشکال‌زدایی
چرا حلقهٔ زیر متوقف نمی‌شود و آن را اصلاح کن؟

```python
class BrokenCounter:
    def __init__(self, start):
        self.current = start

    def __iter__(self):
        return self

    def __next__(self):
        if self.current == 0:
            return None
        value = self.current
        self.current -= 1
        return value
```

**پاسخ:** به‌جای `return None` باید `raise StopIteration` نوشته شود. حلقهٔ for مقدار None را یک عنصر دیگر می‌داند و پایان پیمایش را از آن تشخیص نمی‌دهد.

### سؤال 6 — کدنویسی مستقل
کلاس `ReadingList` را طبق تمرین ساختنی پیاده‌سازی کن و تمام تست‌های آشکار را پاس کن.

**راه‌حل مرجع:**

```python
class ReadingList:
    def __init__(self, titles=()):
        self._titles = list(titles)

    def add(self, title):
        if not isinstance(title, str):
            raise TypeError("title must be a string")
        cleaned = title.strip()
        if not cleaned:
            raise ValueError("title cannot be empty")
        self._titles.append(cleaned)

    def __len__(self):
        return len(self._titles)

    def __iter__(self):
        return iter(self._titles)

    def __repr__(self):
        return f"ReadingList({self._titles!r})"
```

### سؤال 7 — تحلیل طراحی
چرا تغییر دادن ویژگی مؤثر بر `__hash__` پس از قرار گرفتن شیء در set خطرناک است؟

**پاسخ مورد انتظار:** set محل ذخیره را با hash محاسبه می‌کند. اگر hash شیء بعداً عوض شود، شیء ممکن است در محل قبلی باقی بماند و جست‌وجو با hash جدید آن را پیدا نکند؛ بنابراین مقدارهای مؤثر بر برابری و هش باید در طول حضور در set ثابت بمانند.

### سؤال 8 — چالش انتقالی
کلاس `Playlist` را طوری طراحی کن که:
- از iterable عنوان‌ها کپی بگیرد؛
- `len` تعداد آهنگ‌ها را بدهد؛
- پیمایش چندباره مستقل باشد؛
- `repr` عنوان‌ها را واضح نشان دهد؛
- اگر عنوانی به `add` داده شد که فقط فاصله بود، خطای مناسب بدهد.

**پاسخ نمونه:** همان الگوی ReadingList با نام Playlist و ویژگی داخلی `_songs`.  
**هدف:** دانش‌آموز باید الگو را به دامنه‌ای تازه منتقل کند، نه اینکه فقط کد را حفظ کند.

## 13) نمره‌دهی و تسلط

| بخش | امتیاز |
|---|---:|
| سؤالات ۱ تا ۵ | 25 |
| پیاده‌سازی ReadingList و تست‌های آشکار | 35 |
| تحلیل هش و تغییرپذیری (سؤال ۷) | 15 |
| چالش انتقالی (سؤال ۸) | 15 |
| توضیح تفاوت iterable و iterator با مثال خود دانش‌آموز | 10 |
| **مجموع** | **100** |

**شرط تسلط:** حداقل ۸۰ از ۱۰۰ و عبور از تمام تست‌های کدنویسی. نمرهٔ نظری بالا جایگزین مهارت پیاده‌سازی نیست.

## 14) تست‌های پنهان پیشنهادی برای ارزیابی

این موارد باید در سمت ارزیابی اجرا شوند و در starter code یا فایل قابل مشاهدهٔ مرورگر قرار نگیرند:

- ورودی tuple، generator و فهرست برای سازنده.
- تغییر iterable اصلی پس از ساخت، نباید وضعیت داخلی را تغییر دهد.
- رشتهٔ خالی، رشتهٔ whitespace-only و نوع غیررشته‌ای باید جداگانه رد شوند.
- پس از شکست add، طول و محتوا بدون تغییر بماند.
- دو پیمایش متوالی باید از ابتدا شروع شوند.
- iterator مستقل اول نباید وضعیت iterator دوم را تغییر دهد.
- شیء خالی باید در شرط False و شیء غیرخالی True باشد.
- نمایش repr برای رشته‌های دارای کوتیشن و کاراکتر escape باید معتبر و بدون ابهام باشد.

## 15) جمع‌بندی

- مدل دادهٔ پایتون قرارداد ارتباطی بین زبان و اشیاست.
- dunder methodها رفتار عملیات طبیعی زبان را تعریف می‌کنند.
- `__str__` برای انسان و `__repr__` برای نمایش دقیق‌تر است.
- `__len__` می‌تواند در `len` و حقیقت‌مندی شیء نقش داشته باشد.
- iterable امکان ساخت iterator را فراهم می‌کند؛ iterator مقدار بعدی را می‌دهد و با `StopIteration` تمام می‌شود.
- برابری و هش باید سازگار باشند؛ شیء hashable باید در مقدارهای مؤثر بر هش پایدار بماند.
- متد ویژه را فقط وقتی تعریف کن که رفتار آن برای کاربر پایتون طبیعی، قابل پیش‌بینی و مستند باشد.

## 16) منابع رسمی

- Python Data Model: https://docs.python.org/3/reference/datamodel.html
- Iterator Types: https://docs.python.org/3/library/stdtypes.html#iterator-types
- Built-in Functions — `len`, `iter`, `next`, `repr`, `str`: https://docs.python.org/3/library/functions.html
- Truth Value Testing: https://docs.python.org/3/library/stdtypes.html#truth-value-testing

این درس باید به‌تنهایی برای یادگیری اولیه کافی باشد؛ منابع رسمی برای دقت بیشتر و مطالعهٔ عمیق‌ترند.
