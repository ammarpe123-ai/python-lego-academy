import type { LevelId } from '../types';

export interface LevelDefinition {
  id: LevelId;
  name: string;
  tagline: string;
  goal: string;
  prerequisites: LevelId[];
  /** What a learner must demonstrate before treating this level as finished. */
  masteryGate: string;
  /** How to revise if the gate is not yet met. */
  revision: string;
}

/**
 * Seven levels, numbered 0 to 6. Books map to a level with `Book.levelId`.
 * A level is only "available" when at least one authored lesson exists in it.
 */
export const LEVELS: LevelDefinition[] = [
  {
    id: 0,
    name: 'First Steps',
    tagline: 'Understand the machine, then make it print.',
    goal:
      'Read and write short programs made of values, names, decisions, loops, and simple functions. Read a basic error without panicking.',
    prerequisites: [],
    masteryGate:
      'Master every authored Level 0 lesson: pass every exercise, including one independent program and one debugging repair.',
    revision:
      'Re-run the line-by-line walkthroughs, then retry the exercises you missed. Explain each line aloud before running it.',
  },
  {
    id: 1,
    name: 'Core Python',
    tagline: 'Use the language with intent.',
    goal:
      'Work confidently with strings, lists, tuples, dictionaries, sets, functions, modules, files, and exceptions.',
    prerequisites: [0],
    masteryGate:
      'Master every authored Level 1 lesson: pass every exercise in all seven lessons. Reading progress is tracked separately.',
    revision:
      'Revisit the lesson whose exercise score is lowest. Rebuild its worked example from a blank editor, with notes closed, before retrying the assessment.',
  },
  {
    id: 2,
    name: 'Objects and Data Modelling',
    tagline: 'Model a domain, not a hierarchy diagram.',
    goal:
      'Bundle state and behaviour into objects, choose composition over inheritance by default, and use the Python data model deliberately.',
    prerequisites: [1],
    masteryGate:
      'Design and implement a small domain model with invariants, and pass its tests. No lesson in this level is authored yet.',
    revision:
      'Revise Level 1 functions and dictionaries first: they are the raw material for classes and protocols.',
  },
  {
    id: 3,
    name: 'Advanced Python and Algorithms',
    tagline: 'Measure the cost before you optimise.',
    goal:
      'Use iterators, generators, decorators, context managers, typing, and complexity analysis to write Python other engineers trust.',
    prerequisites: [2],
    masteryGate:
      'Implement and test a generator pipeline and a complexity-aware data structure. No lesson in this level is authored yet.',
    revision:
      'Revise Level 2 composition and Level 1 modules before attempting generators and decorators.',
  },
  {
    id: 4,
    name: 'Professional and Backend Engineering',
    tagline: 'Deliver change safely, repeatedly.',
    goal:
      'Turn requirements into testable designs, automate verification, package software, and build reliable HTTP services.',
    prerequisites: [3],
    masteryGate:
      'Ship a tested service with documented acceptance criteria and a reproducible build. No lesson in this level is authored yet.',
    revision:
      'Revise Level 3 typing and Level 1 testing habits before designing an API.',
  },
  {
    id: 5,
    name: 'Data and Machine Learning Engineering',
    tagline: 'Generalise, then prove it honestly.',
    goal:
      'Model relational data, build trustworthy pipelines, and evaluate supervised models without leakage.',
    prerequisites: [4],
    masteryGate:
      'Build a reproducible pipeline and report model quality on held-out data with a baseline. No lesson in this level is authored yet.',
    revision:
      'Revise Level 4 testing and Level 3 complexity before tuning models.',
  },
  {
    id: 6,
    name: 'AI, Deep Learning and Senior Practice',
    tagline: 'Make technical decisions with consequences.',
    goal:
      'Understand tensors and gradients, ship evaluated AI systems, and lead design, reliability, and incident response.',
    prerequisites: [5],
    masteryGate:
      'Complete an end-to-end capstone with written design review, evaluation, and operational runbook. No lesson in this level is authored yet.',
    revision:
      'Revise Level 5 evaluation discipline before adding model complexity or agent behaviour.',
  },
];

export const levelsById = new Map<LevelId, LevelDefinition>(
  LEVELS.map((level) => [level.id, level]),
);

export function getLevel(id: LevelId): LevelDefinition {
  const level = levelsById.get(id);
  if (!level) throw new Error(`Unknown level: ${id}`);
  return level;
}
