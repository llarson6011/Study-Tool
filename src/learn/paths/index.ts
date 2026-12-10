import type { LearningPath } from './types';
import { GEOG104_TECTONICS_PATH } from './geog104Tectonics.ts';
import { GEOG104_GLACIERS_PATH } from './geog104Glaciers.ts';
import { GEOG178_EXAM2_PATH } from './geog178Exam2.ts';

/** Guided beginner paths per course, in teaching order. */
export const COURSE_PATHS: Record<string, LearningPath[]> = {
  'geog104-lec3': [GEOG104_TECTONICS_PATH, GEOG104_GLACIERS_PATH],
  'geog178-exam2': [GEOG178_EXAM2_PATH],
};
