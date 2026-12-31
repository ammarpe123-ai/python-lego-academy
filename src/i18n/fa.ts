const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'] as const;

/** ارقام لاتین را برای نمایش فارسی به ارقام فارسی تبدیل می‌کند. */
export function faNum(value: number | string): string {
  return String(value).replace(/[0-9]/g, (digit) => PERSIAN_DIGITS[Number(digit)] ?? digit);
}

export function faPercent(value: number): string {
  return `${faNum(Math.max(0, Math.min(100, Math.round(value))))}٪`;
}

/** جمع فارسی ساده: «۳ درس» و «۰ درس» بدون تغییر شکل واژه. */
export function faCount(count: number, noun: string): string {
  return `${faNum(count)} ${noun}`;
}

export function faMinutes(minutes: number): string {
  return `${faNum(minutes)} دقیقه`;
}

export function faJoin(items: readonly string[], separator = '، '): string {
  return items.join(separator);
}

/** برچسب‌های مشترک رابط کاربری. */
export const ui = {
  brandName: 'پایتون بریکس',
  brandTagline: 'ذهنت را بساز. آجر به آجر.',
  skipToMain: 'رفتن به محتوای اصلی',
  nav: {
    curriculum: 'برنامهٔ درسی',
    lab: 'آزمایشگاه پایتون',
    progress: 'پیشرفت',
    about: 'درباره',
  },
  actions: {
    run: 'اجرا',
    running: 'در حال اجرا…',
    reset: 'بازنشانی',
    retry: 'تلاش دوباره',
    cancelRun: 'توقف اجرا',
    copy: 'کپی کد',
    copied: 'کپی شد',
    clear: 'پاک کردن خروجی',
    restartRuntime: 'راه‌اندازی دوبارهٔ پایتون',
    showSolution: 'نمایش پاسخ',
    check: 'بررسی پاسخ',
    next: 'ادامه',
    close: 'بستن',
    dismiss: 'بستن پیام',
  },
  status: {
    notStarted: 'شروع‌نشده',
    reading: 'در حال خواندن',
    practiced: 'در حال تمرین',
    mastered: 'مسلط',
    attempted: 'تلاش‌شده',
    passed: 'پاس‌شده',
    notAttempted: 'بدون تلاش',
    earned: 'کسب‌شده',
    locked: 'قفل',
  },
  contentLocale: {
    fa: 'فارسی',
    en: 'انگلیسی',
    englishNoticeTitle: 'زبان محتوای این درس انگلیسی است',
    englishNoticeBody:
      'رابط کاربری و برنامهٔ درسی فارسی است، اما متن آموزشی این درس هنوز به فارسی ترجمه نشده است. برای خواندن راحت‌تر، متن انگلیسی با جهت چپ‌به‌راست و نشانه‌گذاری زبان انگلیسی نمایش داده می‌شود. کد و خروجی پایتون مستقل از زبان است.',
  },
  storage: {
    memoryBanner: 'پیشرفت فقط تا بسته شدن این زبانه نگه داشته می‌شود.',
    dismiss: 'بستن',
  },
  footer: {
    learn: 'یادگیری',
    project: 'پروژه',
    curriculum: 'برنامهٔ درسی ۱۲ کتابی',
    lab: 'آزمایشگاه پایتون',
    progress: 'پیشرفت و مهارت‌ها',
    about: 'درباره و محدودیت‌ها',
    source: 'منبع و مستندات',
    independence:
      'پایتون نشان تجاری بنیاد نرم‌افزار پایتون است. این پروژه وابسته به گروه LEGO نیست و از هیچ نشان، دارایی یا ظاهر تجاری LEGO استفاده نمی‌کند.',
    license: 'محتوای اصیل با پروانهٔ CC BY 4.0 و کد با پروانهٔ MIT منتشر شده است.',
  },
} as const;
