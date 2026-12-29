import { Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Home } from './pages/Home';
import { Curriculum } from './pages/Curriculum';
import { BookPage } from './pages/BookPage';
import { LessonPage } from './pages/LessonPage';
import { Lab } from './pages/Lab';
import { ProgressPage } from './pages/ProgressPage';
import { About } from './pages/About';
import { NotFound } from './pages/NotFound';

export function App() {
  return (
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
  );
}
