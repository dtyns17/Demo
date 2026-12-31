export interface ProgressRecord { stars: number; xp: number; completedAt: number }
export interface PlayerProgress { completed: Record<string, ProgressRecord>; totalXp: number; operations: number; errors: number; hints: number }
export const EMPTY_PROGRESS: PlayerProgress = { completed: {}, totalXp: 0, operations: 0, errors: 0, hints: 0 };
const STORAGE_KEY = 'the-last-algorithm-progress-v1';
export function loadProgress(): PlayerProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY_PROGRESS;
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || !('completed' in parsed)) return EMPTY_PROGRESS;
    const value = parsed as PlayerProgress;
    return { completed: value.completed ?? {}, totalXp: Number(value.totalXp) || 0, operations: Number(value.operations) || 0, errors: Number(value.errors) || 0, hints: Number(value.hints) || 0 };
  } catch { return EMPTY_PROGRESS; }
}
export function saveProgress(progress: PlayerProgress): void {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(progress)); } catch { /* storage can be disabled */ }
}
export function awardLevel(progress: PlayerProgress, levelId: string, stars: number, moves: number, errors: number, hints: number): PlayerProgress {
  const previous = progress.completed[levelId];
  if (previous) {
    if (stars <= previous.stars) return { ...progress, operations: progress.operations + moves, errors: progress.errors + errors, hints: progress.hints + hints };
    const delta = stars - previous.stars;
    return { ...progress, completed: { ...progress.completed, [levelId]: { stars, xp: previous.xp + delta * 25, completedAt: Date.now() } }, totalXp: progress.totalXp + delta * 25, operations: progress.operations + moves, errors: progress.errors + errors, hints: progress.hints + hints };
  }
  const xp = 50 + stars * 25;
  return { ...progress, completed: { ...progress.completed, [levelId]: { stars, xp, completedAt: Date.now() } }, totalXp: progress.totalXp + xp, operations: progress.operations + moves, errors: progress.errors + errors, hints: progress.hints + hints };
}
