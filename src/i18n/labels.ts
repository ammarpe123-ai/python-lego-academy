import type { BookStatus, ExerciseType } from '../types';
import type { LessonStatus } from '../lib/progress';
import type { LevelStatus } from '../lib/levels';

export const EXERCISE_TYPE_LABELS: Record<ExerciseType, string> = {
  'multiple-choice': 'بررسی مفهوم',
  'predict-output': 'پیش‌بینی خروجی',
  'short-answer': 'پاسخ کوتاه',
  code: 'کدنویسی',
  debug: 'اشکال‌زدایی',
};

export const LESSON_STATUS_LABELS: Record<LessonStatus, string> = {
  'not-started': 'شروع‌نشده',
  reading: 'در حال خواندن',
  practiced: 'در حال تمرین',
  mastered: 'مسلط',
};

export const LESSON_STATUS_TONES: Record<LessonStatus, string> = {
  'not-started': 'neutral',
  reading: 'blue',
  practiced: 'yellow',
  mastered: 'green',
};

export const BOOK_STATUS_LABELS: Record<BookStatus, string> = {
  authored: 'درس دارد',
  outline: 'فقط فصل‌بندی',
  planned: 'برنامه‌ریزی‌شده',
};

export const BOOK_STATUS_TONES: Record<BookStatus, string> = {
  authored: 'green',
  outline: 'yellow',
  planned: 'neutral',
};

export const LEVEL_STATUS_LABELS: Record<LevelStatus, string> = {
  complete: 'سطح کامل شده',
  'in-progress': 'در حال پیشرفت',
  available: 'آمادهٔ شروع',
  locked: 'قفل تا تکمیل پیش‌نیاز',
  unavailable: 'هنوز درسی نوشته نشده',
};

const SKILL_LABELS: Record<string, string> = {
  Algorithms: 'الگوریتم',
  Assertions: 'ادعاها (assert)',
  Conditionals: 'شرط‌ها',
  'Context managers': 'مدیران زمینه',
  Counting: 'شمارش',
  'Data validation': 'اعتبارسنجی داده',
  Debugging: 'اشکال‌زدایی',
  'Defensive design': 'طراحی دفاعی',
  Dictionaries: 'دیکشنری‌ها',
  'Edge cases': 'حالت‌های مرزی',
  Equality: 'برابری',
  Exceptions: 'استثناها',
  'File paths': 'مسیرهای فایل',
  Files: 'فایل‌ها',
  Formatting: 'قالب‌بندی',
  Functions: 'تابع‌ها',
  Hashing: 'درهم‌سازی',
  Iteration: 'تکرار',
  JSON: 'JSON',
  Loops: 'حلقه‌ها',
  Methods: 'متدها',
  Modules: 'ماژول‌ها',
  Mutability: 'تغییرپذیری',
  'Name binding': 'اتصال نام',
  Parameters: 'پارامترها',
  'Problem decomposition': 'تجزیهٔ مسئله',
  'Program execution': 'اجرای برنامه',
  Purity: 'خلوص تابع',
  'Reading errors': 'خواندن خطا',
  'Return values': 'مقدارهای بازگشتی',
  Reuse: 'استفادهٔ دوباره',
  'Running code': 'اجرای کد',
  Scope: 'حوزهٔ دید',
  Sequences: 'دنباله‌ها',
  Sets: 'مجموعه‌ها',
  Slicing: 'برش',
  'Standard library': 'کتابخانهٔ استاندارد',
  State: 'وضعیت',
  Strings: 'رشته‌ها',
  Testing: 'تست',
  Tracebacks: 'ردپای خطا',
  Tracing: 'ردگیری',
  Truthiness: 'درستی و نادرستی',
  Types: 'نوع‌ها',
  Unpacking: 'بازگشایی',
  print: 'print',
};

/** مهارت‌های درس‌های ترجمه‌نشده را برای نمایش فارسی می‌کند. */
export function skillLabel(skill: string): string {
  return SKILL_LABELS[skill] ?? skill;
}
