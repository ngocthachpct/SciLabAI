"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { LESSONS } from "@/lib/lessons";
import { readProgress, type ProgressEntry } from "@/lib/progress";
import { pullLearningState } from "@/lib/learningSync";

export function ProgressSummary() {
  const [entries, setEntries] = useState<ProgressEntry[]>([]);
  useEffect(() => { setEntries(readProgress()); void pullLearningState().then(()=>setEntries(readProgress())); }, []);
  const complete = new Set(entries.map((x) => x.lessonId)).size;
  const percent = LESSONS.length ? Math.round(100 * complete / LESSONS.length) : 0;
  return <section className="card-sticker p-5">
    <div className="flex flex-wrap items-center gap-3">
      <div className="flex-1"><p className="text-xs font-bold uppercase tracking-wide text-teal">Tiến độ học</p>
        <h2 className="mt-1 font-display text-xl font-extrabold text-ink">{complete}/{LESSONS.length} bài đã bắt đầu</h2>
      </div><Link href="/tien-do" className="sticker-btn bg-mustard px-4 py-2 text-sm text-ink">Xem chi tiết →</Link>
    </div>
    <div className="mt-3 h-3 overflow-hidden rounded-full border-2 border-ink bg-paper-deep"><div className="h-full bg-teal" style={{ width: `${percent}%` }} /></div>
    <p className="mt-2 text-xs font-medium text-ink-soft">{percent}% danh mục bài học đã được mở; tiến độ lưu trên thiết bị này.</p>
  </section>;
}
