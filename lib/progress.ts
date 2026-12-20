export type StudyMode = "theory" | "review" | "lab";
export interface ProgressEntry {
  lessonId: string;
  mode: StudyMode;
  completedAt: string;
}

const KEY = "scilab.study-progress.v1";

export function readProgress(): ProgressEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const value: unknown = JSON.parse(window.localStorage.getItem(KEY) ?? "[]");
    if (!Array.isArray(value)) return [];
    return value.filter((x): x is ProgressEntry =>
      !!x && typeof x.lessonId === "string" &&
      (x.mode === "theory" || x.mode === "review" || x.mode === "lab") &&
      typeof x.completedAt === "string"
    );
  } catch { return []; }
}

export function markProgress(lessonId: string, mode: StudyMode): void {
  if (typeof window === "undefined" || !lessonId) return;
  const entries = readProgress().filter((x) => !(x.lessonId === lessonId && x.mode === mode));
  entries.push({ lessonId, mode, completedAt: new Date().toISOString() });
  try { window.localStorage.setItem(KEY, JSON.stringify(entries)); } catch { /* storage unavailable */ }
  void import("@/lib/learningSync").then(({syncLearningState})=>syncLearningState({progress:entries}));
}
