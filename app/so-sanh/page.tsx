"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import reactions from "@/lib/reactions.json";
import { getReagent } from "@/lib/reagents";
import type { ReactionResult } from "@/lib/schema";

const catalog = Object.entries(reactions as Record<string, ReactionResult>).map(([key, result]) => ({ key, result }));
function title(key: string) { return key.split("+").map((id) => getReagent(id)?.formula ?? id).join(" + "); }
export default function ComparePage() {
  const [left, setLeft] = useState(catalog[0]?.key ?? ""); const [right, setRight] = useState(catalog[1]?.key ?? catalog[0]?.key ?? "");
  const choices = useMemo(() => catalog, []);
  const render = (key: string) => { const result = catalog.find((x) => x.key === key)?.result; return <article className="card-sticker p-5"><h2 className="font-display text-lg font-extrabold">{title(key)}</h2><p className="mt-3 font-semibold">{result?.equation ?? "Chưa có phương trình"}</p><p className="mt-2 text-sm">{result?.explanation ?? "Chưa có giải thích"}</p><div className="mt-3 flex flex-wrap gap-2 text-xs"><span className="sticker-chip bg-teal-soft px-2 py-1">{result?.has_reaction ? "Có phản ứng" : "Không phản ứng"}</span><span className="sticker-chip bg-mustard px-2 py-1">{result?.visual_effects.has_gas ? "Có khí" : "Không có khí"}</span><span className="sticker-chip bg-lilac px-2 py-1">{result?.visual_effects.has_precipitate ? "Có kết tủa" : "Không kết tủa"}</span></div></article>; };
  return <main className="mx-auto flex min-h-screen max-w-5xl flex-col gap-5 p-4"><header className="flex items-center gap-3"><Link href="/hoc" className="sticker-btn bg-paper px-3 py-2 text-sm">← Học</Link><h1 className="font-display text-2xl font-extrabold">So sánh thí nghiệm</h1></header><section className="grid gap-3 sm:grid-cols-2">{([[left,setLeft],[right,setRight]] as const).map(([value,setter],i)=><label key={i} className="text-sm font-bold">Thí nghiệm {i+1}<select className="mt-1 w-full rounded border-2 border-ink bg-paper p-3" value={value} onChange={e=>setter(e.target.value)}>{choices.map(x=><option key={x.key} value={x.key}>{title(x.key)}</option>)}</select></label>)}</section><div className="grid gap-4 md:grid-cols-2">{render(left)}{render(right)}</div><p className="text-xs text-ink-soft">Dữ liệu từ bộ phản ứng SGK có sẵn; phản ứng mới do AI tạo chưa được đưa vào mục so sánh.</p></main>;
}
