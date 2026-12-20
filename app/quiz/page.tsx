"use client";
import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { LESSONS, getLesson } from "@/lib/lessons";
import { buildFlashcards } from "@/lib/flashcards";
import { markProgress } from "@/lib/progress";

export default function QuizPage() { return <Suspense fallback={<main className="p-6">Đang tải quiz…</main>}><QuizClient /></Suspense>; }
function QuizClient() {
  const params = useSearchParams();
  const minutes = Math.max(0,Math.min(120,Number(params.get("minutes")??0)||0));
  const [secondsLeft,setSecondsLeft]=useState(minutes*60);
  const [selected, setSelected] = useState(params.get("lesson") ?? LESSONS[0]?.id ?? "");
  const lesson = getLesson(selected);
  const cards = useMemo(() => selected ? buildFlashcards(selected) : [], [selected]);
  const [index, setIndex] = useState(0); const [choice, setChoice] = useState<number | null>(null); const [score, setScore] = useState(0); const [finished, setFinished] = useState(false);
  useEffect(()=>{if(!minutes||finished)return;const timer=setInterval(()=>setSecondsLeft(s=>{if(s<=1){setFinished(true);return 0}return s-1}),1000);return()=>clearInterval(timer)},[minutes,finished]);
  const quiz = cards.slice(0, 10); const card = quiz[index];
  const options = card ? [card.back, ...quiz.filter((x) => x.id !== card.id).slice(0, 3).map((x) => x.back)].sort((a,b)=>a.localeCompare(b)) : [];
  const submit = () => { if (choice === null) return; const correct = options[choice] === card?.back; const finalScore = score + (correct ? 1 : 0); if (correct) setScore(finalScore); if (index + 1 >= quiz.length) { setFinished(true); if (lesson) { markProgress(lesson.id, "review"); void fetch("/api/quiz-attempts",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({lessonId:lesson.id,score:finalScore,total:quiz.length})}); try { const key = "scilab.quiz-history.v1"; const old = JSON.parse(localStorage.getItem(key) ?? "[]") as Array<{lessonId:string;score:number;total:number;date:string}>; localStorage.setItem(key, JSON.stringify([...old, { lessonId: lesson.id, score: finalScore, total: quiz.length, date: new Date().toISOString() }].slice(-100))); void import("@/lib/learningSync").then(({syncLearningState})=>syncLearningState({quizHistory:[]})); } catch { /* storage unavailable */ } } } else { setIndex((i)=>i+1); setChoice(null); } };
  const share = async () => { const url = `${location.origin}/quiz?lesson=${encodeURIComponent(selected)}`; try { await navigator.clipboard.writeText(url); alert("Đã sao chép liên kết quiz để chia sẻ."); } catch { location.href = `mailto:?subject=${encodeURIComponent(`Quiz SciLab: ${lesson?.title ?? "Bài học"}`)}&body=${encodeURIComponent(url)}`; } };
  return <main className="mx-auto flex min-h-screen max-w-2xl flex-col gap-5 p-4"><header className="flex items-center gap-3"><Link href="/hoc" className="sticker-btn bg-paper px-3 py-2 text-sm">← Học</Link><h1 className="font-display text-2xl font-extrabold">Quiz nhanh</h1></header>
    <section className="card-sticker p-5"><div className="flex flex-wrap items-center gap-3"><label className="text-sm font-bold">Chọn bài <select className="ml-2 rounded border p-2" value={selected} onChange={e=>{setSelected(e.target.value);setIndex(0);setChoice(null);setFinished(false);setScore(0)}}>{LESSONS.map(l=><option key={l.id} value={l.id}>{l.title}</option>)}</select></label><button type="button" onClick={share} className="sticker-btn bg-teal-soft px-3 py-2 text-sm">🔗 Chia sẻ quiz</button></div>
    {minutes>0&&!finished&&<p className="mt-3 font-bold">Còn {Math.floor(secondsLeft/60)}:{String(secondsLeft%60).padStart(2,"0")}</p>}{finished ? <div className="mt-5"><h2 className="font-display text-xl font-extrabold">Kết quả: {score}/{quiz.length}</h2><p className="mt-2">{score === quiz.length ? "Xuất sắc!" : "Hãy ôn lại thẻ ghi nhớ rồi thử lại nhé."}</p><button className="sticker-btn mt-4 bg-mustard px-4 py-2" onClick={()=>{setIndex(0);setScore(0);setChoice(null);setFinished(false)}}>Làm lại</button></div> : card ? <><p className="mt-5 text-sm text-ink-soft">Câu {index+1}/{quiz.length}</p><h2 className="my-3 font-display text-lg font-extrabold">{card.front}</h2><div className="grid gap-2">{options.map((o,i)=><button key={i} onClick={()=>setChoice(i)} className={`sticker-flat p-3 text-left ${choice===i?"bg-teal-soft":"bg-paper"}`}>{o}</button>)}</div><button disabled={choice===null} onClick={submit} className="sticker-btn mt-4 bg-mustard px-4 py-2">{index+1===quiz.length?"Nộp bài":"Tiếp theo"}</button></> : <p>Bài này chưa có câu hỏi.</p>}</section></main>;
}
