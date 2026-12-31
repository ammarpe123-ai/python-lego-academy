# PYTHON BRICKS — Level 3, Book 4, Lesson 1
## مولدها: داده را به‌اندازهٔ نیاز تولید کن

**شناسهٔ پیشنهادی:** `iterators-and-generators`  
**کتاب:** پایتون پیشرفته (`advanced-python`)  
**فصل:** تکرارگرها و مولدها (`iterators-and-generators`)  
**زمان هدف:** 75 تا 95 دقیقه  
**پیش‌نیاز:** حلقه‌ها، تابع‌ها، iterable و iterator، مدیریت استثنا، فایل‌ها

---

## 1) خروجی‌های یادگیری

پس از این درس باید بتوانی:

1. تفاوت iterable، iterator و generator را دقیق توضیح دهی.
2. با `yield` تابع مولد بنویسی و تفاوت آن را با `return` بفهمی.
3. ارزیابی تنبل (lazy evaluation) را برای پردازش داده‌های بزرگ به کار ببری.
4. generator expression و خط لولهٔ مولدها بسازی.
5. محدودیت یک‌بارمصرف بودن iterator را تشخیص دهی.
6. فایل بزرگ را بدون بارگذاری کامل در حافظه پردازش کنی.
7. خطاها و منابع را در pipeline مولدها درست مدیریت کنی.

## 2) مسئله: وقتی داده بیشتر از حافظه یا نیاز فعلی ماست

فرض کن یک فایل لاگ ۸ گیگابایتی داری و فقط می‌خواهی تعداد خطاها را بشماری. این راه احتمالاً انتخاب بدی است:

```python
with open("server.log", encoding="utf-8") as file:
    lines = file.readlines()

errors = [line for line in lines if "ERROR" in line]
print(len(errors))
```

این برنامه ابتدا همهٔ خط‌ها را در حافظه می‌خواند، بعد فهرست دیگری از خطاها می‌سازد. اگر فایل بزرگ باشد، مصرف حافظه زیاد می‌شود؛ درحالی‌که برای شمردن خطاها لازم نیست همهٔ خط‌ها را هم‌زمان نگه داریم.

راه کم‌حافظه‌تر:

```python
count = 0
with open("server.log", encoding="utf-8") as file:
    for line in file:
        if "ERROR" in line:
            count += 1

print(count)
```

فایل خودش iterable است و خط‌ها را به‌تدریج تحویل می‌دهد. مولدها همین ایده را برای جریان‌های دادهٔ دلخواه در اختیار ما می‌گذارند: **به‌جای ساختن کل نتیجه، هر مقدار را وقتی لازم شد تولید کن.**

## 3) از iterator تا generator

Iterator شیئی است که `next()` روی آن مقدار بعدی را می‌دهد و وقتی تمام شد `StopIteration` ایجاد می‌کند. Generator راه ساده‌ای برای ساخت iterator است.

تابع معمولی:

```python
def get_numbers():
    return [1, 2, 3]


numbers = get_numbers()
print(numbers)
```

فهرست کامل را می‌سازد و برمی‌گرداند.

تابع مولد:

```python
def generate_numbers():
    yield 1
    yield 2
    yield 3


numbers = generate_numbers()
print(next(numbers))
print(next(numbers))
print(next(numbers))
```

خروجی:

```text
1
2
3
```

وقتی تابعی اجرا شود که در بدنه‌اش `yield` دارد، فراخوانی آن تابع بلافاصله بدنه را تا انتها اجرا نمی‌کند؛ یک generator object می‌سازد. هر بار که مقدار بعدی درخواست شود، اجرا تا `yield` بعدی پیش می‌رود. وضعیت محلی تابع حفظ می‌شود و فراخوانی بعدی از همان نقطه ادامه می‌یابد.

### تفاوت return و yield

- `return`: اجرای تابع را تمام می‌کند و نتیجه را برمی‌گرداند.
- `yield`: یک مقدار را موقتاً تحویل می‌دهد، اجرای تابع را متوقف می‌کند و وضعیت را برای ادامه حفظ می‌کند.

```python
def countdown(start):
    current = start
    while current > 0:
        yield current
        current -= 1
    return "finished"


for value in countdown(3):
    print(value)
```

خروجی:

```text
3
2
1
```

مقدار `"finished"` در پیمایش معمول حلقه چاپ نمی‌شود؛ پایان generator با StopIteration نشان داده می‌شود و مقدار بازگشتی آن در ویژگی `value` استثنا قرار می‌گیرد. معمولاً برای مصرف‌کنندهٔ معمولی، پایان کافی است و نیازی به این مقدار نیست.

## 4) وضعیت حفظ‌شده و یک‌بارمصرف بودن

```python
def steps():
    print("start")
    yield "A"
    print("middle")
    yield "B"
    print("end")


it = steps()
print("created")
print(next(it))
print(next(it))
```

خروجی:

```text
created
start
A
middle
B
```

نکته‌ها:
1. فراخوانی `steps()` فقط generator را می‌سازد؛ هنوز print("start") اجرا نشده است.
2. اولین `next` اجرا را تا yield اول جلو می‌برد.
3. دومین `next` از نقطهٔ توقف قبلی ادامه می‌دهد.
4. چون بار سوم next صدا زده نشده، print("end") هنوز اجرا نشده است.

Generator معمولاً یک‌بارمصرف است. پس از رسیدن به پایان، دوباره از ابتدا شروع نمی‌شود:

```python
values = (number * 2 for number in range(3))
print(list(values))
print(list(values))
```

خروجی:

```text
[0, 2, 4]
[]
```

اگر لازم داری چند بار از داده عبور کنی، باید منبع قابل تکرار داشته باشی یا نتیجه را آگاهانه ذخیره کنی. تبدیل generator به list همهٔ مقادیر را در حافظه نگه می‌دارد و مزیت lazy را از بین می‌برد.

## 5) Generator expression

مانند list comprehension، می‌توان generator expression ساخت؛ فقط به‌جای براکت از پرانتز استفاده می‌کنیم:

```python
squares_list = [number * number for number in range(5)]
squares_generator = (number * number for number in range(5))

print(squares_list)
print(next(squares_generator))
print(next(squares_generator))
```

خروجی:

```text
[0, 1, 4, 9, 16]
0
1
```

فهرست همهٔ نتیجه‌ها را فوری تولید می‌کند. generator expression هر مقدار را هنگام درخواست تولید می‌کند.

برای جمع‌زدن یک جریان، اغلب نیازی به فهرست واسط نیست:

```python
total = sum(number * number for number in range(1_000_000))
print(total)
```

این کد یک میلیون مربع را در یک فهرست ذخیره نمی‌کند؛ sum مقادیر generator را یکی‌یکی مصرف می‌کند.

## 6) خط لولهٔ مولدها (Generator Pipeline)

فرض کن دادهٔ تراکنش‌ها را می‌خوانیم، تراکنش‌های معتبر را نگه می‌داریم و مبلغ‌ها را جمع می‌کنیم.

```python
def parse_rows(rows):
    for row in rows:
        parts = row.strip().split(",")
        if len(parts) != 2:
            continue
        user, raw_amount = parts
        try:
            amount = int(raw_amount)
        except ValueError:
            continue
        yield user, amount


def positive_transactions(rows):
    for user, amount in parse_rows(rows):
        if amount > 0:
            yield user, amount


raw_rows = [
    "sara,120",
    "ali,-30",
    "bad row",
    "mina,450",
]

valid = positive_transactions(raw_rows)
print(list(valid))
```

خروجی:

```text
[('sara', 120), ('mina', 450)]
```

هر مرحله مسئولیت کوچک دارد:
- parse_rows شکل داده را بررسی و تبدیل می‌کند.
- positive_transactions یک شرط دامنه را اعمال می‌کند.
- مصرف‌کننده تصمیم می‌گیرد نتیجه را چاپ، جمع یا ذخیره کند.

مزیت pipeline این است که مراحل می‌توانند جریان را به‌تدریج به هم تحویل دهند. اگر مرحلهٔ آخر فقط اولین ۱۰ نتیجه را لازم داشته باشد، مراحل قبلی هم ممکن است فقط به‌اندازهٔ لازم اجرا شوند.

## 7) ابزارهای itertools

کتابخانهٔ استاندارد `itertools` ابزارهای آماده برای ساخت و ترکیب iteratorها دارد. لازم نیست هر بار چرخ را دوباره بسازی.

```python
from itertools import islice, chain, count

numbers = count(10)
print(list(islice(numbers, 4)))

combined = chain(["A", "B"], ["C"])
print(list(combined))
```

خروجی:

```text
[10, 11, 12, 13]
['A', 'B', 'C']
```

- `count` جریان بالقوهٔ نامتناهی تولید می‌کند.
- `islice` بخشی محدود از جریان را مصرف می‌کند.
- `chain` چند iterable را پشت سر هم پیمایش می‌کند.

**هشدار:** جریان نامتناهی را مستقیماً به `list()` نده؛ برنامه ممکن است هرگز تمام نشود یا منابع را مصرف کند. ابتدا آن را محدود کن.

## 8) خطا و پاک‌سازی منابع

مولدها ممکن است هنگام مصرف خطا بدهند، نه هنگام ساخته‌شدن. این نکته در مدیریت منابع اهمیت دارد. فایل را با `with` باز کن و مصرف generator را داخل همان بلوک انجام بده:

```python
def read_nonempty_lines(path):
    with open(path, encoding="utf-8") as file:
        for line in file:
            cleaned = line.strip()
            if cleaned:
                yield cleaned


for line in read_nonempty_lines("notes.txt"):
    print(line)
```

در این مثال، بلوک with در طول پیمایش فعال می‌ماند و پس از تمام‌شدن generator یا خروج از تابع، فایل بسته می‌شود. با این حال اگر generator را نیمه‌کاره رها کنی و مرجع آن را نگه داری، زمان پاک‌سازی می‌تواند مبهم شود. برای منابع حیاتی، مصرف را در یک محدودهٔ with کنترل‌شده انجام بده یا از context manager صریح استفاده کن.

نکتهٔ مهم: generator را جایگزین مدیریت خطا نکن. خطاهای ورودی را فقط وقتی می‌توانی رد کنی که سیاست دامنه روشن باشد. گرفتن همهٔ Exception و نادیده‌گرفتن آن، دادهٔ خراب را پنهان می‌کند.

## 9) اندازه‌گیری حافظه و زمان

Lazy همیشه سریع‌تر نیست. generator معمولاً حافظهٔ کمتری مصرف می‌کند، اما ممکن است سربار فراخوانی و ادامهٔ اجرا داشته باشد. list comprehension برای دادهٔ کوچک می‌تواند سریع‌تر باشد. انتخاب باید بر اساس نیاز و اندازه‌گیری باشد.

```python
import sys

numbers_list = [number for number in range(10_000)]
numbers_gen = (number for number in range(10_000))

print(sys.getsizeof(numbers_list))
print(sys.getsizeof(numbers_gen))
```

این اندازه فقط اندازهٔ مستقیم شیء را نشان می‌دهد و همهٔ حافظهٔ اشیای ارجاع‌شده را حساب نمی‌کند؛ پس معیار کامل مصرف حافظه نیست. برای تحلیل جدی‌تر از ابزارهایی مانند `tracemalloc` استفاده کن و سناریوی واقعی را اندازه بگیر.

## 10) تحلیل قدم‌به‌قدم

```python
def even_numbers(limit):
    for number in range(limit):
        if number % 2 == 0:
            yield number


stream = even_numbers(6)
first = next(stream)
second = next(stream)
remaining = list(stream)

print(first)
print(second)
print(remaining)
```

خروجی:

```text
0
2
[4]
```

تحلیل:
1. generator ساخته می‌شود اما هنوز حلقه شروع نشده.
2. next اول تا اولین yield می‌رود و ۰ را می‌دهد.
3. next دوم ادامه می‌دهد و ۲ را می‌دهد.
4. list باقی جریان را مصرف می‌کند؛ فقط ۴ باقی مانده است.
5. generator بعد از مصرف کامل تمام می‌شود.

## 11) اشتباه‌های رایج

1. **فکر کردن اینکه فراخوانی تابع مولد همه‌چیز را اجرا می‌کند:** فقط generator object ساخته می‌شود؛ اجرا با next یا حلقه شروع می‌شود.
2. **مصرف دوبارهٔ generator:** iterator تمام‌شده از ابتدا شروع نمی‌شود. در صورت نیاز به چند عبور، منبع را دوباره بساز یا داده را ذخیره کن.
3. **تبدیل بی‌دلیل به list:** این کار همهٔ مقادیر را در حافظه می‌ریزد و مزیت lazy را از بین می‌برد.
4. **فراموش‌کردن جریان نامتناهی:** count و برخی generatorها پایان طبیعی ندارند؛ مصرف را محدود کن.
5. **پنهان‌کردن خطاها با except گسترده:** خطای واقعی را ثبت یا به‌درستی منتقل کن.
6. **فرض اینکه generator همیشه سریع‌تر است:** حافظه و زمان دو معیار جدا هستند؛ اندازه‌گیری کن.
7. **بستن فایل پیش از مصرف generator:** generatorی که به فایل وابسته است باید در محدودهٔ عمر فایل مصرف شود.

## 12) تمرین ساختنی

یک pipeline تحلیل نمره بساز.

تابع `parse_scores(rows)`:
- هر ورودی رشته‌ای با قالب `name,score` است.
- ردیف‌های ناقص را رد کند.
- نمره را به int تبدیل کند؛ مقدار غیرعددی را رد کند.
- نمره باید بین ۰ تا ۱۰۰ باشد؛ خارج از بازه رد شود.
- نام پس از strip خالی نباشد.
- خروجی را به‌صورت generator از tupleهای `(name, score)` تولید کند.

تابع `passing_scores(rows, minimum=60)`:
- از parse_scores استفاده کند.
- فقط نمره‌های بزرگ‌تر یا مساوی minimum را yield کند.
- داده‌ها را در فهرست واسط ذخیره نکند.

تابع `average_score(rows)`:
- میانگین نمره‌های معتبر را برگرداند.
- اگر هیچ نمرهٔ معتبری نبود، None برگرداند.

کد اولیه:

```python
def parse_scores(rows):
    pass


def passing_scores(rows, minimum=60):
    pass


def average_score(rows):
    pass
```

تست‌های آشکار:

```python
rows = [
    "Sara,90",
    "Ali,55",
    " ,80",
    "Mina,not-a-number",
    "Reza,101",
    "Nima,70",
    "broken",
]
assert list(parse_scores(rows)) == [("Sara", 90), ("Ali", 55), ("Nima", 70)]
assert list(passing_scores(rows)) == [("Sara", 90), ("Nima", 70)]
assert list(passing_scores(rows, minimum=80)) == [("Sara", 90)]
assert average_score(rows) == 71.66666666666667
assert average_score(["bad", "A,101"]) is None
```

## 13) بانک آزمون

### سؤال 1 — چندگزینه‌ای
فراخوانی تابعی که در بدنهٔ آن `yield` وجود دارد، معمولاً چه چیزی برمی‌گرداند؟

A) فهرست همهٔ مقادیر  
B) generator object  
C) آخرین مقدار yieldشده  
D) None در همهٔ حالت‌ها

**پاسخ:** B  
**توضیح:** اجرای بدنه با درخواست مقدار بعدی شروع می‌شود؛ فراخوانی اولیه generator را می‌سازد.

### سؤال 2 — پیش‌بینی خروجی
خروجی چیست؟

```python
def values():
    yield "A"
    yield "B"

stream = values()
print(next(stream))
print(list(stream))
print(list(stream))
```

**پاسخ:** `A\n['B']\n[]`  
**توضیح:** next اول A را مصرف می‌کند؛ list دوم فقط B را می‌بیند؛ generator پس از آن تمام شده است.

### سؤال 3 — پاسخ کوتاه
استثنای استاندارد پایان iterator چیست؟

**پاسخ:** `StopIteration`

### سؤال 4 — چندگزینه‌ای
کدام روش برای گرفتن فقط ۵ مقدار از یک جریان بالقوه نامتناهی مناسب است؟

A) `list(stream)`  
B) `tuple(stream)`  
C) `islice(stream, 5)`  
D) `sorted(stream)`

**پاسخ:** C  
**توضیح:** islice مصرف جریان را به تعداد مشخص محدود می‌کند.

### سؤال 5 — اشکال‌زدایی
کد زیر یک generator می‌سازد. چرا خط دوم خروجی خالی دارد و اگر بخواهیم دو بار پیمایش کنیم چه باید بکنیم؟

```numbers = (n for n in range(3))
print(list(numbers))
print(list(numbers))
```

**پاسخ:** generator یک iterator یک‌بارمصرف است و پس از پیمایش اول تمام می‌شود. باید generator را دوباره از منبع بسازیم یا در صورت نیاز واقعی نتیجه را در ساختاری مانند list ذخیره کنیم.

### سؤال 6 — کدنویسی مستقل
سه تابع parse_scores، passing_scores و average_score را مطابق تمرین کامل کن و تست‌های آشکار را پاس کن.

**راه‌حل مرجع:**

```python
def parse_scores(rows):
    for row in rows:
        if not isinstance(row, str):
            continue
        parts = row.split(",")
        if len(parts) != 2:
            continue
        name = parts[0].strip()
        raw_score = parts[1].strip()
        if not name:
            continue
        try:
            score = int(raw_score)
        except ValueError:
            continue
        if not 0 <= score <= 100:
            continue
        yield name, score


def passing_scores(rows, minimum=60):
    for name, score in parse_scores(rows):
        if score >= minimum:
            yield name, score


def average_score(rows):
    total = 0
    count = 0
    for _, score in parse_scores(rows):
        total += score
        count += 1
    if count == 0:
        return None
    return total / count
```

### سؤال 7 — تحلیل طراحی
برای پردازش فایل چندگیگابایتی، چه زمانی generator مناسب‌تر از readlines است؟ چه زمانی تبدیل به list منطقی است؟

**پاسخ مورد انتظار:** وقتی داده را یک‌بار و مرحله‌ای مصرف می‌کنیم و لازم نیست همهٔ داده در حافظه باشد، generator مناسب است. اگر داده کوچک است، چند بار پیمایش لازم داریم یا عملیات به کل مجموعه نیاز دارد (مثلاً مرتب‌سازی کامل)، ذخیره در list می‌تواند انتخاب درستی باشد؛ تصمیم باید متناسب با محدودیت حافظه و نیاز الگوریتم باشد.

### سؤال 8 — چالش انتقالی
یک generator به نام `chunked(iterable, size)` طراحی کن که ورودی را به دسته‌های حداکثر sizeتایی yield کند. size باید عدد صحیح مثبت باشد. در پایان، دستهٔ ناقص هم باید برگردد.

**پاسخ نمونه:**

```python
def chunked(iterable, size):
    if isinstance(size, bool) or not isinstance(size, int) or size <= 0:
        raise ValueError("size must be a positive integer")
    iterator = iter(iterable)
    while True:
        chunk = []
        for _ in range(size):
            try:
                chunk.append(next(iterator))
            except StopIteration:
                break
        if not chunk:
            return
        yield chunk
        if len(chunk) < size:
            return
```

## 14) نمره‌دهی و تسلط

| بخش | امتیاز |
|---|---:|
| سؤالات ۱ تا ۵ | 25 |
| سه تابع pipeline و تست‌های آشکار | 35 |
| تحلیل مصرف حافظه و انتخاب ساختار | 15 |
| چالش chunked | 15 |
| توضیح تفاوت iterable، iterator و generator با مثال | 10 |
| **مجموع** | **100** |

**شرط تسلط:** حداقل ۸۰ از ۱۰۰ و عبور از تمام تست‌های کدنویسی.

## 15) تست‌های پنهان پیشنهادی

- parse_scores باید lazy باشد و پیش از next، منبع را مصرف نکند.
- ورودی generator به parse_scores پذیرفته شود.
- ردیف‌های دارای بیش از یک comma طبق قرارداد رد شوند.
- عدد منفی، ۱۰۱، اعشار و رشتهٔ خالی رد شوند.
- نام با فاصله trim شود؛ نام whitespace-only رد شود.
- minimum مرزی ۰ و ۱۰۰ درست کار کند.
- average روی یک ورودی یک‌بارمصرف فقط یک بار پیمایش انجام دهد.
- average بدون دادهٔ معتبر None بدهد.
- chunked ورودی را eager مصرف نکند.
- chunked برای size نامعتبر، از جمله bool، خطا بدهد.
- chunked دستهٔ آخر ناقص را حفظ کند و برای iterable خالی هیچ دسته‌ای تولید نکند.

## 16) جمع‌بندی

- iterable منبعی است که iterator می‌دهد؛ iterator مقدار بعدی را نگه می‌دارد؛ generator راه سادهٔ ساخت iterator با yield است.
- yield مقدار را تحویل می‌دهد و وضعیت تابع را حفظ می‌کند؛ return تابع را تمام می‌کند.
- lazy evaluation اجازه می‌دهد داده فقط هنگام نیاز تولید شود.
- generator expression برای جریان‌های ساده و pipelineها مفید است.
- iterator یک‌بارمصرف است؛ مصرف دوباره به منبع تازه یا ذخیرهٔ نتیجه نیاز دارد.
- جریان نامتناهی را محدود کن و منابعی مانند فایل را در محدودهٔ عمر درست مصرف کن.
- generator اغلب حافظه را کاهش می‌دهد، اما همیشه سریع‌تر نیست؛ اندازه‌گیری کن.

## 17) منابع رسمی

- Generator Expressions: https://docs.python.org/3/reference/expressions.html#generator-expressions
- Yield expressions: https://docs.python.org/3/reference/expressions.html#yield-expressions
- Iterator Types: https://docs.python.org/3/library/stdtypes.html#iterator-types
- itertools: https://docs.python.org/3/library/itertools.html
- PEP 255 — Simple Generators: https://peps.python.org/pep-0255/
