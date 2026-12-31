import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
const Home = lazy(() => import('./pages/Home').then((module) => ({ default: module.Home })));

const Curriculum = lazy(() => import('./pages/Curriculum').then((module) => ({ default: module.Curriculum })));
const BookPage = lazy(() => import('./pages/BookPage').then((module) => ({ default: module.BookPage })));
const LessonPage = lazy(() => import('./pages/LessonPage').then((module) => ({ default: module.LessonPage })));
const Lab = lazy(() => import('./pages/Lab').then((module) => ({ default: module.Lab })));
const ProgressPage = lazy(() => import('./pages/ProgressPage').then((module) => ({ default: module.ProgressPage })));
const About = lazy(() => import('./pages/About').then((module) => ({ default: module.About })));
const NotFound = lazy(() => import('./pages/NotFound').then((module) => ({ default: module.NotFound })));

function RouteFallback() {
  return (
    <div className="container route-fallback" role="status" aria-live="polite">
      <span className="loading-brick" aria-hidden="true" />
      در حال بارگذاری…
    </div>
  );
}

export function App() {
  return (
    <Suspense fallback={<RouteFallback />}>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="curriculum" element={<Curriculum />} />
          <Route path="books/:bookId" element={<BookPage />} />
          <Route path="lessons/:lessonId" element={<LessonPage />} />
          <Route path="lab" element={<Lab />} />
          <Route path="progress" element={<ProgressPage />} />
          <Route path="about" element={<About />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
