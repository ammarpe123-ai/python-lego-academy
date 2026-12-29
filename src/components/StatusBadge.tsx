import type { BookStatus } from '../types';
import type { LessonStatus } from '../lib/progress';

const lessonLabels: Record<LessonStatus, string> = {
  'not-started': 'Not started',
  reading: 'Reading',
  practiced: 'Practicing',
  mastered: 'Mastered',
};

const lessonTones: Record<LessonStatus, string> = {
  'not-started': 'neutral',
  reading: 'blue',
  practiced: 'yellow',
  mastered: 'green',
};

export function LessonStatusBadge({ status }: { status: LessonStatus }) {
  return <span className={`badge badge-${lessonTones[status]}`}>{lessonLabels[status]}</span>;
}

const bookLabels: Record<BookStatus, string> = {
  authored: 'Lessons available',
  outline: 'Outlined',
  planned: 'Planned',
};

const bookTones: Record<BookStatus, string> = {
  authored: 'green',
  outline: 'yellow',
  planned: 'neutral',
};

export function BookStatusBadge({ status }: { status: BookStatus }) {
  return <span className={`badge badge-${bookTones[status]}`}>{bookLabels[status]}</span>;
}
