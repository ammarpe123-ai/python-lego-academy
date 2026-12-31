import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type { Lesson, Stage } from '../types';
import {
  clearProgress,
  emptyProgress,
  loadProgress,
  markStageComplete,
  openLesson,
  recordExerciseAttempt,
  resetAllProgress,
  resetLesson,
  saveProgress,
  type ProgressState,
} from './progress';
import { createMemoryStorage, detectStorage, type StorageLike } from './storage';

interface ProgressContextValue {
  state: ProgressState;
  storageMode: 'persistent' | 'memory';
  storageReason?: string;
  notice?: string;
  dismissNotice: () => void;
  openLesson: (lessonId: string) => void;
  completeStage: (lessonId: string, stage: Stage) => void;
  recordAttempt: (lesson: Lesson, exerciseId: string, passed: boolean) => void;
  resetLesson: (lessonId: string) => void;
  resetAll: () => void;
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

export function ProgressProvider({ children }: { children: ReactNode }) {
  const setup = useRef<{ storage: StorageLike; available: boolean; reason?: string } | null>(null);
  if (setup.current === null) {
    const detection = detectStorage();
    setup.current = {
      storage: detection.storage ?? createMemoryStorage(),
      available: detection.available,
      reason: detection.reason,
    };
  }

  const initialLoad = useRef<ReturnType<typeof loadProgress> | null>(null);
  if (initialLoad.current === null) {
    initialLoad.current = loadProgress(setup.current!.storage);
  }
  const initial = initialLoad.current!;

  const [state, setState] = useState<ProgressState>(initial.state);
  const [notice, setNotice] = useState<string | undefined>(initial.error);
  const [persistent, setPersistent] = useState(setup.current!.available);
  const hydrated = useRef(false);

  useEffect(() => {
    if (!hydrated.current) {
      hydrated.current = true;
      return;
    }
    const result = saveProgress(state, setup.current!.storage);
    if (!result.ok) {
      setPersistent(false);
      setNotice(result.error);
    } else if (setup.current!.available) {
      setPersistent(true);
    }
  }, [state]);

  const open = useCallback((lessonId: string) => {
    setState((current) => openLesson(current, lessonId));
  }, []);

  const completeStage = useCallback((lessonId: string, stage: Stage) => {
    setState((current) => markStageComplete(current, lessonId, stage));
  }, []);

  const recordAttempt = useCallback((lesson: Lesson, exerciseId: string, passed: boolean) => {
    setState((current) => recordExerciseAttempt(current, lesson, exerciseId, passed));
  }, []);

  const resetOneLesson = useCallback((lessonId: string) => {
    setState((current) => resetLesson(current, lessonId));
  }, []);

  const resetAll = useCallback(() => {
    const result = clearProgress(setup.current!.storage);
    if (!result.ok) setPersistent(false);
    setState(resetAllProgress());
  }, []);

  const dismissNotice = useCallback(() => setNotice(undefined), []);

  const value = useMemo<ProgressContextValue>(
    () => ({
      state,
      storageMode: persistent ? 'persistent' : 'memory',
      storageReason: setup.current!.reason,
      notice,
      dismissNotice,
      openLesson: open,
      completeStage,
      recordAttempt,
      resetLesson: resetOneLesson,
      resetAll,
    }),
    [
      state,
      notice,
      persistent,
      dismissNotice,
      open,
      completeStage,
      recordAttempt,
      resetOneLesson,
      resetAll,
    ],
  );

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress(): ProgressContextValue {
  const context = useContext(ProgressContext);
  if (!context) throw new Error('useProgress must be used inside ProgressProvider');
  return context;
}

export { emptyProgress };
