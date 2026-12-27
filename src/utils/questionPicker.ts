import type { PcaQuestion } from '../types/game';

export const MASTERED_STORAGE_KEY = 'pca_rpg_mastered_questions_v1';
export const QUESTIONS_PER_RUN = 4;

function fisherYatesShuffle<T>(items: readonly T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function loadMasteredQuestionIds(): Set<string> {
  if (typeof window === 'undefined' || !window.localStorage) {
    return new Set<string>();
  }

  try {
    const raw = window.localStorage.getItem(MASTERED_STORAGE_KEY);
    if (!raw) return new Set<string>();
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return new Set<string>();
    return new Set<string>(parsed.filter((id): id is string => typeof id === 'string'));
  } catch {
    return new Set<string>();
  }
}

export function markQuestionMastered(questionId: string): Set<string> {
  const mastered = loadMasteredQuestionIds();
  mastered.add(questionId);

  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.setItem(MASTERED_STORAGE_KEY, JSON.stringify(Array.from(mastered)));
    } catch {
      // Ignore storage quota or privacy-mode errors gracefully
    }
  }

  return mastered;
}

export function countMasteredInStage(
  questions: PcaQuestion[],
  mastered: Set<string>
): number {
  return questions.reduce((count, q) => (mastered.has(q.id) ? count + 1 : count), 0);
}

export function shuffleOptions(q: PcaQuestion): PcaQuestion {
  const indexed = q.options.map((text, originalIndex) => ({
    text,
    isCorrect: originalIndex === q.correctIndex,
  }));
  const shuffled = fisherYatesShuffle(indexed);
  const newOptions: [string, string, string, string] = [
    shuffled[0].text,
    shuffled[1].text,
    shuffled[2].text,
    shuffled[3].text,
  ];
  const newCorrectIndex = shuffled.findIndex((entry) => entry.isCorrect);

  return {
    ...q,
    options: newOptions,
    correctIndex: newCorrectIndex,
  };
}

export function pickRandomizedQuestions(
  pool: PcaQuestion[],
  count: number,
  mastered: Set<string>
): PcaQuestion[] {
  const unmastered: PcaQuestion[] = [];
  const alreadyMastered: PcaQuestion[] = [];

  for (const q of pool) {
    if (mastered.has(q.id)) {
      alreadyMastered.push(q);
    } else {
      unmastered.push(q);
    }
  }

  const shuffledUnmastered = fisherYatesShuffle(unmastered);
  const shuffledMastered = fisherYatesShuffle(alreadyMastered);
  const targetCount = Math.min(count, pool.length);

  const selected = [...shuffledUnmastered, ...shuffledMastered].slice(0, targetCount);
  return selected.map(shuffleOptions);
}
