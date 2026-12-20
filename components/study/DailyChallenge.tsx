"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { LESSONS } from "@/lib/lessons";

export function DailyChallenge() {
  const day = new Date().toISOString().slice(0, 10);
  const lesson = LESSONS[(Math.floor(Date.now() / 86400000)) % LESSONS.length];
  const [done, setDone] = useState(false);
  useEffect(() => { try { setDone(localStorage.getItem("scilab.challenge.done") === day); } catch { setDone(false); } }, [day]);
  const finish = () => { try { localStorage.setItem("scilab.challenge.done", day); } catch { /* storage unavailable */ } setDone(true); };
  if (!lesson) return null;
  return <section className="card-sticker flex flex-wrap items-center gap-4 bg-mustard/30 p-5">
    <div className="min-w-[220px] flex-1"><p className="text-xs font-bold uppercase tracking-wide text-terracotta">Thử thách hôm nay · {day}</p><h2 className="mt-1 font-display text-lg font-extrabold text-ink">{lesson.title}</h2><p className="mt-1 text-sm text-ink-soft">Mở bài và hoàn thành một hoạt động học tập.</p></div>
    {done ? <span className="sticker-chip bg-teal-soft px-3 py-2 text-sm">✅ Đã hoàn thành</span> : <><Link className="sticker-btn bg-paper px-4 py-2 text-sm" href={`/hoc?grade=${lesson.grade}&subject=${lesson.subject}`}>Mở bài</Link><button className="sticker-btn bg-teal-soft px-4 py-2 text-sm" onClick={finish}>Đánh dấu xong</button></>}
  </section>;
}
