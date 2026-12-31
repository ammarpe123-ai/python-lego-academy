import type { Lesson } from '../../types';

const DEPENDENCY_INJECTION_ANSWER =
  'وابستگی از بیرون به کلاس داده می‌شود؛ بنابراین می‌توان در تست یک شیء جایگزین/آزمایشی وارد کرد و کلاس را بدون سرویس واقعی بررسی کرد.';

const ROBOT_DESIGN_ANSWER =
  'ربات نوعی اتصال Wi-Fi نیست؛ از اتصال استفاده می‌کند. یک شیء اتصال را به سازندهٔ Robot تزریق و عملیات ارسال را به آن واگذار می‌کنیم.';

export const compositionVsInheritanceLesson: Lesson = {
  id: 'composition-vs-inheritance',
  bookId: 'object-oriented-python',
  chapterId: 'composition-and-inheritance',
  number: 2,
  title: 'ترکیب و ارث‌بری: رابطه را درست مدل کن',
  summary:
    'ترکیب را از ارث‌بری جدا کن: رابطهٔ «دارد/استفاده می‌کند» را با واگذاری و تزریق وابستگی مدل کن و ارث‌بری را فقط برای زیرنوع واقعی و قابل جایگزینی به کار ببر.',
  level: 'intermediate',
  durationMinutes: 65,
  objectives: [
    'رابطهٔ «یک چیز دارد» را از رابطهٔ «یک چیز نوعی از چیز دیگر است» تشخیص بده.',
    'با ترکیب (composition) رفتار را به یک شیء همکار واگذار کن.',
    'ارث‌بری (inheritance) را برای رابطهٔ واقعی زیرنوعی و قابل جایگزینی به کار ببر، نه صرفاً برای حذف تکرار کد.',
    'اثر super() و بازنویسی متد (overriding) را در یک زنجیرهٔ ساده توضیح بده.',
    'وابستگی‌های کلاس را از طریق سازنده تزریق کن تا تست‌پذیری بهتر شود.',
    'یک طراحی نامناسب مبتنی بر ارث‌بری را به ترکیب تبدیل کن و با تست اثبات کن.',
  ],
  prerequisites: ['objects-state-and-behavior'],
  skills: ['ترکیب', 'ارث‌بری', 'واگذاری', 'تزریق وابستگی', 'چندریختی'],
  stages: {
    understand: [
      {
        kind: 'p',
        text:
          'فرض کن در حال ساخت یک بازی هستیم. کلاس Player بازیکن را مدل می‌کند. بازیکن می‌تواند صدا تولید کند، اما آیا «بازیکن نوعی بلندگو است»؟ خیر. بازیکن از یک بلندگو استفاده می‌کند یا به یک سرویس صدا دسترسی دارد. این رابطه «داشتن/استفاده‌کردن» است، نه «نوعی بودن».',
      },
      {
        kind: 'p',
        text:
          'در مقابل، اگر EmailNotification و SMSNotification هر دو نوعی اعلان باشند و قرارداد یکسانی برای ارسال داشته باشند، ممکن است یک کلاس پایهٔ Notification معنی‌دار باشد. هر دو باید بتوانند در جایی که یک اعلان انتظار می‌رود جایگزین هم شوند.',
      },
      { kind: 'h', text: 'دو پرسش راهنما' },
      {
        kind: 'list',
        items: [
          'اگر بگویم «A یک نوع B است»، آیا در دنیای مسئله جمله دقیق و درست است؟',
          'اگر هر نمونهٔ A را به‌جای B قرار دهم، آیا رفتار مورد انتظار برنامه همچنان درست می‌ماند؟',
        ],
      },
      {
        kind: 'p',
        text:
          'پاسخ مثبت به هر دو، نشانه‌ای برای بررسی ارث‌بری است؛ نه مجوز خودکار. اگر A فقط از B برای انجام کاری استفاده می‌کند، ترکیب معمولاً مدل طبیعی‌تری است.',
      },
      { kind: 'h', text: 'ترکیب: ساختن رفتار از همکاری اشیا' },
      {
        kind: 'p',
        text:
          'ترکیب یعنی یک شیء، شیء دیگری را به‌عنوان بخشی از وضعیت خود نگه می‌دارد و بخشی از کار را به آن واگذار می‌کند.',
      },
      {
        kind: 'code',
        caption: 'بازیکن یک بلندگو دارد، نه این‌که نوعی بلندگو باشد',
        code: `class Speaker:
    def play(self, message):
        return f"Playing: {message}"


class Player:
    def __init__(self, speaker):
        self.speaker = speaker

    def announce(self, message):
        return self.speaker.play(message)


speaker = Speaker()
player = Player(speaker)
print(player.announce("Level completed"))`,
      },
      { kind: 'output', text: 'Playing: Level completed' },
      {
        kind: 'p',
        text:
          'نکتهٔ اصلی خط self.speaker = speaker است: بازیکن خودش بلندگو نیست؛ یک بلندگو دارد. متد announce هم مسئول پخش صدا نیست، بلکه درخواست را به همکارش واگذار می‌کند. این واگذاری را delegation می‌نامیم.',
      },
      { kind: 'h', text: 'چرا وابستگی را در سازنده می‌گیریم؟' },
      {
        kind: 'p',
        text:
          'اگر Player داخل خودش همیشه Speaker() بسازد، به یک پیاده‌سازی مشخص قفل می‌شود. وقتی وابستگی را از بیرون دریافت کند، می‌توانیم بلندگوی واقعی، بلندگوی آزمایشی یا حتی یک شیء جایگزین به آن بدهیم. این کار تست را ساده‌تر می‌کند و coupling را کاهش می‌دهد.',
      },
      {
        kind: 'code',
        caption: 'همکار آزمایشی برای بررسی واگذاری، بدون پخش صدای واقعی',
        code: `class SilentSpeaker:
    def __init__(self):
        self.messages = []

    def play(self, message):
        self.messages.append(message)
        return "recorded"


speaker = SilentSpeaker()
player = Player(speaker)
assert player.announce("hello") == "recorded"
assert speaker.messages == ["hello"]`,
      },
      {
        kind: 'p',
        text:
          'این تست بدون پخش صدای واقعی، همکاری دو شیء را بررسی می‌کند.',
      },
      { kind: 'h', text: 'ارث‌بری: تخصصی‌کردن یک نوع' },
      {
        kind: 'p',
        text:
          'ارث‌بری یعنی کلاس فرزند، رابط و رفتار کلاس پایه را به ارث می‌برد و می‌تواند رفتار مناسب نوع خاص خودش را اضافه یا بازنویسی کند.',
      },
      {
        kind: 'code',
        caption: 'یک قرارداد مشترک برای اعلان‌ها',
        code: `class Notification:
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
    print(notification.send("Your code is ready"))`,
      },
      {
        kind: 'output',
        text: 'Email to a@example.com: Your code is ready\nSMS to +989120000000: Your code is ready',
      },
      {
        kind: 'p',
        text:
          'هر دو شیء از نظر برنامه «اعلان» هستند و هر دو قرارداد send(message) را ارائه می‌کنند. حلقه لازم نیست نوع دقیق شیء را بداند؛ فقط به قرارداد مشترک تکیه می‌کند. این رفتار چندریختی (polymorphism) است.',
      },
      { kind: 'h', text: 'بازنویسی متد و super()' },
      {
        kind: 'p',
        text:
          'وقتی فرزند متدی با همان نام متد پایه تعریف می‌کند، پیاده‌سازی فرزند در فراخوانی معمول استفاده می‌شود. اگر بخواهیم رفتار پایه را هم اجرا کنیم، از super() استفاده می‌کنیم.',
      },
      {
        kind: 'code',
        caption: 'فراخوانی سازنده و رفتار پایه با super()',
        code: `class Notification:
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
print(email.describe())`,
      },
      { kind: 'output', text: 'Recipient: a@example.com, subject: Welcome' },
      {
        kind: 'p',
        text:
          'super().__init__(recipient) سازندهٔ پایه را اجرا می‌کند تا مقداردهی مشترک در یک جا باقی بماند. اگر آن را حذف کنیم، recipient مقداردهی نمی‌شود و describe با خطا روبه‌رو خواهد شد.',
      },
    ],
    analyze: [
      { kind: 'h', text: 'خطر ارث‌بری اشتباه: زیرنوع باید قابل جایگزینی باشد' },
      {
        kind: 'p',
        text:
          'فرض کن کلاس Bird متد fly() دارد و کلاس Penguin از آن ارث می‌برد. اما پنگوئن پرواز نمی‌کند. اگر کد عمومی برای هر Bird بدون بررسی fly() را صدا بزند، پنگوئن قرارداد رفتاری را می‌شکند.',
      },
      {
        kind: 'p',
        text:
          'این یک نشانهٔ طراحی بد است: سلسله‌مراتب نام‌ها شاید ظاهراً منطقی باشد، اما رفتار قابل جایگزینی نیست. راه بهتر ممکن است جداکردن مفهوم پرواز در یک قابلیت مستقل باشد؛ مثلاً فقط پرندگان پروازکننده شیءای با رفتار fly() داشته باشند. در طراحی واقعی، همیشه باید از نیازهای رفتاری مسئله شروع کرد، نه از دسته‌بندی زیست‌شناختی یا شباهت اسمی.',
      },
      {
        kind: 'callout',
        tone: 'warning',
        title: 'قاعدهٔ جایگزینی',
        text:
          'فرزند نباید پیش‌شرط‌های سخت‌گیرانه‌تری از پایه تحمیل کند یا تضمین‌های پایه را نقض کند. این همان ایدهٔ اصل جایگزینی لیسکوف (Liskov Substitution Principle) در سطح مقدماتی است.',
      },
      { kind: 'h', text: 'مقایسهٔ تصمیم‌گیری' },
      {
        kind: 'table',
        headers: ['پرسش', 'ترکیب', 'ارث‌بری'],
        rows: [
          ['رابطهٔ اصلی', '«دارد/استفاده می‌کند»', '«نوعی از»'],
          ['اتصال', 'معمولاً انعطاف‌پذیرتر', 'معمولاً محکم‌تر'],
          ['تغییر رفتار', 'با تعویض همکار', 'با بازنویسی/تخصصی‌سازی'],
          ['تست', 'تزریق همکار آزمایشی', 'جایگزینی زیرنوع'],
          ['خطر رایج', 'واگذاری بیش از حد یا رابط مبهم', 'سلسله‌مراتب مصنوعی و نقض قرارداد'],
        ],
      },
      {
        kind: 'p',
        text:
          'ترکیب همیشه بهتر نیست و ارث‌بری هم ذاتاً بد نیست. هدف، انتخاب ساده‌ترین مدلی است که رابطهٔ واقعی و قرارداد رفتاری را درست نشان دهد. برای استفادهٔ مجدد صرفاً به‌خاطر چند خط کد مشترک، ارث‌بری نساز؛ تابع یا ترکیب شاید کافی باشد.',
      },
      { kind: 'h', text: 'تحلیل قدم‌به‌قدم' },
      {
        kind: 'p',
        text: 'کد زیر را دنبال کن:',
      },
      {
        kind: 'code',
        code: `class Battery:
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
print(battery.percent)`,
      },
      { kind: 'output', text: '95\n95' },
      { kind: 'h', text: 'تحلیل' },
      {
        kind: 'list',
        ordered: true,
        items: [
          'Battery(85) یک شیء با وضعیت اولیهٔ ۸۵ می‌سازد.',
          'همان شیء به سازندهٔ Phone داده می‌شود؛ Phone مالک یک مرجع به همان باتری است.',
          'phone.charge() متد باتری را با مقدار ۱۰ فراخوانی می‌کند.',
          'باتری سقف ۱۰۰ را رعایت می‌کند؛ نتیجه ۹۵ است.',
          'چاپ دوم ۹۵ را نشان می‌دهد، چون هر دو نام به همان شیء باتری اشاره می‌کنند.',
        ],
      },
      {
        kind: 'p',
        text:
          'این مثال نشان می‌دهد ترکیب الزاماً به معنی کپی‌کردن شیء نیست؛ دو متغیر می‌توانند به یک نمونهٔ مشترک اشاره کنند. پس تغییر وضعیت از طریق یک مرجع، از مرجع دیگر هم دیده می‌شود.',
      },
    ],
    build: [
      {
        kind: 'p',
        text: 'یک سامانهٔ سفارش ساده بساز:',
      },
      {
        kind: 'list',
        items: [
          'کلاس Inventory موجودی یک کالا را نگه دارد.',
          'متد remove(quantity) اگر مقدار درخواستی مثبت و موجودی کافی بود، موجودی را کم کند و مقدار جدید را برگرداند.',
          'اگر مقدار صفر یا منفی بود، ValueError بدهد.',
          'اگر موجودی کافی نبود، ValueError بدهد.',
          'کلاس Order یک شیء Inventory را در سازنده دریافت کند.',
          'متد fulfill(quantity) درخواست را به Inventory واگذار کند و مقدار باقی‌مانده را برگرداند.',
          'Order نباید خودش موجودی جداگانه‌ای نگه دارد.',
        ],
      },
      { kind: 'h', text: 'کد اولیه' },
      {
        kind: 'code',
        caption: 'نقطهٔ شروع تمرین ساختنی',
        code: `class Inventory:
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
        pass`,
      },
      { kind: 'h', text: 'تست‌های پذیرش' },
      {
        kind: 'code',
        caption: 'این بررسی‌ها پس از تکمیل کد باید پاس شوند',
        code: `inventory = Inventory(5)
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
    raise AssertionError("zero quantity must fail")`,
      },
      {
        kind: 'callout',
        tone: 'tip',
        title: 'قرارداد را در داده ورودی نگه دار',
        text:
          'موجودی صفر مجاز است، اما موجودی اولیهٔ منفی نه. درخواست صفر یا منفی هم پیش از هر تغییری باید رد شود؛ سفارش ناموفق نباید موجودی را تغییر بدهد. Order باید همان Inventory تزریق‌شده را استفاده کند، نه یک موجودی موازی.',
      },
    ],
    verify: [
      {
        kind: 'p',
        text:
          'در این مرحله، هشت پرسش و چالش بانک آزمون را به تمرین‌های اجرایی تبدیل می‌کنیم. تمرین‌های کدنویسی با assertionهای واقعی پایتون بررسی می‌شوند و پاسخ تشریحی تا زمانی که خودت درخواست نکنی نمایش داده نمی‌شود.',
      },
      { kind: 'h', text: 'معیار نمره‌دهی' },
      {
        kind: 'table',
        headers: ['بخش', 'امتیاز'],
        rows: [
          ['سؤال‌های ۱، ۲، ۳، ۴، ۵', '5 × 5 = 25'],
          ['کدنویسی مستقل و تست‌های پذیرش', '35'],
          ['تحلیل طراحی (سؤال ۷)', '15'],
          ['چالش انتقالی (سؤال ۸)', '15'],
          ['توضیح شفاهی/متنی تفاوت ترکیب و ارث‌بری با مثال خود دانش‌آموز', '10'],
          ['مجموع', '100'],
        ],
      },
      {
        kind: 'callout',
        tone: 'info',
        title: 'حد تسلط',
        text:
          'حد تسلط پیشنهادی: ۸۰ از ۱۰۰، به‌علاوهٔ قبولی تمام تست‌های کدنویسی. نمرهٔ بالا بدون عبور از تست‌های پذیرش، تسلط عملی محسوب نمی‌شود. در این پلتفرم، تسلط درس فقط با پاس شدن همهٔ تمرین‌ها ثبت می‌شود؛ جدول بالا برای ارزیابی کلاسی یا انسانی است.',
      },
      {
        kind: 'callout',
        tone: 'tip',
        title: 'بررسی‌های اجرایی',
        text:
          'بررسی‌های کد شامل حالت‌های مرزی بیشتری از نمونه‌های آشکار است. کد را اجرا کن و بازخورد تست‌ها را بخوان؛ برای دیدن پاسخ، ابتدا تلاش کن یا راهنماها را باز کن.',
      },
    ],
  },
  perspectives: {
    beginner:
      'اگر بازیکن یک بلندگو دارد و صدای پخش را به آن می‌سپارد، ترکیب را دیده‌ای. بازیکن نوعی بلندگو نیست؛ فقط از آن استفاده می‌کند. ارث‌بری وقتی معنی دارد که بگویی نوع خاصی از یک چیز عمومی‌تر است و بتوانی آن را جایگزین کنی.',
    intermediate:
      'ترکیب و تزریق وابستگی، همکار را از بیرون وارد می‌کنند و تست را ساده می‌کنند. ارث‌بری قرارداد و رفتار پایه را به فرزند منتقل می‌کند؛ تنها وقتی از آن استفاده کن که رابطهٔ زیرنوعی واقعی و قابلیت جایگزینی وجود دارد. برای حذف چند خط تکراری، تابع یا ترکیب ساده‌تر است.',
    advanced:
      'اصل جایگزینی لیسکوف معیار اصلی است: فرزند نباید پیش‌شرط‌های سخت‌گیرانه‌تری تحمیل کند یا تضمین‌های پایه را نقض کند. super() از MRO پیروی می‌کند و در وراثت چندگانه صرفاً به والد مستقیم اشاره نمی‌کند. طراحی خوب از قرارداد رفتاری مسئله شروع می‌شود، نه از شباهت نام کلاس‌ها.',
  },
  examples: [
    {
      id: 'composition-player-speaker',
      title: 'ترکیب: بازیکن و بلندگو',
      description: 'بازیکن یک همکار می‌گیرد و پخش صدا را به آن واگذار می‌کند.',
      code: `class Speaker:
    def play(self, message):
        return f"Playing: {message}"


class Player:
    def __init__(self, speaker):
        self.speaker = speaker

    def announce(self, message):
        return self.speaker.play(message)


speaker = Speaker()
player = Player(speaker)
print(player.announce("Level completed"))`,
      expectedOutput: 'Playing: Level completed',
      editable: true,
    },
    {
      id: 'dependency-injection-silent-speaker',
      title: 'تزریق همکار آزمایشی',
      description: 'بدون سرویس واقعی، همکاری دو شیء را با یک همکار آزمایشی بررسی کن.',
      code: `class Speaker:
    def play(self, message):
        return f"Playing: {message}"


class Player:
    def __init__(self, speaker):
        self.speaker = speaker

    def announce(self, message):
        return self.speaker.play(message)


class SilentSpeaker:
    def __init__(self):
        self.messages = []

    def play(self, message):
        self.messages.append(message)
        return "recorded"


speaker = SilentSpeaker()
player = Player(speaker)
assert player.announce("hello") == "recorded"
assert speaker.messages == ["hello"]`,
      editable: true,
    },
    {
      id: 'inheritance-notifications',
      title: 'ارث‌بری: قرارداد مشترک اعلان‌ها',
      description: 'حلقه با قرارداد send کار می‌کند، نه با نوع دقیق هر اعلان.',
      code: `class Notification:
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
    print(notification.send("Your code is ready"))`,
      expectedOutput: 'Email to a@example.com: Your code is ready\nSMS to +989120000000: Your code is ready',
      editable: true,
    },
    {
      id: 'super-describe',
      title: 'بازنویسی متد و super()',
      description: 'سازنده و رفتار پایه را با super() نگه دار و تخصصی‌سازی کن.',
      code: `class Notification:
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
print(email.describe())`,
      expectedOutput: 'Recipient: a@example.com, subject: Welcome',
      editable: true,
    },
    {
      id: 'composition-battery-phone',
      title: 'ترکیب: باتری و گوشی',
      description: 'Phone مالک یک مرجع به همان Battery است؛ تغییر وضعیت از هر دو مرجع دیده می‌شود.',
      code: `class Battery:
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
print(battery.percent)`,
      expectedOutput: '95\n95',
      editable: true,
    },
  ],
  exercises: [
    {
      id: 'comp-mc-1',
      type: 'multiple-choice',
      title: 'رابطهٔ ماشین و موتور را تشخیص بده',
      prompt:
        'کلاس `Car` یک شیء `Engine` را در سازنده دریافت می‌کند و در ویژگی `self.engine` نگه می‌دارد. این رابطه کدام است؟',
      options: [
        'ارث‌بری، چون ماشین نوعی موتور است',
        'ترکیب، چون ماشین از موتور استفاده می‌کند',
        'چندریختی، چون دو کلاس وجود دارند',
        'بازنویسی، چون سازنده اجرا می‌شود',
      ],
      correctIndex: 1,
      optionExplanations: [
        'نادرست: ماشین نوعی موتور نیست؛ فقط از موتور استفاده می‌کند.',
        'درست: ماشین موتور دارد/از آن استفاده می‌کند؛ ماشین نوعی موتور نیست.',
        'نادرست: وجود دو کلاس به‌تنهایی چندریختی نیست؛ چندریختی به قرارداد مشترک رفتاری نیاز دارد.',
        'نادرست: بازنویسی مربوط به تعریف متدی با نام مشترک در فرزند است، نه رابطهٔ داشتن.',
      ],
      hints: [
        'بپرس آیا ماشین «نوعی موتور» است یا «یک موتور دارد».',
        'واژهٔ self.engine نشان می‌دهد ماشین یک همکار را نگه می‌دارد.',
      ],
      solution: 'ترکیب، چون ماشین از موتور استفاده می‌کند',
      explanation:
        'ماشین موتور دارد/از آن استفاده می‌کند؛ ماشین نوعی موتور نیست. بنابراین رابطه ترکیب است، نه ارث‌بری.',
    },
    {
      id: 'comp-predict-battery',
      type: 'predict-output',
      title: 'خروجی شارژ باتری را پیش‌بینی کن',
      prompt: 'خروجی را دقیق بنویس:',
      code: `class Battery:
    def __init__(self, value):
        self.value = value

    def add(self, amount):
        self.value = min(100, self.value + amount)
        return self.value

battery = Battery(96)
print(battery.add(10))
print(battery.value)`,
      expectedOutput: '100\n100',
      hints: [
        'تابع min سقف ۱۰۰ را اعمال می‌کند.',
        'مقدار روی همان نمونهٔ battery تغییر می‌کند.',
      ],
      solution: '100\n100',
      explanation:
        'مقدار از سقف ۱۰۰ عبور نمی‌کند و وضعیت همان نمونه تغییر می‌کند؛ بنابراین هر دو چاپ ۱۰۰ است.',
    },
    {
      id: 'comp-short-injection',
      type: 'short-answer',
      title: 'تزریق وابستگی را توضیح بده',
      prompt: '«تزریق وابستگی» یعنی چه و چه فایده‌ای برای تست دارد؟',
      acceptedAnswers: [
        DEPENDENCY_INJECTION_ANSWER,
        'تزریق وابستگی',
        'dependency injection',
        'وابستگی از بیرون به کلاس داده می‌شود',
      ],
      hints: [
        'به جای ساخت وابستگی داخل کلاس، آن را از بیرون بگیر.',
        'در تست می‌توانی یک شیء جایگزین یا آزمایشی وارد کنی.',
      ],
      solution: DEPENDENCY_INJECTION_ANSWER,
      explanation:
        'وابستگی از بیرون به کلاس داده می‌شود؛ بنابراین می‌توان در تست یک شیء جایگزین/آزمایشی وارد کرد و کلاس را بدون سرویس واقعی بررسی کرد.',
    },
    {
      id: 'comp-mc-inheritance-signal',
      type: 'multiple-choice',
      title: 'بهترین نشانهٔ ارث‌بری را انتخاب کن',
      prompt: 'کدام جمله بهترین نشانه برای ارث‌بری است؟',
      options: [
        'دو کلاس چند خط کد مشابه دارند.',
        'یک کلاس می‌خواهد از کلاس دیگر یک متد صدا بزند.',
        'نمونهٔ کلاس فرزند باید در محل انتظار کلاس پایه قابل استفاده باشد و قراردادش را حفظ کند.',
        'نام دو کلاس شبیه هم است.',
      ],
      correctIndex: 2,
      optionExplanations: [
        'نادرست: شباهت کد به‌تنهایی رابطهٔ زیرنوعی نمی‌سازد؛ تابع یا ترکیب ممکن است کافی باشد.',
        'نادرست: صدا زدن متد کلاس دیگر معمولاً ترکیب یا واگذاری است، نه ارث‌بری.',
        'درست: ارث‌بری باید رابطهٔ زیرنوعی و قابلیت جایگزینی را مدل کند؛ شباهت کد کافی نیست.',
        'نادرست: شباهت نام کلاس‌ها معیار طراحی نیست.',
      ],
      hints: [
        'به قابلیت جایگزینی و حفظ قرارداد فکر کن.',
        'شباهت اسمی یا تکرار کد کافی نیست.',
      ],
      solution:
        'نمونهٔ کلاس فرزند باید در محل انتظار کلاس پایه قابل استفاده باشد و قراردادش را حفظ کند.',
      explanation:
        'ارث‌بری باید رابطهٔ زیرنوعی و قابلیت جایگزینی را مدل کند؛ شباهت کد کافی نیست.',
    },
    {
      id: 'comp-debug-super',
      type: 'debug',
      title: 'سازندهٔ فرزند را تعمیر کن',
      prompt:
        'کد زیر را اصلاح کن تا مقدار recipient مقداردهی شود:',
      starterCode: `class Notification:
    def __init__(self, recipient):
        self.recipient = recipient


class EmailNotification(Notification):
    def __init__(self, recipient, subject):
        self.subject = subject


email = EmailNotification("a@example.com", "Welcome")
print(email.recipient)`,
      tests: `email = EmailNotification("a@example.com", "Welcome")
assert email.recipient == "a@example.com", "recipient must be initialized by the base constructor"
assert email.subject == "Welcome", "subject must still be stored"`,
      hints: [
        'سازندهٔ فرزند به‌طور خودکار سازندهٔ پایه را اجرا نمی‌کند.',
        'در سازندهٔ فرزند super().__init__(recipient) را اضافه کن.',
      ],
      solution: `class Notification:
    def __init__(self, recipient):
        self.recipient = recipient


class EmailNotification(Notification):
    def __init__(self, recipient, subject):
        super().__init__(recipient)
        self.subject = subject


email = EmailNotification("a@example.com", "Welcome")
print(email.recipient)`,
      explanation:
        'سازندهٔ فرزند به‌طور خودکار سازندهٔ پایه را اجرا نمی‌کند. با super().__init__(recipient) مقدار مشترک recipient در پایه مقداردهی می‌شود.',
    },
    {
      id: 'comp-code-inventory',
      type: 'code',
      title: 'سامانهٔ سفارش با موجودی مشترک',
      prompt:
        'کلاس‌های `Inventory` و `Order` را مطابق بخش «تمرین ساختنی» کامل کن. تست‌های پذیرش شامل حالت‌های مرزی و اشتراک موجودی هستند.',
      starterCode: `class Inventory:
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
        pass`,
      tests: `def expect_value_error(action, label):
    try:
        action()
    except ValueError:
        return
    raise AssertionError(label)


inventory = Inventory(5)
order = Order(inventory)
assert order.fulfill(2) == 3, "first valid order must leave quantity 3"
assert inventory.quantity == 3, "inventory must be updated through the shared object"
assert order.inventory is inventory, "Order must keep the injected Inventory"

before = inventory.quantity
expect_value_error(lambda: order.fulfill(4), "insufficient inventory must raise ValueError")
assert inventory.quantity == before, "a failed order must not change inventory"
expect_value_error(lambda: order.fulfill(0), "zero quantity must raise ValueError")
expect_value_error(lambda: order.fulfill(-1), "negative quantity must raise ValueError")
assert inventory.quantity == before, "invalid quantities must not change inventory"

zero = Inventory(0)
zero_order = Order(zero)
expect_value_error(lambda: zero_order.fulfill(1), "zero inventory cannot fulfill an order")
assert zero.quantity == 0, "failed order must not change zero inventory"

expect_value_error(lambda: Inventory(-1), "negative initial inventory must raise ValueError")

shared = Inventory(5)
first = Order(shared)
second = Order(shared)
assert first.fulfill(2) == 3, "first shared order must use the shared inventory"
assert second.fulfill(1) == 2, "second shared order must see the updated shared inventory"
assert shared.quantity == 2, "both orders must share one Inventory"
assert first.inventory is shared, "first order must use the injected shared Inventory"
assert second.inventory is shared, "second order must use the injected shared Inventory"
assert not hasattr(first, "quantity"), "Order must not keep a parallel quantity"
assert first.fulfill(1) == 1, "final shared quantity must be exact"
assert second.fulfill(1) == 0, "final shared quantity must reach zero"`,
      hints: [
        'در سازندهٔ Inventory موجودی منفی را رد کن، اما صفر را مجاز بدان.',
        'در remove ابتدا quantity <= 0 و سپس quantity > self.quantity را بررسی کن.',
        'Order فقط self.inventory = inventory را نگه می‌دارد و fulfill را واگذار می‌کند.',
      ],
      solution: `class Inventory:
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
        return self.inventory.remove(quantity)`,
      explanation:
        'Inventory اعتبارسنجی را در نقطهٔ ورود داده انجام می‌دهد و Order فقط درخواست را به همان شیء تزریق‌شده واگذار می‌کند. بنابراین دو Order که یک Inventory مشترک می‌گیرند، وضعیت مشترک را می‌بینند و سفارش ناموفق موجودی را تغییر نمی‌دهد.',
      independent: true,
    },
    {
      id: 'comp-short-robot-design',
      type: 'short-answer',
      title: 'طراحی Robot و WiFi را تحلیل کن',
      prompt:
        'یک کلاس `Robot` از `WiFiConnection` ارث‌بری می‌کند، فقط چون برای ارسال پیام به Wi-Fi نیاز دارد. چرا این طراحی مشکوک است و چه جایگزینی پیشنهاد می‌کنی؟',
      acceptedAnswers: [
        ROBOT_DESIGN_ANSWER,
        'ترکیب',
        'composition',
        'تزریق وابستگی',
        'dependency injection',
      ],
      hints: [
        'بپرس آیا ربات «نوعی اتصال Wi-Fi» است یا «از اتصال استفاده می‌کند».',
        'اتصال را به سازندهٔ Robot تزریق کن و ارسال را به آن واگذار کن.',
      ],
      solution: ROBOT_DESIGN_ANSWER,
      explanation:
        'ربات نوعی اتصال Wi-Fi نیست؛ از اتصال استفاده می‌کند. یک شیء اتصال را به سازندهٔ Robot تزریق و عملیات ارسال را به آن واگذار می‌کنیم.',
    },
    {
      id: 'comp-code-report',
      type: 'code',
      title: 'تابع عمومی گزارش‌گر بنویس',
      prompt:
        'فرض کن دو نوع گزارش‌گر `JSONReporter` و `CSVReporter` داری. هر دو متد `render(data)` دارند، اما پیاده‌سازی متفاوت است. تابع `create_report(reporter, data)` را بنویس که هر گزارش‌گر سازگار را بگیرد و خروجی آن را برگرداند؛ تابع نباید نوع دقیق گزارش‌گر را بررسی کند.',
      starterCode: `def create_report(reporter, data):
    # TODO: delegate to the reporter contract
    pass`,
      tests: `class JSONReporter:
    def render(self, data):
        return "json:" + str(data["id"])


class CSVReporter:
    def render(self, data):
        return "csv:" + str(data["id"])


class OtherReporter:
    def render(self, data):
        return "other:" + str(data)


assert create_report(JSONReporter(), {"id": 7}) == "json:7", "JSON reporter must use render"
assert create_report(CSVReporter(), {"id": 9}) == "csv:9", "CSV reporter must use render"
assert create_report(OtherReporter(), 3) == "other:3", "any compatible reporter must work"
assert create_report(JSONReporter(), {"id": 0}) == "json:0", "zero id must still delegate"`,
      hints: [
        'تابع فقط باید قرارداد render را صدا بزند.',
        'نام کلاس یا isinstance را بررسی نکن.',
      ],
      solution: `def create_report(reporter, data):
    return reporter.render(data)`,
      explanation:
        'تابع به قرارداد رفتاری render وابسته است، نه به نام کلاس. این همان برنامه‌نویسی بر اساس رابط/پروتکل است.',
      independent: true,
    },
  ],
  contentLocale: 'fa',
  analogy:
    'ترکیب مثل بازیکنی است که یک بلندگو دارد و درخواست پخش را به آن واگذار می‌کند؛ بازیکن نوعی بلندگو نیست. ارث‌بری مثل انواع اعلان‌هاست که قرارداد مشترک «ارسال» را تخصصی می‌کنند و در جایی که یک اعلان انتظار می‌رود قابل استفاده‌اند.',
  keyTerms: [
    { term: 'ترکیب', definition: 'نگه‌داشتن یک شیء همکار در وضعیت شیء دیگر و واگذاری بخشی از کار به آن.' },
    { term: 'ارث‌بری', definition: 'تخصصی‌کردن یک نوع با دریافت رابط و رفتار از کلاس پایه.' },
    { term: 'واگذاری', definition: 'سپردن انجام یک کار به همکار مناسب به جای پیاده‌سازی مستقیم آن.' },
    { term: 'تزریق وابستگی', definition: 'دریافت وابستگی از بیرون کلاس، معمولاً از طریق سازنده، به جای ساختن آن در داخل.' },
    { term: 'چندریختی', definition: 'کار کردن کد با یک قرارداد مشترک، بدون دانستن نوع دقیق شیء.' },
    { term: 'بازنویسی متد', definition: 'تعریف متدی با همان نام متد پایه در کلاس فرزند برای تغییر یا تخصصی‌کردن رفتار.' },
    { term: 'super()', definition: 'فراخوانی رفتار کلاس پایه بر اساس ترتیب حل متد (MRO) در پایتون.' },
    { term: 'اصل جایگزینی لیسکوف', definition: 'قاعده‌ای که می‌گوید فرزند باید بدون شکستن تضمین‌های پایه، در جای پایه قابل استفاده باشد.' },
  ],
  walkthrough: {
    description:
      'این برنامه یک باتری را به Phone تزریق می‌کند و شارژ را به آن واگذار می‌کند؛ هر دو نام به همان شیء باتری اشاره می‌کنند.',
    lines: [
      {
        code: 'class Battery:',
        explanation: 'کلاس Battery رفتار و وضعیت باتری را تعریف می‌کند.',
      },
      {
        code: '    def __init__(self, percent):',
        explanation: 'سازنده مقدار اولیهٔ درصد شارژ را می‌گیرد.',
      },
      {
        code: '        self.percent = percent',
        explanation: 'درصد شارژ روی همین نمونهٔ باتری ذخیره می‌شود.',
      },
      {
        code: '    def charge(self, amount):',
        explanation: 'متد charge مقدار شارژ را تغییر می‌دهد و مقدار جدید را برمی‌گرداند.',
      },
      {
        code: '        self.percent = min(100, self.percent + amount)',
        explanation: 'مقدار جدید با سقف ۱۰۰ محدود می‌شود تا از ظرفیت باتری عبور نکند.',
      },
      {
        code: '        return self.percent',
        explanation: 'نتیجهٔ شارژ به فراخوانی‌کننده برگردانده می‌شود.',
      },
      {
        code: 'class Phone:',
        explanation: 'کلاس Phone یک مصرف‌کننده است که باتری را به‌عنوان همکار نگه می‌دارد.',
      },
      {
        code: '    def __init__(self, battery):',
        explanation: 'باتری از بیرون به سازنده تزریق می‌شود.',
      },
      {
        code: '        self.battery = battery',
        explanation: 'Phone یک مرجع به همان باتری نگه می‌دارد؛ باتری جداگانه نمی‌سازد.',
      },
      {
        code: '    def charge(self):',
        explanation: 'متد charge گوشی، کار شارژ را به باتری واگذار می‌کند.',
      },
      {
        code: '        return self.battery.charge(10)',
        explanation: 'مقدار ۱۰ به باتری داده می‌شود و نتیجهٔ آن برگردانده می‌شود.',
      },
      {
        code: 'battery = Battery(85)',
        explanation: 'یک شیء باتری با شارژ اولیهٔ ۸۵ ساخته می‌شود.',
      },
      {
        code: 'phone = Phone(battery)',
        explanation: 'همان شیء باتری به Phone داده می‌شود.',
      },
      {
        code: 'print(phone.charge())',
        explanation: 'شارژ از ۸۵ به ۹۵ می‌رسد و ۹۵ چاپ می‌شود.',
      },
      {
        code: 'print(battery.percent)',
        explanation: 'چون هر دو نام به یک باتری اشاره می‌کنند، وضعیت مشترک ۹۵ دیده می‌شود.',
      },
    ],
  },
  commonMistakes: [
    {
      mistake: 'ارث‌بری برای حذف هر تکراری.',
      fix: 'اشتراک چند خط کد به‌تنهایی رابطهٔ زیرنوعی نمی‌سازد. ابتدا تابع مشترک یا ترکیب را بررسی کن.',
    },
    {
      mistake: 'ساخت وابستگی داخل کلاس مصرف‌کننده.',
      fix: 'این کار تست را به پیاده‌سازی واقعی وابسته می‌کند. وابستگی را از بیرون تزریق کن.',
    },
    {
      mistake: 'فراموش‌کردن super در سازندهٔ فرزند.',
      fix: 'اگر پایه وضعیت لازم را مقداردهی می‌کند، حذف فراخوانی آن ممکن است شیء ناقص بسازد.',
    },
    {
      mistake: 'فرض اینکه super یعنی والد مستقیم.',
      fix: 'در پایتون، super() از ترتیب حل متد (MRO) پیروی می‌کند؛ در وراثت چندگانه فقط «کلاس والد مستقیم» نیست.',
    },
    {
      mistake: 'بازنویسی بدون حفظ قرارداد.',
      fix: 'فرزند باید رفتار مورد انتظار از پایه را حفظ کند.',
    },
    {
      mistake: 'اشتباه گرفتن ترکیب با ساختن نمونه درون کلاس.',
      fix: 'تزریق وابستگی یعنی مصرف‌کننده شیء همکار را دریافت کند؛ نه اینکه الزاماً خودش آن را بسازد.',
    },
  ],
  recap: [
    'ترکیب: یک شیء با همکاری شیء دیگر رفتار می‌سازد.',
    'واگذاری: متد کار را به همکار مناسب می‌سپارد.',
    'تزریق وابستگی: همکار از بیرون وارد می‌شود و تست‌پذیری را افزایش می‌دهد.',
    'ارث‌بری: یک نوع خاص، قرارداد و رفتار نوع عمومی‌تر را تخصصی می‌کند.',
    'چندریختی: کد با قرارداد مشترک کار می‌کند، نه با جزئیات کلاس دقیق.',
    'اصل جایگزینی: فرزند باید در جایی که پایه انتظار می‌رود، بدون شکستن تضمین‌ها قابل استفاده باشد.',
    'در صورت تردید، ترکیب را به‌عنوان گزینهٔ ساده‌تر بررسی کن؛ اما تصمیم نهایی را رابطه و قرارداد مسئله تعیین می‌کند.',
  ],
  nextSteps: [
    'تمرین Inventory و Order را با موجودی صفر و درخواست نامعتبر دوباره آزمایش کن.',
    'یک طراحی مبتنی بر ارث‌بری را که قرارداد را می‌شکند پیدا کن و به ترکیب تبدیل کن.',
    'پیش از درس بعد، تفاوت ترکیب و ارث‌بری را با یک مثال از کد خودت توضیح بده.',
  ],
  references: [
    {
      title: 'Python Tutorial: Classes',
      url: 'https://docs.python.org/3/tutorial/classes.html',
      note: 'تعریف کلاس، نمونه، ویژگی، متد و ارث‌بری.',
    },
    {
      title: 'Python Data Model',
      url: 'https://docs.python.org/3/reference/datamodel.html',
      note: 'مدل داده و رفتار شیءهای پایتون.',
    },
    {
      title: 'Python built-in functions: super',
      url: 'https://docs.python.org/3/library/functions.html#super',
      note: 'فراخوانی رفتار پایه و ترتیب حل متد.',
    },
  ],
};
