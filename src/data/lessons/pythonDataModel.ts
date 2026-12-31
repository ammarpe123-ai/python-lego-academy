import type { Lesson } from '../../types';

const HASH_ANSWER =
  'set محل ذخیره را با hash محاسبه می‌کند. اگر hash شیء بعداً عوض شود، شیء ممکن است در محل قبلی باقی بماند و جست‌وجو با hash جدید آن را پیدا نکند؛ بنابراین مقدارهای مؤثر بر برابری و هش باید در طول حضور در set ثابت بمانند.';

export const pythonDataModelLesson: Lesson = {
  id: 'python-data-model',
  bookId: 'object-oriented-python',
  chapterId: 'python-data-model',
  number: 3,
  title: 'مدل دادهٔ پایتون: کاری کن شیءها طبیعی رفتار کنند',
  summary:
    'متدهای ویژه را برای رفتار طبیعی زبان به کار ببر: نمایش متنی، طول، حقیقت‌مندی، تکرار، برابری و هش را با قراردادهای مدل دادهٔ پایتون طراحی کن.',
  level: 'intermediate',
  durationMinutes: 75,
  objectives: [
    'توضیح بده چرا len(x)، x + y و for item in x به پروتکل‌های شیء متکی‌اند، نه فقط میان‌بر نحوی.',
    'تفاوت __str__ و __repr__ را با هدف هرکدام بیان کن.',
    'با __len__ و __bool__ رفتار اندازه و حقیقت‌مندی یک شیء را تعریف کن.',
    'با __iter__ و __next__ یک شیء قابل پیمایش بساز و مفهوم پایان پیمایش را بفهم.',
    'با __eq__ و __hash__ رابطهٔ برابری و استفاده در set/dict را درست طراحی کن.',
    'تشخیص بده چه وقت تعریف متد ویژه مفید است و چه وقت فقط پیچیدگی اضافه می‌کند.',
  ],
  prerequisites: ['composition-vs-inheritance'],
  skills: ['مدل داده', 'متدهای ویژه', 'تکرار', 'برابری و هش', 'مدیریت زمینه'],
  stages: {
    understand: [
      {
        kind: 'p',
        text:
          'پایتون یک زبان شیءگراست، اما نکتهٔ مهم‌تر این است که بسیاری از قابلیت‌های زبان از طریق قراردادهای مشخصی با اشیا کار می‌کنند. وقتی می‌نویسی len(items)، پایتون صرفاً دنبال متدی به نام len روی شیء نمی‌گردد. برای شیءهای معمول، این عملیات از پروتکل طول استفاده می‌کند که با متد ویژهٔ __len__ پیاده‌سازی می‌شود.',
      },
      { kind: 'h', text: 'قراردادهای مدل داده' },
      {
        kind: 'list',
        items: [
          'str(value) از قرارداد تبدیل به نمایش متنی کاربرپسند استفاده می‌کند.',
          'repr(value) نمایش مناسب توسعه‌دهنده را می‌خواهد.',
          'a == b از قرارداد برابری استفاده می‌کند.',
          'for x in value از پروتکل تکرار استفاده می‌کند.',
          'with resource: از پروتکل مدیریت زمینه استفاده می‌کند.',
        ],
      },
      {
        kind: 'p',
        text:
          'این قراردادها بخشی از مدل دادهٔ پایتون هستند. متدهایی که معمولاً با دو زیرخط در ابتدا و انتها نوشته می‌شوند، متدهای ویژه یا dunder methods نام دارند. نام‌گذاری آن‌ها تصادفی نیست؛ پایتون در عملیات زبان به آن‌ها مراجعه می‌کند.',
      },
      {
        kind: 'callout',
        tone: 'warning',
        title: 'اصل مهم',
        text:
          'متد ویژه را برای تغییر رفتار یک عملیات طبیعی زبان تعریف می‌کنیم، نه برای اینکه نام عجیب و جذابی به یک تابع بدهیم.',
      },
      { kind: 'h', text: 'نمایش متنی: __str__ در برابر __repr__' },
      {
        kind: 'list',
        items: [
          'str(obj): نمایش خوانا برای کاربر.',
          'repr(obj): نمایش دقیق‌تر و مفید برای توسعه‌دهنده؛ ترجیحاً طوری که وضعیت شیء را بدون ابهام نشان دهد.',
        ],
      },
      {
        kind: 'code',
        code: `class Book:
    def __init__(self, title, pages):
        self.title = title
        self.pages = pages

    def __str__(self):
        return f"{self.title} ({self.pages} pages)"

    def __repr__(self):
        return f"Book(title={self.title!r}, pages={self.pages!r})"


book = Book("Python Basics", 240)
print(str(book))
print(repr(book))`,
      },
      {
        kind: 'output',
        text: "Python Basics (240 pages)\nBook(title='Python Basics', pages=240)",
      },
      {
        kind: 'p',
        text:
          'در !r از f-string، مقدار با نمایش repr درج می‌شود؛ به همین دلیل رشته با کوتیشن دیده می‌شود و فاصله‌ها یا کاراکترهای خاص واضح‌ترند.',
      },
      {
        kind: 'p',
        text:
          'اگر فقط __repr__ را تعریف کنی و __str__ را تعریف نکنی، پایتون می‌تواند برای str(obj) از __repr__ استفاده کند. اما برعکس، نبودن __repr__ با تعریف __str__ جبران نمی‌شود و نمایش پیش‌فرض معمولاً شامل نام کلاس و نشانی نمونه است.',
      },
      {
        kind: 'p',
        text:
          'قاعدهٔ طراحی: repr باید تا جای ممکن برای عیب‌یابی مفید و پایدار باشد؛ str می‌تواند برای انسان خوش‌خوان‌تر باشد.',
      },
      { kind: 'h', text: 'اندازه و حقیقت‌مندی: __len__ و __bool__' },
      {
        kind: 'p',
        text:
          'فرض کن یک سبد خرید داریم. طبیعی است که len(cart) تعداد اقلام را بدهد. همچنین ممکن است بخواهیم سبد خالی در شرط if cart نادرست و سبد دارای قلم درست باشد.',
      },
      {
        kind: 'code',
        code: `class Cart:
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
print(bool(cart))`,
      },
      { kind: 'output', text: '0\nCart is empty\n1\nTrue' },
      {
        kind: 'p',
        text:
          'اگر __bool__ تعریف نشده باشد، پایتون در بسیاری از موارد از __len__ برای حقیقت‌مندی استفاده می‌کند: طول صفر یعنی False و طول غیرصفر یعنی True. اگر هیچ‌کدام وجود نداشته باشند، نمونه به‌طور پیش‌فرض True است.',
      },
      { kind: 'code', code: `class AlwaysReady:\n    pass\n\nprint(bool(AlwaysReady()))` },
      {
        kind: 'p',
        text:
          'خروجی True است. این موضوع ممکن است برای شیئی که مفهوم «خالی/پر» دارد، رفتاری نامنتظر باشد؛ در چنین حالتی قرارداد مناسب را تعریف کن. نکتهٔ فنی: __len__ باید عدد صحیح نامنفی برگرداند. مقدار نامعتبر می‌تواند هنگام فراخوانی len خطا ایجاد کند.',
      },
      { kind: 'h', text: 'پروتکل تکرار: for چگونه کار می‌کند؟' },
      {
        kind: 'p',
        text:
          'حلقهٔ for با هر شیء دلخواهی کار نمی‌کند؛ شیء باید قابل پیمایش باشد. ساده‌ترین راه، پیاده‌سازی __iter__ است که یک iterator برمی‌گرداند.',
      },
      {
        kind: 'p',
        text:
          'یک iterator باید __next__ داشته باشد. هر بار که پایتون مقدار بعدی را می‌خواهد، آن را صدا می‌زند. وقتی چیزی باقی نمانده، iterator باید StopIteration ایجاد کند.',
      },
      {
        kind: 'code',
        code: `class Countdown:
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
    print(number)`,
      },
      { kind: 'output', text: '3\n2\n1' },
      {
        kind: 'p',
        text:
          'اینجا خود شیء هم iterable است و هم iterator. این طراحی برای شمارش‌گر یک‌بارمصرف قابل قبول است، اما برای مجموعه‌ای که باید چند بار از ابتدا پیمایش شود، معمولاً بهتر است __iter__ هر بار یک iterator تازه برگرداند.',
      },
      {
        kind: 'code',
        code: `class Playlist:
    def __init__(self, songs):
        self.songs = list(songs)

    def __iter__(self):
        return iter(self.songs)


playlist = Playlist(["Intro", "Build", "Finish"])
print(list(playlist))
print(list(playlist))`,
      },
      {
        kind: 'output',
        text: "['Intro', 'Build', 'Finish']\n['Intro', 'Build', 'Finish']",
      },
      {
        kind: 'p',
        text:
          'هر دو بار همان فهرست دیده می‌شود، چون iter(self.songs) در هر بار فراخوانی یک iterator جدید می‌سازد.',
      },
      {
        kind: 'list',
        items: [
          'Iterable: شیئی که می‌توان از آن iterator گرفت.',
          'Iterator: شیئی که مقدار بعدی را با next() می‌دهد و وضعیت پیمایش را نگه می‌دارد.',
        ],
      },
      {
        kind: 'p',
        text:
          'یک فهرست iterable است، اما خود iterator آن نیست. تابع iter(a_list) iterator می‌سازد.',
      },
      { kind: 'h', text: 'برابری و هش: __eq__ و __hash__' },
      {
        kind: 'p',
        text:
          'به‌صورت پیش‌فرض، دو نمونهٔ معمول از یک کلاس فقط به این دلیل برابر نیستند که ویژگی‌های یکسان دارند. ممکن است بخواهیم دو شیء UserId(7) از نظر مقدار برابر باشند.',
      },
      {
        kind: 'code',
        code: `class UserId:
    def __init__(self, value):
        self.value = value

    def __eq__(self, other):
        if not isinstance(other, UserId):
            return NotImplemented
        return self.value == other.value


first = UserId(7)
second = UserId(7)
print(first == second)
print(first is second)`,
      },
      { kind: 'output', text: 'True\nFalse' },
      {
        kind: 'p',
        text:
          '== برابری ارزشی را بررسی می‌کند؛ is بررسی می‌کند آیا دو نام دقیقاً به یک شیء اشاره می‌کنند. این دو را اشتباه نگیر.',
      },
      {
        kind: 'p',
        text:
          'چرا در __eq__ برای نوع ناسازگار NotImplemented برمی‌گردانیم؟ چون به پایتون فرصت می‌دهیم مقایسه را با عملوند دیگر یا قواعد پیش‌فرض ادامه دهد. برگرداندن False همیشه همان معنا را ندارد.',
      },
      {
        kind: 'p',
        text:
          'ساختارهایی مثل set و کلیدهای dict برای یافتن سریع مقدار از hash استفاده می‌کنند. اگر دو شیء برابر باشند، باید hash برابر داشته باشند: a == b ⇒ hash(a) == hash(b). اما برعکس آن تضمین نیست؛ دو شیء نابرابر می‌توانند hash یکسان داشته باشند (collision).',
      },
      {
        kind: 'p',
        text:
          'اگر __eq__ را بازنویسی کنی ولی __hash__ را تعریف نکنی، پایتون معمولاً شیء را unhashable می‌کند؛ چون نمی‌تواند ایمنی قرارداد را حدس بزند.',
      },
      {
        kind: 'code',
        code: `class UserId:
    def __init__(self, value):
        self.value = value

    def __eq__(self, other):
        if not isinstance(other, UserId):
            return NotImplemented
        return self.value == other.value

    def __hash__(self):
        return hash(self.value)


ids = {UserId(7), UserId(7), UserId(9)}
print(len(ids))`,
      },
      { kind: 'output', text: '2' },
      {
        kind: 'callout',
        tone: 'danger',
        title: 'هشدار بسیار مهم',
        text:
          'اگر شیئی پس از قرار گرفتن در set یا استفاده به‌عنوان کلید dict، در مقداری که hash آن را تعیین می‌کند تغییر کند، ساختار ممکن است دیگر نتواند آن را درست پیدا کند. به همین دلیل اشیای hashable باید از نظر مقدارهای مؤثر بر برابری/هش عملاً تغییرناپذیر باشند.',
      },
      { kind: 'h', text: 'عملگرها و متدهای ویژه' },
      {
        kind: 'p',
        text:
          'پایتون می‌تواند عملگرها را برای انواع سفارشی معنا کند. مثلاً __add__ رفتار + را تعریف می‌کند.',
      },
      {
        kind: 'code',
        code: `class Money:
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
print(total)`,
      },
      { kind: 'output', text: 'Money(cents=425)' },
      {
        kind: 'p',
        text:
          'چرا مقدار پول را به سنت صحیح ذخیره کردیم؟ چون float نمایش دودویی دارد و بعضی اعشار را دقیق نشان نمی‌دهد. برای پول واقعی، معمولاً از عدد صحیح در کوچک‌ترین واحد یا decimal.Decimal استفاده می‌کنیم.',
      },
      {
        kind: 'p',
        text:
          'همهٔ عملگرها را پیاده نکن. فقط آن‌هایی را اضافه کن که معنای طبیعی و قابل انتظار دارند. اگر a + b برای دامنهٔ تو معنای روشن ندارد، متد __add__ نساز.',
      },
      { kind: 'h', text: 'پروتکل مدیریت زمینه: with' },
      {
        kind: 'p',
        text:
          'with برای منابعی مناسب است که باید بعد از استفاده آزاد یا بسته شوند؛ مثل فایل. شیء context manager معمولاً __enter__ و __exit__ را پیاده می‌کند.',
      },
      {
        kind: 'code',
        code: `class ManagedMessage:
    def __enter__(self):
        print("enter")
        return "ready"

    def __exit__(self, exc_type, exc_value, traceback):
        print("exit")
        return False


with ManagedMessage() as message:
    print(message)`,
      },
      { kind: 'output', text: 'enter\nready\nexit' },
      {
        kind: 'p',
        text:
          '__enter__ مقداری را برمی‌گرداند که بعد از as قرار می‌گیرد. __exit__ هنگام خروج اجرا می‌شود، حتی اگر در بلوک خطا رخ دهد. اگر __exit__ مقدار True برگرداند، می‌تواند استثنا را سرکوب کند؛ این کار باید آگاهانه باشد. در مثال ما False برمی‌گردد تا خطا (اگر وجود داشته باشد) ادامه پیدا کند. برای فایل‌ها معمولاً از with open(...) استفاده کن؛ لازم نیست مدیریت فایل را خودت از صفر بسازی.',
      },
    ],
    analyze: [
      { kind: 'h', text: 'آزمایشگاه تحلیلی: رفتار پنهان در یک حلقه' },
      { kind: 'p', text: 'کد زیر را تحلیل کن:' },
      {
        kind: 'code',
        code: `class Shelf:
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
print(bool(shelf))`,
      },
      { kind: 'output', text: "2\n['A', 'B']\nTrue" },
      { kind: 'h', text: 'ردیابی' },
      {
        kind: 'list',
        ordered: true,
        items: [
          'سازنده ورودی را با list(books) به فهرست تازه‌ای تبدیل می‌کند؛ پس تغییر فهرست بیرونی لزوماً وضعیت داخلی را عوض نمی‌کند.',
          'len(shelf) باعث فراخوانی shelf.__len__() می‌شود.',
          'list(shelf) از __iter__ iterator می‌گیرد و همهٔ مقادیر را مصرف می‌کند.',
          'bool(shelf) چون __bool__ نداریم، از __len__ کمک می‌گیرد؛ طول ۲ یعنی True.',
        ],
      },
    ],
    build: [
      {
        kind: 'p',
        text:
          'یک کلاس ReadingList بساز که فهرستی از عنوان کتاب‌ها را نگه دارد.',
      },
      {
        kind: 'list',
        items: [
          'سازنده هر iterable از عنوان‌ها را بپذیرد و یک کپی مستقل از آن بسازد.',
          'len(reading_list) تعداد عنوان‌ها را بدهد.',
          'حلقهٔ for بتواند عنوان‌ها را به ترتیب اولیه پیمایش کند.',
          'bool(reading_list) برای فهرست خالی False باشد.',
          'repr(reading_list) نمایش واضحی مانند ReadingList([\'A\', \'B\']) داشته باشد.',
          'متد add(title) عنوان غیررشته‌ای یا رشتهٔ خالی/فقط فاصله را رد کند.',
          'عنوان معتبر پس از حذف فاصله‌های ابتدا و انتها اضافه شود.',
          'پیمایش دوباره از ابتدا شروع شود.',
        ],
      },
      {
        kind: 'code',
        caption: 'کد اولیه',
        code: `class ReadingList:
    def __init__(self, titles=()):
        pass

    def add(self, title):
        pass

    def __len__(self):
        pass

    def __iter__(self):
        pass

    def __repr__(self):
        pass`,
      },
      { kind: 'h', text: 'تست‌های پذیرش آشکار' },
      {
        kind: 'code',
        code: `source = ["Python", "Algorithms"]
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
assert bool(empty) is False`,
      },
      {
        kind: 'callout',
        tone: 'tip',
        title: 'قرارداد را در مرز نگه دار',
        text:
          'کپی مستقل ورودی، اعتبارسنجی عنوان، و iterator تازه برای هر پیمایش سه ناوردای اصلی این تمرین هستند. بررسی‌های نهایی شامل حالت‌های بیشتری از ورودی و شکست add است.',
      },
    ],
    verify: [
      {
        kind: 'p',
        text:
          'بانک آزمون این درس هشت پرسش دارد. تمرین‌های کدنویسی با assertionهای واقعی پایتون بررسی می‌شوند و پاسخ تشریحی تا درخواست تو پنهان می‌ماند.',
      },
      { kind: 'h', text: 'نمره‌دهی و تسلط' },
      {
        kind: 'table',
        headers: ['بخش', 'امتیاز'],
        rows: [
          ['سؤالات ۱ تا ۵', '25'],
          ['پیاده‌سازی ReadingList و تست‌های آشکار', '35'],
          ['تحلیل هش و تغییرپذیری (سؤال ۷)', '15'],
          ['چالش انتقالی (سؤال ۸)', '15'],
          ['توضیح تفاوت iterable و iterator با مثال خود دانش‌آموز', '10'],
          ['مجموع', '100'],
        ],
      },
      {
        kind: 'callout',
        tone: 'info',
        title: 'شرط تسلط',
        text:
          'حداقل ۸۰ از ۱۰۰ و عبور از تمام تست‌های کدنویسی. نمرهٔ نظری بالا جایگزین مهارت پیاده‌سازی نیست. در این پلتفرم، تسلط درس فقط با پاس شدن همهٔ تمرین‌ها ثبت می‌شود؛ جدول برای ارزیابی کلاسی یا انسانی است.',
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
      'وقتی len(cart) کار می‌کند، پایتون از قرارداد __len__ استفاده می‌کند. اگر طول صفر باشد، cart در شرط معمولاً False است. متدهای ویژه فقط نام‌های عجیب نیستند؛ زبان با آن‌ها حرف می‌زند.',
    intermediate:
      'برای نمایش، __str__ و __repr__ را جدا طراحی کن. برای تکرار، iterable را از iterator جدا نگه دار تا پیمایش دوم از ابتدا شروع شود. __eq__ و __hash__ را با هم طراحی کن؛ ساختارهای مجموعه به سازگاری آن‌ها تکیه می‌کنند.',
    advanced:
      'مدل داده یک قرارداد است، نه فهرستی از ترفندها. __len__ باید عدد صحیح نامنفی بدهد، __next__ باید StopIteration بدهد، و __exit__ فقط با تصمیم آگاهانه استثنا را سرکوب کند. متد ویژه‌ای تعریف کن که رفتارش برای کاربر پایتون طبیعی و قابل پیش‌بینی باشد.',
  },
  examples: [
    {
      id: 'data-model-str-repr',
      title: 'نمایش کاربرپسند و نمایش عیب‌یابی',
      code: `class Book:
    def __init__(self, title, pages):
        self.title = title
        self.pages = pages

    def __str__(self):
        return f"{self.title} ({self.pages} pages)"

    def __repr__(self):
        return f"Book(title={self.title!r}, pages={self.pages!r})"


book = Book("Python Basics", 240)
print(str(book))
print(repr(book))`,
      expectedOutput: "Python Basics (240 pages)\nBook(title='Python Basics', pages=240)",
      editable: true,
    },
    {
      id: 'data-model-cart-len',
      title: 'طول و حقیقت‌مندی سبد',
      code: `class Cart:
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
print(bool(cart))`,
      expectedOutput: '0\nCart is empty\n1\nTrue',
      editable: true,
    },
    {
      id: 'data-model-countdown',
      title: 'iterator و StopIteration',
      code: `class Countdown:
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
    print(number)`,
      expectedOutput: '3\n2\n1',
      editable: true,
    },
    {
      id: 'data-model-playlist',
      title: 'iterable با iterator تازه',
      code: `class Playlist:
    def __init__(self, songs):
        self.songs = list(songs)

    def __iter__(self):
        return iter(self.songs)


playlist = Playlist(["Intro", "Build", "Finish"])
print(list(playlist))
print(list(playlist))`,
      expectedOutput: "['Intro', 'Build', 'Finish']\n['Intro', 'Build', 'Finish']",
      editable: true,
    },
    {
      id: 'data-model-userid',
      title: 'برابری ارزشی و هش',
      code: `class UserId:
    def __init__(self, value):
        self.value = value

    def __eq__(self, other):
        if not isinstance(other, UserId):
            return NotImplemented
        return self.value == other.value

    def __hash__(self):
        return hash(self.value)


ids = {UserId(7), UserId(7), UserId(9)}
print(len(ids))`,
      expectedOutput: '2',
      editable: true,
    },
    {
      id: 'data-model-money',
      title: 'بارگذاری عملگر جمع',
      code: `class Money:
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
print(total)`,
      expectedOutput: 'Money(cents=425)',
      editable: true,
    },
    {
      id: 'data-model-context-manager',
      title: 'مدیر زمینه با with',
      code: `class ManagedMessage:
    def __enter__(self):
        print("enter")
        return "ready"

    def __exit__(self, exc_type, exc_value, traceback):
        print("exit")
        return False


with ManagedMessage() as message:
    print(message)`,
      expectedOutput: 'enter\nready\nexit',
      editable: true,
    },
    {
      id: 'data-model-shelf',
      title: 'ترکیب طول و تکرار در Shelf',
      code: `class Shelf:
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
print(bool(shelf))`,
      expectedOutput: "2\n['A', 'B']\nTrue",
      editable: true,
    },
  ],
  exercises: [
    {
      id: 'dm-mc-str',
      type: 'multiple-choice',
      title: 'نمایش کاربرپسند را انتخاب کن',
      prompt: 'برای نمایش قابل‌خواندن یک شیء به کاربر، کدام متد مناسب‌تر است؟',
      options: ['__repr__', '__str__', '__next__', '__hash__'],
      correctIndex: 1,
      optionExplanations: [
        'نادرست: repr برای نمایش دقیق و عیب‌یابی است.',
        'درست: str(obj) و print(obj) از نمایش متنی کاربرپسند استفاده می‌کنند.',
        'نادرست: __next__ مقدار بعدی iterator را می‌دهد.',
        'نادرست: __hash__ مقدار هش برای set و dict می‌سازد.',
      ],
      hints: ['به تفاوت نمایش انسان و نمایش عیب‌یابی فکر کن.', 'print از این متد استفاده می‌کند.'],
      solution: '__str__',
      explanation: 'str(obj) و print(obj) از نمایش متنی کاربرپسند استفاده می‌کنند. repr بیشتر برای نمایش دقیق و عیب‌یابی است.',
    },
    {
      id: 'dm-predict-box',
      type: 'predict-output',
      title: 'خروجی Box خالی را پیش‌بینی کن',
      prompt: 'خروجی را دقیق بنویس:',
      code: `class Box:
    def __init__(self, items):
        self.items = items

    def __len__(self):
        return len(self.items)

box = Box([])
print(len(box))
print(bool(box))`,
      expectedOutput: '0\nFalse',
      hints: ['__bool__ تعریف نشده است.', 'پایتون برای حقیقت‌مندی از طول استفاده می‌کند.'],
      solution: '0\nFalse',
      explanation: 'وقتی __bool__ تعریف نشده، طول صفر باعث False شدن شیء می‌شود.',
    },
    {
      id: 'dm-short-stop',
      type: 'short-answer',
      title: 'پایان iterator',
      prompt: 'iterator پس از تمام‌شدن عناصر چه استثنایی باید ایجاد کند؟',
      acceptedAnswers: ['StopIteration', 'stopiteration'],
      hints: ['نام استثنا با Stop شروع می‌شود.', 'return None پایان پیمایش نیست.'],
      solution: 'StopIteration',
      explanation: 'iterator با raise StopIteration پایان پیمایش را اعلام می‌کند؛ برگرداندن None حلقه را متوقف نمی‌کند.',
    },
    {
      id: 'dm-mc-hash',
      type: 'multiple-choice',
      title: 'شرط سازگاری برابری و هش',
      prompt: 'اگر دو شیء a و b برابر باشند و قرار باشد در set استفاده شوند، کدام شرط باید برقرار باشد؟',
      options: [
        'a is b',
        'hash(a) != hash(b)',
        'hash(a) == hash(b)',
        'هر دو باید از یک متغیر ساخته شده باشند.',
      ],
      correctIndex: 2,
      optionExplanations: [
        'نادرست: is یکسانی شیء را بررسی می‌کند، نه برابری ارزشی.',
        'نادرست: برابری باید هش برابر بدهد، نه هش نابرابر.',
        'درست: برابری باید هش برابر را نتیجه دهد؛ هش برابر الزاماً به معنی برابری نیست.',
        'نادرست: منشأ متغیر معیار قرارداد برابری/هش نیست.',
      ],
      hints: ['set با hash محل ذخیره را پیدا می‌کند.', 'برابری و هش باید سازگار باشند.'],
      solution: 'hash(a) == hash(b)',
      explanation: 'برابری باید هش برابر را نتیجه دهد؛ هش برابر الزاماً به معنی برابری نیست.',
    },
    {
      id: 'dm-debug-counter',
      type: 'debug',
      title: 'حلقهٔ شمارش‌گر را متوقف کن',
      prompt: 'چرا حلقهٔ زیر متوقف نمی‌شود و آن را اصلاح کن؟',
      starterCode: `class BrokenCounter:
    def __init__(self, start):
        self.current = start

    def __iter__(self):
        return self

    def __next__(self):
        if self.current == 0:
            return None
        value = self.current
        self.current -= 1
        return value`,
      tests: `counter = BrokenCounter(2)
assert next(counter) == 2, "first value must be 2"
assert next(counter) == 1, "second value must be 1"
try:
    next(counter)
except StopIteration:
    pass
else:
    raise AssertionError("exhausted iterator must raise StopIteration, not return None")`,
      hints: ['حلقه None را یک عنصر دیگر می‌داند.', 'به‌جای return None از raise StopIteration استفاده کن.'],
      solution: `class BrokenCounter:
    def __init__(self, start):
        self.current = start

    def __iter__(self):
        return self

    def __next__(self):
        if self.current == 0:
            raise StopIteration
        value = self.current
        self.current -= 1
        return value`,
      explanation:
        'به‌جای return None باید raise StopIteration نوشته شود. حلقهٔ for مقدار None را یک عنصر دیگر می‌داند و پایان پیمایش را از آن تشخیص نمی‌دهد.',
    },
    {
      id: 'dm-code-reading-list',
      type: 'code',
      title: 'ReadingList را با مدل داده بساز',
      prompt:
        'کلاس ReadingList را طبق تمرین ساختنی پیاده‌سازی کن و تست‌های آشکار را پاس کن. بررسی‌های نهایی شامل tuple، generator و حالت‌های مرزی add هستند.',
      starterCode: `class ReadingList:
    def __init__(self, titles=()):
        pass

    def add(self, title):
        pass

    def __len__(self):
        pass

    def __iter__(self):
        pass

    def __repr__(self):
        pass`,
      tests: `source = ["Python", "Algorithms"]
reading = ReadingList(source)
source.append("External change")
assert len(reading) == 2, "constructor must copy the input"
assert list(reading) == ["Python", "Algorithms"], "initial iteration must preserve order"
assert list(reading) == ["Python", "Algorithms"], "second iteration must restart"
assert bool(reading) is True, "non-empty list must be truthy"
assert repr(reading) == "ReadingList(['Python', 'Algorithms'])", "repr must be unambiguous"
reading.add("  Design Patterns  ")
assert list(reading) == ["Python", "Algorithms", "Design Patterns"], "add must trim valid titles"
empty = ReadingList()
assert len(empty) == 0, "empty list length must be zero"
assert bool(empty) is False, "empty list must be falsey"

before = list(reading)
try:
    reading.add("   ")
except ValueError:
    pass
else:
    raise AssertionError("whitespace-only title must raise ValueError")
assert list(reading) == before, "failed add must not change the list"
try:
    reading.add(42)
except TypeError:
    pass
else:
    raise AssertionError("non-string title must raise TypeError")
assert list(reading) == before, "failed add must not change the list"

tuple_reading = ReadingList(("A", "B"))
assert list(tuple_reading) == ["A", "B"], "tuple input must be accepted"
generator_reading = ReadingList(title for title in ["X", "Y"])
assert list(generator_reading) == ["X", "Y"], "generator input must be accepted"

first_iterator = iter(tuple_reading)
second_iterator = iter(tuple_reading)
assert list(first_iterator) == ["A", "B"]
assert list(second_iterator) == ["A", "B"], "iterators must be independent"
assert list(tuple_reading) == ["A", "B"], "list must restart after independent iterators"`,
      hints: [
        'در سازنده از list(titles) برای کپی مستقل استفاده کن.',
        'در add ابتدا نوع رشته را بررسی کن، سپس strip و بررسی خالی بودن.',
        '__iter__ باید هر بار iter(self._titles) برگرداند.',
      ],
      solution: `class ReadingList:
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
        return f"ReadingList({self._titles!r})"`,
      explanation:
        'کپی مستقل ورودی، iterator تازه در هر پیمایش، و اعتبارسنجی پیش از افزودن، سه ناوردای ReadingList هستند. __len__ و __repr__ نمایش و اندازه را از منبع اصلی داده می‌سازند.',
      independent: true,
    },
    {
      id: 'dm-short-hash-mutation',
      type: 'short-answer',
      title: 'خطر تغییر hashable',
      prompt: 'چرا تغییر دادن ویژگی مؤثر بر __hash__ پس از قرار گرفتن شیء در set خطرناک است؟',
      acceptedAnswers: [HASH_ANSWER, 'هش', 'hash'],
      hints: ['set محل ذخیره را با hash پیدا می‌کند.', 'اگر hash عوض شود، جست‌وجو با مقدار جدید انجام می‌شود.'],
      solution: HASH_ANSWER,
      explanation:
        'set محل ذخیره را با hash محاسبه می‌کند. اگر hash شیء بعداً عوض شود، شیء ممکن است در محل قبلی باقی بماند و جست‌وجو با hash جدید آن را پیدا نکند؛ بنابراین مقدارهای مؤثر بر برابری و هش باید در طول حضور در set ثابت بمانند.',
    },
    {
      id: 'dm-code-playlist',
      type: 'code',
      title: 'Playlist را به دامنهٔ تازه منتقل کن',
      prompt:
        'کلاس Playlist را طوری طراحی کن که از iterable عنوان‌ها کپی بگیرد؛ len تعداد آهنگ‌ها را بدهد؛ پیمایش چندباره مستقل باشد؛ repr عنوان‌ها را واضح نشان دهد؛ و add برای عنوان فقط-فاصله خطای مناسب بدهد.',
      starterCode: `class Playlist:
    def __init__(self, songs=()):
        pass

    def add(self, title):
        pass

    def __len__(self):
        pass

    def __iter__(self):
        pass

    def __repr__(self):
        pass`,
      tests: `songs = ["Intro", "Build"]
playlist = Playlist(songs)
songs.append("External")
assert len(playlist) == 2, "constructor must copy the iterable"
assert list(playlist) == ["Intro", "Build"], "iteration must preserve order"
assert list(playlist) == ["Intro", "Build"], "iteration must restart"
playlist.add("  Finish  ")
assert list(playlist) == ["Intro", "Build", "Finish"], "valid title must be trimmed and appended"
assert repr(playlist) == "Playlist(['Intro', 'Build', 'Finish'])", "repr must be explicit"
before = list(playlist)
try:
    playlist.add("   ")
except ValueError:
    pass
else:
    raise AssertionError("whitespace-only title must raise ValueError")
try:
    playlist.add(None)
except TypeError:
    pass
else:
    raise AssertionError("non-string title must raise TypeError")
assert list(playlist) == before, "failed add must not change the playlist"
first = iter(playlist)
second = iter(playlist)
assert list(first) == ["Intro", "Build", "Finish"]
assert list(second) == ["Intro", "Build", "Finish"], "iterators must be independent"`,
      hints: ['همان الگوی ReadingList را با نام Playlist و ویژگی _songs به کار ببر.', 'در add نوع را بررسی کن و عنوان را trim کن.', 'هر بار iterator تازه برگردان.'],
      solution: `class Playlist:
    def __init__(self, songs=()):
        self._songs = list(songs)

    def add(self, title):
        if not isinstance(title, str):
            raise TypeError("title must be a string")
        cleaned = title.strip()
        if not cleaned:
            raise ValueError("title cannot be empty")
        self._songs.append(cleaned)

    def __len__(self):
        return len(self._songs)

    def __iter__(self):
        return iter(self._songs)

    def __repr__(self):
        return f"Playlist({self._songs!r})"`,
      explanation:
        'این همان الگوی ReadingList در دامنه‌ای تازه است: کپی ورودی، iterator مستقل، اعتبارسنجی عنوان و repr صریح. هدف انتقال الگو است، نه حفظ کردن نام کلاس.',
      independent: true,
    },
  ],
  contentLocale: 'fa',
  analogy:
    'مدل دادهٔ پایتون مثل قرارداد یک پریز است: وقتی دوشاخهٔ درست را وصل کنی، زبان می‌داند چگونه len، +، for و with را اجرا کند. متدهای ویژه همان اتصال‌های استانداردند، نه تزئین نام‌ها.',
  keyTerms: [
    { term: 'مدل داده', definition: 'مجموعهٔ قراردادهایی که رفتار اشیا را در عملیات زبان پایتون تعریف می‌کند.' },
    { term: 'متد ویژه', definition: 'متدی با نام دوزیرخطی مانند __len__ که پایتون در عملیات زبان به آن مراجعه می‌کند.' },
    { term: 'iterable', definition: 'شیئی که می‌توان از آن iterator گرفت، معمولاً با __iter__.' },
    { term: 'iterator', definition: 'شیئی که مقدار بعدی را با __next__ می‌دهد و در پایان StopIteration ایجاد می‌کند.' },
    { term: 'برابری ارزشی', definition: 'برابری بر اساس مقدار یا وضعیت شیء، نه یکسانی شیء.' },
    { term: 'هش', definition: 'مقدار عددی پایدار که set و dict برای یافتن سریع شیء استفاده می‌کنند.' },
    { term: 'مدیر زمینه', definition: 'شیئی با __enter__ و __exit__ که منابع را در بلوک with مدیریت می‌کند.' },
    { term: 'StopIteration', definition: 'استثنایی که پایان پیمایش iterator را اعلام می‌کند.' },
  ],
  walkthrough: {
    description:
      'این برنامه نشان می‌دهد __len__ و __iter__ چگونه len، list و bool را روی Shelf فعال می‌کنند.',
    lines: [
      { code: 'class Shelf:', explanation: 'کلاس Shelf یک مجموعهٔ کتاب را مدل می‌کند.' },
      { code: '    def __init__(self, books):', explanation: 'سازنده ورودی را می‌گیرد.' },
      { code: '        self.books = list(books)', explanation: 'ورودی به فهرست تازه‌ای کپی می‌شود تا تغییر بیرونی روی شیء اثر نگذارد.' },
      { code: '    def __len__(self):', explanation: 'قرارداد طول را برای len و حقیقت‌مندی تعریف می‌کند.' },
      { code: '        return len(self.books)', explanation: 'طول فهرست داخلی برگردانده می‌شود.' },
      { code: '    def __iter__(self):', explanation: 'قرارداد تکرار را تعریف می‌کند.' },
      { code: '        return iter(self.books)', explanation: 'هر فراخوانی یک iterator تازه می‌سازد.' },
      { code: '    def __repr__(self):', explanation: 'نمایش دقیق برای عیب‌یابی تعریف می‌شود.' },
      { code: '        return f"Shelf({self.books!r})"', explanation: 'از repr فهرست برای نمایش بدون ابهام استفاده می‌شود.' },
      { code: 'shelf = Shelf(["A", "B"])', explanation: 'یک Shelf با دو کتاب ساخته می‌شود.' },
      { code: 'print(len(shelf))', explanation: 'len از __len__ استفاده می‌کند و ۲ چاپ می‌شود.' },
      { code: 'print(list(shelf))', explanation: 'list از __iter__ iterator می‌گیرد و مقادیر را چاپ می‌کند.' },
      { code: 'print(bool(shelf))', explanation: 'چون __bool__ نیست، طول ۲ باعث True شدن می‌شود.' },
    ],
  },
  commonMistakes: [
    { mistake: 'استفاده از __str__ به‌جای __repr__ برای عیب‌یابی.', fix: 'خروجی کاربرپسند ممکن است جزئیات لازم را پنهان کند. هر دو هدف را جدا تعریف کن.' },
    { mistake: 'برگرداندن مقدار از __next__ پس از پایان.', fix: 'iterator باید StopIteration بدهد؛ برگرداندن None حلقه را تمام نمی‌کند.' },
    { mistake: 'بازگرداندن self از __iter__ برای یک مجموعهٔ تکرارپذیر.', fix: 'اگر وضعیت پیمایش داخل خود مجموعه باشد، پیمایش دوم از جای قبلی ادامه می‌یابد. برای مجموعه، iterator تازه بساز.' },
    { mistake: 'تعریف __eq__ بدون فکر به __hash__.', fix: 'شیء ممکن است دیگر در set یا به‌عنوان کلید dict قابل استفاده نباشد. قرارداد برابری/هش را با هم طراحی کن.' },
    { mistake: 'تغییر مقدار hashable پس از ورود به set.', fix: 'این کار می‌تواند جست‌وجو را خراب کند. کلید را تغییرناپذیر نگه دار.' },
    { mistake: 'تعریف __bool__ برای چیزی که مفهوم منطقی روشنی ندارد.', fix: 'رفتار شرطی را قابل پیش‌بینی نگه دار؛ گاهی بهتر است اصلاً __bool__ تعریف نکنی.' },
    { mistake: 'پیاده‌سازی بیش از حد متدهای ویژه.', fix: 'هر متد باید معنای مورد انتظار پایتون را حفظ کند. رفتار غافلگیرکننده از نبودن رفتار بدتر است.' },
  ],
  recap: [
    'مدل دادهٔ پایتون قرارداد ارتباطی بین زبان و اشیاست.',
    'dunder methodها رفتار عملیات طبیعی زبان را تعریف می‌کنند.',
    '__str__ برای انسان و __repr__ برای نمایش دقیق‌تر است.',
    '__len__ می‌تواند در len و حقیقت‌مندی شیء نقش داشته باشد.',
    'iterable امکان ساخت iterator را فراهم می‌کند؛ iterator مقدار بعدی را می‌دهد و با StopIteration تمام می‌شود.',
    'برابری و هش باید سازگار باشند؛ شیء hashable باید در مقدارهای مؤثر بر هش پایدار بماند.',
    'متد ویژه را فقط وقتی تعریف کن که رفتار آن برای کاربر پایتون طبیعی، قابل پیش‌بینی و مستند باشد.',
  ],
  nextSteps: [
    'ReadingList را با tuple و generator دوباره بساز و پیمایش‌های مستقل را آزمایش کن.',
    'برای یک شیء دامنه، __eq__ و __hash__ را با هم طراحی کن و در set امتحان کن.',
    'یک context manager کوچک بنویس و رفتار __exit__ را با و بدون خطا بررسی کن.',
  ],
  references: [
    { title: 'Python Data Model', url: 'https://docs.python.org/3/reference/datamodel.html', note: 'متدهای ویژه و قراردادهای شیء.' },
    { title: 'Iterator Types', url: 'https://docs.python.org/3/library/stdtypes.html#iterator-types', note: 'iterable، iterator و StopIteration.' },
    { title: 'Built-in Functions', url: 'https://docs.python.org/3/library/functions.html', note: 'len، iter، next، repr و str.' },
    { title: 'Truth Value Testing', url: 'https://docs.python.org/3/library/stdtypes.html#truth-value-testing', note: 'نقش __len__ و __bool__ در شرط‌ها.' },
  ],
};
