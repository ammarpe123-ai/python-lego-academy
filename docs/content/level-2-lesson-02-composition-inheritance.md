# PYTHON BRICKS — Level 2, Lesson 2
## ترکیب و ارث‌بری: رابطه را درست مدل کن

**شناسهٔ پیشنهادی:** `composition-vs-inheritance`  
**کتاب:** پایتون شیءگرا (`object-oriented-python`)  
**فصل:** ترکیب و ارث‌بری (`composition-and-inheritance`)  
**زبان:** فارسی  
**زمان هدف:** 55 تا 70 دقیقه  
**پیش‌نیاز:** کلاس، نمونه، ویژگی، متد، `self` و `__init__`

---

## 1) خروجی‌های یادگیری

پس از این درس، دانش‌آموز باید بتواند:

1. رابطهٔ «یک چیز دارد» را از رابطهٔ «یک چیز نوعی از چیز دیگر است» تشخیص دهد.
2. با ترکیب (composition) رفتار را به یک شیء همکار واگذار کند.
3. ارث‌بری (inheritance) را برای رابطهٔ واقعی زیرنوعی و قابل جایگزینی به کار ببرد، نه صرفاً برای حذف تکرار کد.
4. اثر `super()` و بازنویسی متد (overriding) را در یک زنجیرهٔ ساده توضیح دهد.
5. وابستگی‌های کلاس را از طریق سازنده تزریق کند تا تست‌پذیری بهتر شود.
6. یک طراحی نامناسب مبتنی بر ارث‌بری را به ترکیب تبدیل کند و با تست اثبات کند.

## 2) مسئلهٔ واقعی: چرا انتخاب رابطه مهم است؟

فرض کن در حال ساخت یک بازی هستیم. کلاس `Player` بازیکن را مدل می‌کند. بازیکن می‌تواند صدا تولید کند، اما آیا «بازیکن نوعی بلندگو است»؟ خیر. بازیکن **از یک بلندگو استفاده می‌کند** یا به یک سرویس صدا دسترسی دارد. این رابطه «داشتن/استفاده‌کردن» است، نه «نوعی بودن».

در مقابل، اگر `EmailNotification` و `SMSNotification` هر دو نوعی اعلان باشند و قرارداد یکسانی برای ارسال داشته باشند، ممکن است یک کلاس پایهٔ `Notification` معنی‌دار باشد. هر دو باید بتوانند در جایی که یک اعلان انتظار می‌رود جایگزین هم شوند.

دو پرسش راهنما:

- اگر بگویم «A یک نوع B است»، آیا در دنیای مسئله جمله دقیق و درست است؟
- اگر هر نمونهٔ A را به‌جای B قرار دهم، آیا رفتار مورد انتظار برنامه همچنان درست می‌ماند؟

پاسخ مثبت به هر دو، نشانه‌ای برای بررسی ارث‌بری است؛ نه مجوز خودکار. اگر A فقط از B برای انجام کاری استفاده می‌کند، ترکیب معمولاً مدل طبیعی‌تری است.

## 3) ترکیب (Composition): ساختن رفتار از همکاری اشیا

ترکیب یعنی یک شیء، شیء دیگری را به‌عنوان بخشی از وضعیت خود نگه می‌دارد و بخشی از کار را به آن واگذار می‌کند.

```python
class Speaker:
    def play(self, message):
        return f"Playing: {message}"


class Player:
    def __init__(self, speaker):
        self.speaker = speaker

    def announce(self, message):
        return self.speaker.play(message)


speaker = Speaker()
player = Player(speaker)
print(player.announce("Level completed"))
```

خروجی:

```text
Playing: Level completed
```

نکتهٔ اصلی خط `self.speaker = speaker` است: بازیکن خودش بلندگو نیست؛ یک بلندگو دارد. متد `announce` هم مسئول پخش صدا نیست، بلکه درخواست را به همکارش واگذار می‌کند. این واگذاری را delegation می‌نامیم.

### چرا وابستگی را در سازنده می‌گیریم؟

اگر `Player` داخل خودش همیشه `Speaker()` بسازد، به یک پیاده‌سازی مشخص قفل می‌شود. وقتی وابستگی را از بیرون دریافت کند، می‌توانیم بلندگوی واقعی، بلندگوی آزمایشی یا حتی یک شیء جایگزین به آن بدهیم. این کار تست را ساده‌تر می‌کند و coupling را کاهش می‌دهد.

```python
class SilentSpeaker:
    def __init__(self):
        self.messages = []

    def play(self, message):
        self.messages.append(message)
        return "recorded"


speaker = SilentSpeaker()
player = Player(speaker)
assert player.announce("hello") == "recorded"
assert speaker.messages == ["hello"]
```

این تست بدون پخش صدای واقعی، همکاری دو شیء را بررسی می‌کند.

## 4) ارث‌بری (Inheritance): تخصصی‌کردن یک نوع

ارث‌بری یعنی کلاس فرزند، رابط و رفتار کلاس پایه را به ارث می‌برد و می‌تواند رفتار مناسب نوع خاص خودش را اضافه یا بازنویسی کند.

```python
class Notification:
    def __init__(self, recipient):
        self.recipient = recipient

    def send(self, message):
        raise NotImplementedError("subclasses must implement send")


class EmailNotification(Notification):
    def send(self, message):
        return f"Email to {self.recipient}: {message}"


class SMSNotification(Notification):
    def send(self, message):
        return f"SMS to {self.recipient}: {message}"


notifications = [
    EmailNotification("a@example.com"),
    SMSNotification("+989120000000"),
]

for notification in notifications:
    print(notification.send("Your code is ready"))
```

خروجی:

```text
Email to a@example.com: Your code is ready
SMS to +989120000000: Your code is ready
```

هر دو شیء از نظر برنامه «اعلان» هستند و هر دو قرارداد `send(message)` را ارائه می‌کنند. حلقه لازم نیست نوع دقیق شیء را بداند؛ فقط به قرارداد مشترک تکیه می‌کند. این رفتار چندریختی (polymorphism) است.

### بازنویسی متد و super()

وقتی فرزند متدی با همان نام متد پایه تعریف می‌کند، پیاده‌سازی فرزند در فراخوانی معمول استفاده می‌شود. اگر بخواهیم رفتار پایه را هم اجرا کنیم، از `super()` استفاده می‌کنیم.

```python
class Notification:
    def __init__(self, recipient):
        self.recipient = recipient

    def describe(self):
        return f"Recipient: {self.recipient}"


class EmailNotification(Notification):
    def __init__(self, recipient, subject):
        super().__init__(recipient)
        self.subject = subject

    def describe(self):
        base = super().describe()
        return f"{base}, subject: {self.subject}"


email = EmailNotification("a@example.com", "Welcome")
print(email.describe())
```

خروجی:

```text
Recipient: a@example.com, subject: Welcome
```

`super().__init__(recipient)` سازندهٔ پایه را اجرا می‌کند تا مقداردهی مشترک در یک جا باقی بماند. اگر آن را حذف کنیم، `recipient` مقداردهی نمی‌شود و `describe` با خطا روبه‌رو خواهد شد.

## 5) خطر ارث‌بری اشتباه: زیرنوع باید قابل جایگزینی باشد

فرض کن کلاس `Bird` متد `fly()` دارد و کلاس `Penguin` از آن ارث می‌برد. اما پنگوئن پرواز نمی‌کند. اگر کد عمومی برای هر `Bird` بدون بررسی `fly()` را صدا بزند، پنگوئن قرارداد رفتاری را می‌شکند.

این یک نشانهٔ طراحی بد است: سلسله‌مراتب نام‌ها شاید ظاهراً منطقی باشد، اما رفتار قابل جایگزینی نیست. راه بهتر ممکن است جداکردن مفهوم پرواز در یک قابلیت مستقل باشد؛ مثلاً فقط پرندگان پروازکننده شیءای با رفتار `fly()` داشته باشند. در طراحی واقعی، همیشه باید از نیازهای رفتاری مسئله شروع کرد، نه از دسته‌بندی زیست‌شناختی یا شباهت اسمی.

**قاعده:** فرزند نباید پیش‌شرط‌های سخت‌گیرانه‌تری از پایه تحمیل کند یا تضمین‌های پایه را نقض کند. این همان ایدهٔ اصل جایگزینی لیسکوف (Liskov Substitution Principle) در سطح مقدماتی است.

## 6) مقایسهٔ تصمیم‌گیری

| پرسش | ترکیب | ارث‌بری |
|---|---|---|
| رابطهٔ اصلی | «دارد/استفاده می‌کند» | «نوعی از» |
| اتصال | معمولاً انعطاف‌پذیرتر | معمولاً محکم‌تر |
| تغییر رفتار | با تعویض همکار | با بازنویسی/تخصصی‌سازی |
| تست | تزریق همکار آزمایشی | جایگزینی زیرنوع |
| خطر رایج | واگذاری بیش از حد یا رابط مبهم | سلسله‌مراتب مصنوعی و نقض قرارداد |

ترکیب همیشه بهتر نیست و ارث‌بری هم ذاتاً بد نیست. هدف، انتخاب ساده‌ترین مدلی است که رابطهٔ واقعی و قرارداد رفتاری را درست نشان دهد. برای استفادهٔ مجدد صرفاً به‌خاطر چند خط کد مشترک، ارث‌بری نساز؛ تابع یا ترکیب شاید کافی باشد.

## 7) تحلیل قدم‌به‌قدم

کد زیر را دنبال کن:

```python
class Battery:
    def __init__(self, percent):
        self.percent = percent

    def charge(self, amount):
        self.percent = min(100, self.percent + amount)
        return self.percent


class Phone:
    def __init__(self, battery):
        self.battery = battery

    def charge(self):
        return self.battery.charge(10)


battery = Battery(85)
phone = Phone(battery)
print(phone.charge())
print(battery.percent)
```

تحلیل:

1. `Battery(85)` یک شیء با وضعیت اولیهٔ ۸۵ می‌سازد.
2. همان شیء به سازندهٔ `Phone` داده می‌شود؛ Phone مالک یک مرجع به همان باتری است.
3. `phone.charge()` متد باتری را با مقدار ۱۰ فراخوانی می‌کند.
4. باتری سقف ۱۰۰ را رعایت می‌کند؛ نتیجه ۹۵ است.
5. چاپ دوم ۹۵ را نشان می‌دهد، چون هر دو نام به همان شیء باتری اشاره می‌کنند.

خروجی:

```text
95
95
```

این مثال نشان می‌دهد ترکیب الزاماً به معنی کپی‌کردن شیء نیست؛ دو متغیر می‌توانند به یک نمونهٔ مشترک اشاره کنند. پس تغییر وضعیت از طریق یک مرجع، از مرجع دیگر هم دیده می‌شود.

## 8) تمرین ساختنی

یک سامانهٔ سفارش ساده بساز:

- کلاس `Inventory` موجودی یک کالا را نگه دارد.
- متد `remove(quantity)` اگر مقدار درخواستی مثبت و موجودی کافی بود، موجودی را کم کند و مقدار جدید را برگرداند.
- اگر مقدار صفر یا منفی بود، `ValueError` بدهد.
- اگر موجودی کافی نبود، `ValueError` بدهد.
- کلاس `Order` یک شیء Inventory را در سازنده دریافت کند.
- متد `fulfill(quantity)` درخواست را به Inventory واگذار کند و مقدار باقی‌مانده را برگرداند.
- Order نباید خودش موجودی جداگانه‌ای نگه دارد.

کد اولیه:

```python
class Inventory:
    def __init__(self, quantity):
        self.quantity = quantity

    def remove(self, quantity):
        # TODO: validate quantity and available stock
        pass


class Order:
    def __init__(self, inventory):
        # TODO: keep the injected dependency
        pass

    def fulfill(self, quantity):
        # TODO: delegate to inventory
        pass
```

## 9) اشتباه‌های رایج

1. **ارث‌بری برای حذف هر تکراری:** اشتراک چند خط کد به‌تنهایی رابطهٔ زیرنوعی نمی‌سازد. ابتدا تابع مشترک یا ترکیب را بررسی کن.
2. **ساخت وابستگی داخل کلاس مصرف‌کننده:** این کار تست را به پیاده‌سازی واقعی وابسته می‌کند. وابستگی را از بیرون تزریق کن.
3. **فراموش‌کردن super در سازندهٔ فرزند:** اگر پایه وضعیت لازم را مقداردهی می‌کند، حذف فراخوانی آن ممکن است شیء ناقص بسازد.
4. **فرض اینکه super یعنی والد مستقیم:** در پایتون، `super()` از ترتیب حل متد (MRO) پیروی می‌کند؛ در وراثت چندگانه فقط «کلاس والد مستقیم» نیست.
5. **بازنویسی بدون حفظ قرارداد:** فرزند باید رفتار مورد انتظار از پایه را حفظ کند.
6. **اشتباه گرفتن ترکیب با ساختن نمونه درون کلاس:** تزریق وابستگی یعنی مصرف‌کننده شیء همکار را دریافت کند؛ نه اینکه الزاماً خودش آن را بسازد.

## 10) جمع‌بندی

- ترکیب: یک شیء با همکاری شیء دیگر رفتار می‌سازد.
- واگذاری: متد کار را به همکار مناسب می‌سپارد.
- تزریق وابستگی: همکار از بیرون وارد می‌شود و تست‌پذیری را افزایش می‌دهد.
- ارث‌بری: یک نوع خاص، قرارداد و رفتار نوع عمومی‌تر را تخصصی می‌کند.
- چندریختی: کد با قرارداد مشترک کار می‌کند، نه با جزئیات کلاس دقیق.
- اصل جایگزینی: فرزند باید در جایی که پایه انتظار می‌رود، بدون شکستن تضمین‌ها قابل استفاده باشد.
- در صورت تردید، ترکیب را به‌عنوان گزینهٔ ساده‌تر بررسی کن؛ اما تصمیم نهایی را رابطه و قرارداد مسئله تعیین می‌کند.

## 11) بانک آزمون درس

### سؤال 1 — چندگزینه‌ای
کلاس `Car` یک شیء `Engine` را در سازنده دریافت می‌کند و در ویژگی `self.engine` نگه می‌دارد. این رابطه کدام است؟

A) ارث‌بری، چون ماشین نوعی موتور است  
B) ترکیب، چون ماشین از موتور استفاده می‌کند  
C) چندریختی، چون دو کلاس وجود دارند  
D) بازنویسی، چون سازنده اجرا می‌شود  

**پاسخ:** B  
**دلیل:** ماشین موتور دارد/از آن استفاده می‌کند؛ ماشین نوعی موتور نیست.

### سؤال 2 — پیش‌بینی خروجی
خروجی را دقیق بنویس:

```python
class Battery:
    def __init__(self, value):
        self.value = value

    def add(self, amount):
        self.value = min(100, self.value + amount)
        return self.value

battery = Battery(96)
print(battery.add(10))
print(battery.value)
```

**پاسخ:** `100\n100`  
**دلیل:** مقدار از سقف ۱۰۰ عبور نمی‌کند و وضعیت همان نمونه تغییر می‌کند.

### سؤال 3 — پاسخ کوتاه
«تزریق وابستگی» یعنی چه و چه فایده‌ای برای تست دارد؟

**پاسخ مورد انتظار:** وابستگی از بیرون به کلاس داده می‌شود؛ بنابراین می‌توان در تست یک شیء جایگزین/آزمایشی وارد کرد و کلاس را بدون سرویس واقعی بررسی کرد.

### سؤال 4 — چندگزینه‌ای
کدام جمله بهترین نشانه برای ارث‌بری است؟

A) دو کلاس چند خط کد مشابه دارند.  
B) یک کلاس می‌خواهد از کلاس دیگر یک متد صدا بزند.  
C) نمونهٔ کلاس فرزند باید در محل انتظار کلاس پایه قابل استفاده باشد و قراردادش را حفظ کند.  
D) نام دو کلاس شبیه هم است.

**پاسخ:** C  
**دلیل:** ارث‌بری باید رابطهٔ زیرنوعی و قابلیت جایگزینی را مدل کند؛ شباهت کد کافی نیست.

### سؤال 5 — اشکال‌زدایی
کد زیر را اصلاح کن تا مقدار recipient مقداردهی شود:

```python
class Notification:
    def __init__(self, recipient):
        self.recipient = recipient

class EmailNotification(Notification):
    def __init__(self, recipient, subject):
        self.subject = subject

email = EmailNotification("a@example.com", "Welcome")
print(email.recipient)
```

**پاسخ:** در سازندهٔ فرزند `super().__init__(recipient)` را اضافه کن.  
**دلیل:** سازندهٔ فرزند به‌طور خودکار سازندهٔ پایه را اجرا نمی‌کند.

### سؤال 6 — کدنویسی مستقل
کلاس‌های `Inventory` و `Order` را مطابق بخش «تمرین ساختنی» کامل کن. تست‌های پذیرش:

```python
inventory = Inventory(5)
order = Order(inventory)
assert order.fulfill(2) == 3
assert inventory.quantity == 3

try:
    order.fulfill(4)
except ValueError:
    pass
else:
    raise AssertionError("insufficient inventory must fail")

try:
    order.fulfill(0)
except ValueError:
    pass
else:
    raise AssertionError("zero quantity must fail")
```

**راه‌حل مرجع:**

```python
class Inventory:
    def __init__(self, quantity):
        if quantity < 0:
            raise ValueError("quantity cannot be negative")
        self.quantity = quantity

    def remove(self, quantity):
        if quantity <= 0:
            raise ValueError("quantity must be positive")
        if quantity > self.quantity:
            raise ValueError("insufficient inventory")
        self.quantity -= quantity
        return self.quantity


class Order:
    def __init__(self, inventory):
        self.inventory = inventory

    def fulfill(self, quantity):
        return self.inventory.remove(quantity)
```

### سؤال 7 — تحلیل طراحی
یک کلاس `Robot` از `WiFiConnection` ارث‌بری می‌کند، فقط چون برای ارسال پیام به Wi-Fi نیاز دارد. چرا این طراحی مشکوک است و چه جایگزینی پیشنهاد می‌کنی؟

**پاسخ مورد انتظار:** ربات نوعی اتصال Wi-Fi نیست؛ از اتصال استفاده می‌کند. یک شیء اتصال را به سازندهٔ Robot تزریق و عملیات ارسال را به آن واگذار می‌کنیم.

### سؤال 8 — چالش انتقالی
فرض کن دو نوع گزارش‌گر `JSONReporter` و `CSVReporter` داری. هر دو متد `render(data)` دارند، اما پیاده‌سازی متفاوت است. یک تابع عمومی بنویس که هر گزارش‌گر سازگار را بگیرد و خروجی آن را برگرداند؛ تابع نباید نوع دقیق گزارش‌گر را بررسی کند.

**پاسخ نمونه:**

```python
def create_report(reporter, data):
    return reporter.render(data)
```

**دلیل:** تابع به قرارداد رفتاری `render` وابسته است، نه به نام کلاس. این همان برنامه‌نویسی بر اساس رابط/پروتکل است.

## 12) معیار نمره‌دهی

| بخش | امتیاز |
|---|---:|
| سؤال‌های ۱، ۲، ۳، ۴، ۵ | 5 × 5 = 25 |
| کدنویسی مستقل و تست‌های پذیرش | 35 |
| تحلیل طراحی (سؤال ۷) | 15 |
| چالش انتقالی (سؤال ۸) | 15 |
| توضیح شفاهی/متنی تفاوت ترکیب و ارث‌بری با مثال خود دانش‌آموز | 10 |
| **مجموع** | **100** |

**حد تسلط پیشنهادی:** 80 از 100، به‌علاوهٔ قبولی تمام تست‌های کدنویسی. نمرهٔ بالا بدون عبور از تست‌های پذیرش، تسلط عملی محسوب نمی‌شود.

## 13) تست‌های پنهان پیشنهادی برای ارزیابی کد

عامل هنگام تبدیل این درس به تمرین اجرایی باید علاوه بر تست‌های آشکار، این موارد را نیز اجرا کند:

- موجودی اولیهٔ صفر مجاز باشد؛ منفی نباشد.
- درخواست منفی، صفر و بیشتر از موجودی رد شود.
- شکست سفارش نباید موجودی را تغییر دهد.
- دو سفارش که یک Inventory مشترک می‌گیرند باید تغییر وضعیت مشترک را ببینند.
- Order باید همان Inventory تزریق‌شده را استفاده کند و موجودی موازی نسازد.
- پس از اجرای چند درخواست معتبر، مقدار نهایی دقیق باشد.

## 14) منابع مرجع

- Python Tutorial — Classes: https://docs.python.org/3/tutorial/classes.html
- Python Data Model: https://docs.python.org/3/reference/datamodel.html
- Python `super()`: https://docs.python.org/3/library/functions.html#super

منابع برای مطالعهٔ تکمیلی‌اند؛ متن درس باید برای یادگیری اولیه بدون خروج از سایت کافی باشد.
