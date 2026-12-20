"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { LESSONS, SUBJECT_LABEL_VI } from "@/lib/lessons";
import { readProgress, type ProgressEntry } from "@/lib/progress";
import { pullLearningState } from "@/lib/learningSync";

const labels = { theory: "Lý thuyết", review: "Ôn tập", lab: "Thực hành" };
export default function ProgressPage() {
  const [entries, setEntries] = useState<ProgressEntry[]>([]);
  const [quizHistory, setQuizHistory] = useState<Array<{ lessonId: string; score: number; total: number; date: string }>>([]);
  useEffect(() => { const refresh=()=>{setEntries(readProgress());try{setQuizHistory(JSON.parse(localStorage.getItem("scilab.quiz-history.v1")??"[]") as Array<{lessonId:string;score:number;total:number;date:string}>)}catch{setQuizHistory([])}};refresh();void pullLearningState().then(refresh); }, []);
  const nextLesson = LESSONS.find(l=>!entries.some(e=>e.lessonId===l.id));
  const weakAttempt = [...quizHistory].sort((a,b)=>a.score/a.total-b.score/b.total)[0];
  return <main className="mx-auto flex min-h-screen max-w-[900px] flex-col gap-5 p-4 lg:p-6">
    <header className="flex flex-wrap items-center gap-3"><Link href="/hoc" className="sticker-btn bg-paper px-3 py-2 text-sm text-ink">← Bài học</Link><h1 className="font-display text-2xl font-extrabold text-ink">Tiến độ học tập</h1><button type="button" onClick={() => window.print()} className="sticker-btn ml-auto bg-mustard px-4 py-2 text-sm print:hidden">🖨️ In / lưu PDF</button></header>
    <p className="hidden text-sm print:block">Báo cáo SciLab AI · Xuất ngày {new Date().toLocaleDateString("vi-VN")}</p>
    <section className="card-sticker p-5 print:hidden"><h2 className="font-display text-lg font-extrabold">Gợi ý ôn tập</h2>{weakAttempt&&<p className="mt-2 text-sm">Ôn lại bài có điểm thấp: <Link className="font-bold underline" href={`/on-tap?lesson=${weakAttempt.lessonId}&content=static:${weakAttempt.lessonId}`}>{LESSONS.find(l=>l.id===weakAttempt.lessonId)?.title??weakAttempt.lessonId}</Link></p>}{nextLesson&&<p className="mt-2 text-sm">Bài tiếp theo: <Link className="font-bold underline" href={`/ly-thuyet?lesson=${nextLesson.id}&content=static:${nextLesson.id}`}>{nextLesson.title}</Link></p>}</section>
    <section className="card-sticker p-5"><h2 className="font-display text-lg font-extrabold">Lịch sử quiz</h2>{quizHistory.length ? <ul className="mt-3 flex flex-col gap-2">{[...quizHistory].reverse().map((q,i)=><li key={`${q.date}-${i}`} className="sticker-flat flex flex-wrap justify-between gap-2 bg-paper p-3 text-sm"><span>{LESSONS.find(l=>l.id===q.lessonId)?.title ?? q.lessonId}</span><strong>{q.score}/{q.total} · {new Date(q.date).toLocaleDateString("vi-VN")}</strong></li>)}</ul> : <p className="mt-2 text-sm text-ink-soft">Chưa có lần làm quiz nào trên thiết bị này.</p>}</section>
    <section className="grid gap-3 sm:grid-cols-2">
      {LESSONS.map((lesson) => {
        const done = entries.filter((x) => x.lessonId === lesson.id);
        return <article key={lesson.id} className="card-sticker p-4">
          <p className="text-xs font-bold text-teal">Lớp {lesson.grade} · {SUBJECT_LABEL_VI[lesson.subject]}</p>
          <h2 className="mt-1 font-display font-extrabold text-ink">{lesson.title}</h2>
          <p className="mt-2 text-xs font-medium text-ink-soft">{done.length ? done.map((x) => labels[x.mode]).join(" · ") : "Chưa mở bài"}</p>
          <Link className="mt-3 inline-block text-sm font-bold text-teal underline" href={`/hoc?grade=${lesson.grade}&subject=${lesson.subject}`}>Tiếp tục học</Link>
        </article>;
      })}
    </section>
  </main>;
}
