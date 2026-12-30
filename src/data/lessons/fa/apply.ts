import type { Block, Exercise, Lesson, Stage } from '../../../types';
import type { BlockTranslation, ExerciseTranslation, LessonTranslation } from './types';

function fail(path: string, message: string): never {
  throw new Error(`Persian lesson translation error at ${path}: ${message}`);
}

function applyBlock(block: Block, translation: BlockTranslation | undefined, path: string): Block {
  if (block.kind === 'code' || block.kind === 'output') {
    if (translation && 'caption' in translation) {
      return { ...block, caption: translation.caption };
    }
    return block;
  }

  if (!translation) fail(path, 'text block has no translation');

  switch (block.kind) {
    case 'p':
    case 'h':
      if (!('text' in translation)) fail(path, 'expected translated text');
      return { ...block, text: translation.text };
    case 'list': {
      if (!('items' in translation) || !translation.items.every((item) => typeof item === 'string')) {
        fail(path, 'expected translated list items');
      }
      if (translation.items.length !== block.items.length) {
        fail(path, `list length ${translation.items.length} does not match ${block.items.length}`);
      }
      return { ...block, items: translation.items };
    }
    case 'callout':
      if (!('title' in translation) || !('text' in translation)) {
        fail(path, 'expected translated callout title and text');
      }
      return { ...block, title: translation.title, text: translation.text };
    case 'table': {
      if (!('headers' in translation) || !('rows' in translation)) {
        fail(path, 'expected translated table headers and rows');
      }
      if (translation.headers.length !== block.headers.length) {
        fail(path, 'table header count changed');
      }
      if (translation.rows.length !== block.rows.length) {
        fail(path, 'table row count changed');
      }
      const rowsMatch = translation.rows.every(
        (row, index) => row.length === (block.rows[index]?.length ?? -1),
      );
      if (!rowsMatch) fail(path, 'table cell count changed');
      return { ...block, headers: translation.headers, rows: translation.rows };
    }
    case 'steps': {
      if (!('items' in translation)) fail(path, 'expected translated steps');
      if (!Array.isArray(translation.items) || translation.items.some((item) => typeof item === 'string')) {
        fail(path, 'expected step objects');
      }
      const items = translation.items as { title: string; text: string }[];
      if (items.length !== block.items.length) fail(path, 'step count changed');
      return { ...block, items };
    }
  }
}

function applyExercise(
  exercise: Exercise,
  translation: ExerciseTranslation | undefined,
  path: string,
): Exercise {
  if (!translation) fail(path, 'exercise has no translation');

  const common = {
    title: translation.title,
    prompt: translation.prompt,
    hints: translation.hints ?? exercise.hints,
    explanation: translation.explanation ?? exercise.explanation,
  };

  switch (exercise.type) {
    case 'multiple-choice': {
      const options = translation.options ?? exercise.options;
      if (options.length !== exercise.options.length) {
        fail(path, 'option count changed');
      }
      const optionExplanations = translation.optionExplanations ?? exercise.optionExplanations;
      if (optionExplanations && optionExplanations.length !== options.length) {
        fail(path, 'option explanation count does not match options');
      }
      return {
        ...exercise,
        ...common,
        options,
        optionExplanations,
        solution: translation.solution ?? exercise.solution,
      };
    }
    case 'predict-output':
      return { ...exercise, ...common, solution: translation.solution ?? exercise.solution };
    case 'short-answer':
      return {
        ...exercise,
        ...common,
        acceptedAnswers: Array.from(new Set([...exercise.acceptedAnswers, ...(translation.acceptedAnswers ?? [])])),
        solution: translation.solution ?? exercise.solution,
      };
    case 'code':
    case 'debug':
      return { ...exercise, ...common };
  }
}

export function localiseLesson(lesson: Lesson, translation: LessonTranslation | undefined): Lesson {
  if (!translation) return lesson;

  const stages = Object.fromEntries(
    (Object.keys(lesson.stages) as Stage[]).map((stage) => {
      const blocks = lesson.stages[stage];
      const translations = translation.stages[stage];
      if (!translations) fail(`${lesson.id}/${stage}`, 'missing stage translation');
      if (translations.length !== blocks.length) {
        fail(`${lesson.id}/${stage}`, `block count ${translations.length} does not match ${blocks.length}`);
      }
      return [
        stage,
        blocks.map((block, index) =>
          applyBlock(block, translations[index], `${lesson.id}/${stage}/${index}`),
        ),
      ];
    }),
  ) as Record<Stage, Block[]>;

  const examples = lesson.examples.map((example) => {
    const override = translation.examples?.[example.id];
    return override ? { ...example, ...stripUndefined(override) } : example;
  });

  const exercises = lesson.exercises.map((exercise) =>
    applyExercise(exercise, translation.exercises[exercise.id], `${lesson.id}/${exercise.id}`),
  );

  const walkthroughExplanations = translation.guide.walkthroughExplanations;
  if (walkthroughExplanations && walkthroughExplanations.length !== lesson.walkthrough.lines.length) {
    fail(`${lesson.id}/walkthrough`, 'walkthrough explanation count changed');
  }

  return {
    ...lesson,
    title: translation.title,
    summary: translation.summary,
    objectives: translation.objectives,
    skills: translation.skills ?? lesson.skills,
    stages,
    perspectives: translation.perspectives,
    examples,
    exercises,
    contentLocale: 'fa',
    analogy: translation.guide.analogy,
    keyTerms: translation.guide.keyTerms ?? lesson.keyTerms,
    walkthrough: {
      description: translation.guide.walkthroughDescription ?? lesson.walkthrough.description,
      lines: lesson.walkthrough.lines.map((line, index) => ({
        ...line,
        explanation: walkthroughExplanations?.[index] ?? line.explanation,
      })),
    },
    commonMistakes: translation.guide.commonMistakes,
    recap: translation.guide.recap,
    nextSteps: translation.guide.nextSteps,
    references: translation.guide.references ?? lesson.references,
  };
}

function stripUndefined<T extends object>(value: T): Partial<T> {
  return Object.fromEntries(Object.entries(value).filter(([, entry]) => entry !== undefined)) as Partial<T>;
}
