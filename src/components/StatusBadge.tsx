import type { BookStatus } from '../types';
import type { LessonStatus } from '../lib/progress';
import {
  BOOK_STATUS_LABELS,
  BOOK_STATUS_TONES,
  LESSON_STATUS_LABELS,
  LESSON_STATUS_TONES,
} from '../i18n/labels';

export function LessonStatusBadge({ status }: { status: LessonStatus }) {
  return (
    <span className={`badge badge-${LESSON_STATUS_TONES[status]}`}>
      {LESSON_STATUS_LABELS[status]}
    </span>
  );
}

export function BookStatusBadge({ status }: { status: BookStatus }) {
  return (
    <span className={`badge badge-${BOOK_STATUS_TONES[status]}`}>{BOOK_STATUS_LABELS[status]}</span>
  );
}
