/**
 * A guided learning path: a beginner-first sequence of small concepts.
 * Each concept teaches at most a few terms, and may only use terms that earlier concepts taught.
 * Text marked **like this** is a taught term and is shown in bold.
 */

export interface PathVisual {
  /** Image path under /public, or "svg:<name>" for a built-in schematic drawn by StudyForge. */
  src: string;
  alt: string;
  /** Where it comes from, e.g. "Nov 17 lecture · Slide 38 (PDF p. 5) · textbook Fig. 11.21". */
  cite: string;
  /** What to look at. */
  look?: string;
}

export interface PathTerm {
  id: string;
  term: string;
  /** One plain sentence, using only terms taught before it (or in the same concept). */
  def: string;
  /** Other typed answers accepted as correct (the term itself is always accepted). */
  also?: string[];
}

export type PathDim = 'understanding' | 'visual' | 'application';

export type PathQuestion =
  | {
      id: string;
      kind: 'mc';
      dim: PathDim;
      prompt: string;
      options: string[];
      answer: number;
      why: string;
      visual?: PathVisual;
    }
  | {
      id: string;
      kind: 'tf';
      dim: PathDim;
      prompt: string;
      answer: boolean;
      why: string;
      visual?: PathVisual;
    }
  | {
      id: string;
      kind: 'explain';
      dim: 'application';
      prompt: string;
      /** Each inner list is one idea; any one word from it counts as mentioning the idea. */
      keywords: string[][];
      ideas: string[];
      model: string;
      visual?: PathVisual;
    };

export interface PathConcept {
  id: string;
  part: number;
  title: string;
  /** Short paragraphs, 1–3 sentences each. */
  teach: string[];
  terms: PathTerm[];
  /** Terms from earlier concepts this one relies on (checked by scripts/check_paths.mts). */
  uses: string[];
  visual?: PathVisual;
  /** A plainer second explanation, shown when the learner struggles. */
  simpler: string;
  /** Second visual for the re-teach, if a different picture helps. */
  simplerVisual?: PathVisual;
  /** Honest source basis, shown under the card. */
  source: string;
  questions: PathQuestion[];
}

export interface LearningPath {
  id: string;
  wsId: string;
  title: string;
  short: string;
  parts: string[];
  concepts: PathConcept[];
}
