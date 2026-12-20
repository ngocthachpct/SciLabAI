"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  SIM_TYPE_LABEL_VI,
  clampSimParams,
  matchesTask,
  simKey,
  type SimExperiment,
  type SimTask,
  SIM_PARAM_META,
} from "@/lib/sim";
import { computeSimResult } from "@/lib/simResults";
import { SimControls } from "@/components/lab/sims/shared";
import { SimStage } from "@/components/lab/sims/SimStage";
import { SimTaskCard } from "@/components/lab/sims/SimTaskCard";
import { SimInsightPanel } from "@/components/lab/sims/SimInsightPanel";

interface SimulationLabProps {
  sim: SimExperiment;
  entryId: string;
  title: string;
  note?: string;
  onCompleteTask: (key: string, label: string) => void;
}

export function SimulationLab({ sim, entryId, title, note, onCompleteTask }: SimulationLabProps) {
  const [params, setParams] = useState<Record<string, number>>(() =>
    clampSimParams(sim.type, sim.params)
  );
  const [doneKeys, setDoneKeys] = useState<ReadonlySet<string>>(new Set());
  const [interacted, setInteracted] = useState(false);
  const doneRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    const fresh = clampSimParams(sim.type, sim.params);
    setParams(fresh);
    doneRef.current = new Set();
    setDoneKeys(new Set());
    setInteracted(false);
  }, [entryId, sim.type, sim.params]);

  const completeTask = useCallback(
    (task: SimTask) => {
      if (doneRef.current.has(task.id)) return;
      doneRef.current.add(task.id);
      setDoneKeys(new Set(doneRef.current));
      onCompleteTask(
        simKey(entryId, task.id),
        `${SIM_TYPE_LABEL_VI[sim.type]} — ${task.prompt}`
      );
    },
    [entryId, sim.type, onCompleteTask]
  );

  useEffect(() => {
    if (!interacted) return;
    for (const task of sim.tasks) {
      if (matchesTask(params, task.target)) completeTask(task);
    }
  }, [interacted, params, sim.tasks, completeTask]);

  const handleChange = useCallback((key: string, value: number) => {
    setInteracted(true);
    setParams((prev) => ({ ...prev, [key]: value }));
  }, []);

  const handleApplyTask = useCallback(
    (task: SimTask) => {
      setInteracted(true);
      setParams((prev) => ({ ...prev, ...clampSimParams(sim.type, task.target) }));
      completeTask(task);
    },
    [sim.type, completeTask]
  );

  return (
    <>
      <SimTaskCard
        lessonTitle={title}
        note={note}
        tasks={sim.tasks}
        doneKeys={doneKeys}
        onApply={handleApplyTask}
      />
      <div className="grid flex-1 grid-cols-1 items-stretch gap-5 md:grid-cols-2 lg:grid-cols-[260px_1fr_340px]">
        <div className="order-2 min-h-[300px] lg:order-1 lg:min-h-0">
          <SimControls type={sim.type} params={params} onChange={handleChange} />
        </div>
        <div className="order-1 min-h-[440px] lg:order-2 lg:min-h-0">
          <SimStage type={sim.type} title={title} params={params} />
        </div>
        <div className="order-3 min-h-[360px] md:col-span-2 md:min-h-[440px] lg:col-span-1 lg:min-h-0">
          <SimInsightPanel
            type={sim.type}
            params={params}
            doneCount={doneKeys.size}
            total={sim.tasks.length}
          />
        </div>
      </div>
      {sim.type === "ohm-law" && (
        <section className="card-sticker p-4">
          <h2 className="font-display font-extrabold text-ink">📈 Đồ thị cường độ dòng điện</h2>
          <p className="mt-1 text-xs text-ink-soft">I = U/R · Mỗi điểm biểu diễn cường độ dòng điện ứng với hiệu điện thế khác nhau.</p>
          <div className="mt-3 overflow-hidden rounded-lg border-2 border-ink bg-paper p-2">
            <svg viewBox="0 0 320 180" role="img" aria-label="Đồ thị I theo U" className="h-44 w-full">
              <path d="M36 12V148H306" fill="none" stroke="currentColor" strokeWidth="2" />
              {[0,1,2,3,4,5].map(i=><g key={i}><path d={`M36 ${148-i*25}h270`} stroke="#a3a3a3" strokeDasharray="3 5"/><text x="8" y={152-i*25} fontSize="10">{i}</text><text x={32+i*52} y="166" fontSize="10">{i*2}V</text></g>)}
              <path d={`M36 148 L${36+Math.min(5,Number(params.U ?? 0)/2)*52} ${148-Math.min(5,Number(params.U ?? 0)/2)*25*Math.min(3,12/Math.max(1,Number(params.R ?? 1)))}`} fill="none" stroke="#e07a5f" strokeWidth="3" />
              <circle cx={36+Math.min(5,Number(params.U ?? 0)/2)*52} cy={148-Math.min(5,Number(params.U ?? 0)/2)*25*Math.min(3,12/Math.max(1,Number(params.R ?? 1)))} r="5" fill="#e07a5f" />
              <text x="12" y="15" fontSize="11">I (A)</text>
            </svg>
          </div>
          <p className="mt-2 text-sm font-semibold">Hiện tại: U = {params.U} V, R = {params.R} Ω, I = {Number(params.U ?? 0) / Math.max(1, Number(params.R ?? 1))} A</p>
        </section>
      )}
      {sim.type !== "ohm-law" && (() => {
        const parameter = SIM_PARAM_META[sim.type][0];
        if (!parameter) return null;
        const points = Array.from({ length: 9 }, (_, i) => {
          const x = parameter.min + (parameter.max - parameter.min) * i / 8;
          const output = computeSimResult(sim.type, { ...params, [parameter.key]: x }).headline;
          const match = output.match(/-?\d+(?:\.\d+)?/);
          return { x, y: match ? Number(match[0]) : 0, output };
        });
        const minY = Math.min(...points.map(p => p.y)); const maxY = Math.max(...points.map(p => p.y));
        const span = maxY - minY || 1;
        const coords = points.map((p, i) => `${38 + i * 32},${142 - ((p.y - minY) / span) * 112}`).join(" ");
        const current = computeSimResult(sim.type, params).headline;
        return <section className="card-sticker p-4"><h2 className="font-display font-extrabold text-ink">📈 Đồ thị quan hệ trong mô phỏng</h2><p className="mt-1 text-xs text-ink-soft">Thay đổi {parameter.label}; các thông số khác giữ nguyên.</p><div className="mt-3 rounded-lg border-2 border-ink bg-paper p-2"><svg viewBox="0 0 320 170" role="img" aria-label={`Đồ thị kết quả theo ${parameter.label}`} className="h-40 w-full"><path d="M36 20V145H306" fill="none" stroke="currentColor" strokeWidth="2"/><polyline points={coords} fill="none" stroke="#e07a5f" strokeWidth="3" strokeLinejoin="round"/>{points.map((p,i)=><circle key={i} cx={38+i*32} cy={142-((p.y-minY)/span)*112} r="3" fill="#e07a5f"/>)}<text x="38" y="163" fontSize="10">{parameter.min} {parameter.unit}</text><text x="250" y="163" fontSize="10">{parameter.max} {parameter.unit}</text><text x="4" y="16" fontSize="9">Kết quả</text></svg></div><p className="mt-2 text-sm font-semibold">Tại giá trị hiện tại: {current}</p></section>;
      })()}
    </>
  );
}
