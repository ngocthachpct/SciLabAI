"use client";

import type { ReactElement, ReactNode } from "react";
import { useReducedMotion } from "framer-motion";
import type { SimType } from "@/lib/sim";
import { computeSimResult, fmt } from "@/lib/simResults";
import { SimFrame } from "./shared";

type Params = Record<string, number>;

function Svg({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 440 280" className="w-full max-w-[560px]">
      <defs>
        {Object.entries({
          chrome: ["#425767","#effaff","#879eac","#384e60","#cadae1"],
          enamel: ["#ffb28a","#e47342","#ae371a","#762518"],
          brass: ["#fff3b2","#eeb24f","#a95e1b","#743a16"],
          ocean: ["#c9f8ff","#76d8ed","#348fc0"],
          oil: ["#fff3b2","#f5cf57","#d68831"],
          lens: ["#407da4","#faffff","#7accee","#eaffff","#367490"],
          lacquer: ["#ffffffaa","#ffffff22","#17263933"],
        }).map(([name,colors]) => (
          <linearGradient key={name} id={name} x2={name==="lens" ? 1 : 0} y2={name==="lens" ? 0 : 1}>
            {colors.map((color,i)=><stop key={color} offset={i/(colors.length-1)} stopColor={color}/>)}
          </linearGradient>
        ))}
        <radialGradient id="contact">
          <stop stopColor="#1d3649" stopOpacity=".42"/>
          <stop offset="1" stopColor="#1d3649" stopOpacity="0"/>
        </radialGradient>
      </defs>
      {children}
    </svg>
  );
}

function ForceMotion({ p }: { p: Params }) {
  const F = p.F ?? 0;
  const m = p.m ?? 2;
  const friction = (p.friction ?? 0) === 1;
  const a = (F - (friction ? Math.sign(F) * 2 : 0)) / m;
  const offset = Math.max(-60, Math.min(60, a * 9));
  const arrowLen = Math.max(-110, Math.min(110, F * 9));
  const frictionLen = friction ? -Math.sign(F) * 55 : 0;
  return (
    <Svg>
      <defs>
        <marker id="force-arrow" viewBox="0 0 8 8" markerWidth="4" markerHeight="4" refX="7" refY="4" orient="auto">
          <path d="M0,0 L8,4 L0,8 z" fill="#b3402a" />
        </marker>
        <marker id="friction-arrow" viewBox="0 0 8 8" markerWidth="4" markerHeight="4" refX="7" refY="4" orient="auto">
          <path d="M0,0 L8,4 L0,8 z" fill="#3f9e8d" />
        </marker>
      </defs>
      <path d="M16 243L38 219H425L404 243Z" fill="#8da6b2"/>
      <rect x="16" y="243" width="388" height="8" rx="2" fill="url(#chrome)"/>
      {Array.from({length:38},(_,i)=><path key={i} d={`M${25+i*10} 242l${i%5?4:10} ${i%5?-5:-12}`} stroke="#e4eff0"/>)}
      <g style={{transform:`translateX(${offset}px)`,transition:"transform .45s ease-out"}}>
        <ellipse cx="224" cy="236" rx="79" ry="9" fill="url(#contact)"/>
        <path d="M170 175l16 -10h86l-16 10Z" fill="#ffc19c"/>
        <path d="M256 175l16 -10v52l-16 12Z" fill="#823620"/>
        <rect x="170" y="175" width="86" height="54" rx="4" fill="url(#enamel)"/>
        <rect x="164" y="219" width="98" height="10" rx="3" fill="url(#chrome)"/>
        {[188,238].map(x=><g key={x}>
          <circle cx={x} cy="230" r="13" fill="#1a2933"/>
          <circle cx={x} cy="230" r="9" fill="url(#chrome)"/>
          <circle cx={x} cy="230" r="4" fill="#293b49"/>
        </g>)}
      </g>
      <text x="213" y="204" style={{transform:`translateX(${offset}px)`,transition:"transform .45s ease-out"}} textAnchor="middle" fontSize="15" fontWeight="800" fill="#fff">
        m = {fmt(m)} kg
      </text>
      {arrowLen !== 0 && (
        <>
          <line x1={213 + offset} y1="150" x2={213 + offset + arrowLen} y2="150" stroke="#b3402a" strokeWidth="5" markerEnd="url(#force-arrow)" />
          <text x={213 + offset + arrowLen / 2} y="130" textAnchor="middle" fontSize="14" fontWeight="800" fill="#b3402a">
            F = {fmt(F)} N
          </text>
        </>
      )}
      {friction && frictionLen !== 0 && (
        <>
          <line x1={213 + offset} y1="258" x2={213 + offset + frictionLen} y2="258" stroke="#3f9e8d" strokeWidth="4" markerEnd="url(#friction-arrow)" />
          <text x={213 + offset + frictionLen / 2} y="274" textAnchor="middle" fontSize="12" fontWeight="800" fill="#3f9e8d">
            F_ms
          </text>
        </>
      )}
      <text x="220" y="35" textAnchor="middle" fontSize="18" fontWeight="800" fill="#2f2a26">
        a = {fmt(a)} m/s²
      </text>
    </Svg>
  );
}

function Buoyancy({ p }: { p: Params }) {
  const V = p.V ?? 200;
  const liquid = (p.liquid ?? 0) === 1;
  const m = p.m ?? 0.2;
  const FA = (liquid ? 800 : 1000) * (V / 1_000_000) * 10;
  const P = m * 10;
  const float = FA > P + 0.01;
  const sink = FA < P - 0.01;
  const objectY = float ? 110 - 42 * (1 - P / FA) : sink ? 203 : 153;
  const upLen = Math.min(33, FA * 9 + 12);
  const downLen = Math.min(33, P * 9 + 12);
  return (
    <Svg>
      <defs>
        <marker id="buoy-up" viewBox="0 0 8 8" markerWidth="4" markerHeight="4" refX="7" refY="4" orient="auto">
          <path d="M0,0 L8,4 L0,8 z" fill="#3f9e8d" />
        </marker>
        <marker id="buoy-down" viewBox="0 0 8 8" markerWidth="4" markerHeight="4" refX="7" refY="4" orient="auto">
          <path d="M0,0 L8,4 L0,8 z" fill="#b3402a" />
        </marker>
      </defs>
      <ellipse cx="232" cy="251" rx="147" ry="12" fill="url(#contact)"/>
      <rect x="110" y="70" width="220" height="181" rx="10" fill="#ffffff33" stroke="#678192" strokeWidth="2"/>
      <rect x="115" y="110" width="210" height="136" rx="5" fill={liquid?"url(#oil)":"url(#ocean)"} opacity=".8"/>
      <ellipse cx="220" cy="110" rx="105" ry="7" fill="#fff7" stroke="#fff"/>
      <g style={{transform:`translateY(${objectY}px)`,transition:"transform .7s cubic-bezier(.25,.9,.4,1.12)"}}>
        <path d="M196 0l10 -7h48l-10 7Z" fill="#ffc099"/>
        <path d="M244 0l10 -7v42l-10 7Z" fill="#96381f"/>
        <rect x="196" width="48" height="42" rx="2" fill="url(#enamel)"/>
      </g>
      <rect x="115" y="110" width="210" height="136" fill={liquid?"#ffda4838":"#3cb1df42"}/>
      <path d="M115 110Q220 124 325 110M124 81V234M131 81V218M319 79V238" fill="none" stroke="#ffffffbb" strokeWidth="3"/>
      {Array.from({length:12},(_,i)=><path key={i} d={`M143 ${95+i*12}h${i%2?8:16}`} stroke="#385c6a"/>)}
      <g style={{transform:`translateY(${objectY}px)`,transition:"transform .7s cubic-bezier(.25,.9,.4,1.12)"}}>
      <line x1="220" y1={20} x2="220" y2={20 - upLen} stroke="#075a54" strokeWidth="3" markerEnd="url(#buoy-up)" />
      <line x1="220" y1={20} x2="220" y2={20 + downLen} stroke="#b3402a" strokeWidth="3" markerEnd="url(#buoy-down)" />
      <text x="246" y={20 - upLen} fontSize="13" fontWeight="800" fill="#064b4a">Fđ = {fmt(FA)} N</text>
      <text x="246" y={20 + downLen} fontSize="13" fontWeight="800" fill="#b3402a">P = {fmt(P)} N</text>
      </g>
      <text x="220" y="28" textAnchor="middle" fontSize="18" fontWeight="800" fill="#2f2a26">
        {float ? "Vật nổi ↑" : sink ? "Vật chìm ↓" : "Vật lơ lửng"}
      </text>
      <text x="220" y="276" textAnchor="middle" fontSize="12" fontWeight="700" fill="#6b6257">
        {liquid ? "Dầu" : "Nước"} · V = {fmt(V)} cm³
      </text>
    </Svg>
  );
}

function OhmLaw({ p }: { p: Params }) {
  const U = p.U ?? 6;
  const R = p.R ?? 3;
  const closed = (p.closed ?? 1) === 1;
  const I = closed ? U / R : 0;
  const reduce = useReducedMotion();
  return (
    <Svg>
      <rect x="32" y="18" width="376" height="210" rx="18" fill="#425765"/>
      <rect x="32" y="12" width="376" height="210" rx="18" fill="#f3f6f4" stroke="#93aab2"/>
      {[46,394].flatMap(x=>[26,208].map(y=><circle key={x+y} cx={x} cy={y} r="5" fill="url(#chrome)"/>))}
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M90 104V67H337V107" stroke="#aa371e" strokeWidth="8"/>
        <path d="M337 163V198H249M180 198H90V159" stroke="#253947" strokeWidth="8"/>
        <path d="M90 104V65H337V107M337 163V196H249M180 196H90V159" stroke="#ffffff6b" strokeWidth="2"/>
      </g>
      <rect x="72" y="90" width="36" height="88" rx="6" fill="#293845"/>
      <rect x="72" y="90" width="36" height="30" rx="5" fill="url(#brass)"/>
      <path d="M78 94v79" stroke="#fff5" strokeWidth="4"/>
      <text x="90" y="110" textAnchor="middle" fontWeight="bold">+</text>
      <text x="90" y="148" textAnchor="middle" fontSize="13" fill="white">{U} V</text>
      <text x="90" y="169" textAnchor="middle" fill="white">−</text>
      <rect x="160" y="54" width="110" height="26" rx="10" fill="url(#brass)"/>
      <path d="M180 54v26M250 54v26" stroke="#784223" strokeWidth="6"/>
      <text x="215" y="44" textAnchor="middle" fontWeight="700">R = {R} Ω</text>
      <circle cx="337" cy="135" r="39" fill="url(#chrome)"/>
      <circle cx="337" cy="135" r="33" fill="#fffdf1" stroke="#46555f" strokeWidth="3"/>
      {Array.from({length:13},(_,i)=><path key={i} d="M337 106v5" stroke="#273d48" transform={`rotate(${(i-6)*10} 337 140)`}/>)}
      <path d="M337 140v-27" stroke="#ba3120" strokeWidth="3" style={{transformOrigin:"337px 140px",transform:`rotate(${(I-6)*10}deg)`,transition:"transform .45s"}}/>
      <circle cx="337" cy="140" r="4" fill="#283e4c"/>
      <text x="337" y="157" fontSize="12" textAnchor="middle">A</text>
      <rect x="165" y="187" width="99" height="24" rx="6" fill="#97a6ab"/>
      <rect x="180" y="194" width="69" height="8" rx="4" fill="url(#brass)" style={{transformOrigin:"180px 198px",transform:closed?"none":"rotate(-32deg)",transition:"transform .2s"}}/>
      {[180,249].map(x=><circle key={x} cx={x} cy="198" r="7" fill="url(#chrome)"/>)}
      {closed && !reduce && <path className="charge-flow" d="M90 90V67H160M270 67H337V96M337 174V198H90V178" fill="none" stroke="#ffdf7b" strokeWidth="3" strokeLinecap="round" strokeDasharray="2 18" style={{animationDuration:`${1.1/(1+I)}s`}}/>}
      <text x="220" y="250" textAnchor="middle" fontSize="18" fontWeight="800" fill="#2f2a26">
        I = {fmt(I)} A
      </text>
    </Svg>
  );
}

function ConvexLens({ p }: { p: Params }) {
  const f = p.f ?? 10;
  const u = p.u ?? 30;
  const focal = u === f;
  const v = focal ? 0 : f*u/(u-f);
  const unit = 168/Math.max(f,u,Math.abs(v));
  const height = 68/Math.max(1,Math.abs(v/u));
  const x = 220-u*unit;
  const y = 140-height;
  const image = 220+v*unit;
  const tip = 140+height*v/u;
  const end = v>0 ? image : 392;
  return (
    <Svg>
      <rect x="12" y="16" width="416" height="228" rx="12" fill="#122b41"/>
      <path d="M18 140H422" stroke="#a2c2d0" strokeDasharray="6 4"/>
      <ellipse cx="220" cy="140" rx="12" ry="98" fill="url(#lens)" opacity=".85" stroke="white"/>
      {[-1,1].map(k=><g key={k}>
        <circle cx={220+k*f*unit} cy="140" r="3" fill="#ffd577"/>
        <text x={220+k*f*unit} y="157" fill="white" fontSize="12" textAnchor="middle">F</text>
      </g>)}
      <g stroke="#ffcc60" fill="none" strokeWidth="1.8" style={{filter:"drop-shadow(0 0 3px #ff9320)"}}>
        <path d={`M${x} ${y}H220L${end} ${y+height*(end-220)/(unit*f)}M${x} ${y}L${end} ${140+height*(end-220)/(unit*u)}`}/>
        {v<0 && <path d={`M220 ${y}L${image} ${tip}L220 140`} strokeDasharray="4 4"/>}
      </g>
      <path d={`M${x} 140V${y}`} stroke="#66edd5" strokeWidth="5"/>
      <circle cx={x} cy={y} r="4" fill="white"/>
      {!focal && <path d={`M${image} 140V${tip}`} stroke="#ff8f80" strokeWidth="4"/>}
      <text x="220" y="35" textAnchor="middle" fontSize="13" fill="white">
        {focal?"Tia ló song song":v>0?"Ảnh thật · ngược chiều":"Ảnh ảo · cùng chiều"}
      </text>
      <text x="220" y="265" textAnchor="middle" fontWeight="bold" fontSize="14">
        f = {f} cm · u = {u} cm · v = {focal?"∞":fmt(v)+" cm"}
      </text>
    </Svg>
  );
}

const IDENTITY_TILES: Record<number, string[]> = {
  0: ["a²", "ab", "ab", "b²"],
  1: ["a²", "−ab", "−ab", "b²"],
  2: ["a²", "−b²", "", ""],
  3: ["a³", "3a²b", "3ab²", "b³"],
  4: ["a³", "−3a²b", "3ab²", "−b³"],
  5: ["a³", "b³", "", ""],
  6: ["a³", "−b³", "", ""],
};

function Identities({ p }: { p: Params }) {
  const id = Math.max(0, Math.min(6, Math.round(p.id ?? 0)));
  const a = p.a ?? 3;
  const b = p.b ?? 2;
  const result = computeSimResult("identities", p);
  const tiles = IDENTITY_TILES[id] ?? IDENTITY_TILES[0];
  const colors = ["#f2c14e", "#e07a5f", "#3f9e8d", "#8e7cc3"];
  return (
    <Svg>
      <text x="220" y="42" textAnchor="middle" fontSize="16" fontWeight="800" fill="#2f2a26">
        {result.formula}
      </text>
      {tiles.map((tile, i) =>
        tile ? (
          <g key={i} transform={`translate(${95+(i%2)*126} ${70+Math.floor(i/2)*80})`}>
            <rect y="6" width="118" height="68" rx="8" fill={colors[i]}/>
            <rect y="6" width="118" height="68" rx="8" fill="#17263966"/>
            <rect width="118" height="68" rx="8" fill={colors[i]}/>
            <rect width="118" height="68" rx="8" fill="url(#lacquer)" stroke="#ffffffba"/>
            <text x="59" y="27" textAnchor="middle" fontSize="17" fontWeight="800" fill="#172639">{tile}</text>
            <text x="59" y="54" textAnchor="middle" fontSize="16" fontWeight="700" fill="#172639">
              {fmt([
                [a*a,a*b,a*b,b*b], [a*a,-a*b,-a*b,b*b], [a*a,-b*b],
                [a**3,3*a*a*b,3*a*b*b,b**3], [a**3,-3*a*a*b,3*a*b*b,-(b**3)],
                [a**3,b**3], [a**3,-(b**3)]
              ][id][i])}
            </text>
          </g>
        ) : null
      )}
      <text x="220" y="252" textAnchor="middle" fontSize="15" fontWeight="800" fill="#b3402a">
        a = {fmt(a)}, b = {fmt(b)} → {result.headline}
      </text>
    </Svg>
  );
}

function LinearEquation({ p }: { p: Params }) {
  const result = computeSimResult("linear-equation", p);
  const a = p.a ?? 1;
  return (
    <Svg>
      <text x="220" y="42" textAnchor="middle" fontWeight="bold">{result.formula}</text>
      <ellipse cx="225" cy="213" rx="94" ry="10" fill="url(#contact)"/>
      <rect x="165" y="198" width="110" height="14" rx="7" fill="url(#chrome)"/>
      <path d="M195 199L220 72L245 199Z" fill="url(#brass)"/>
      <g style={{transformOrigin:"220px 86px", transform:a===0 && p.b!==p.c ? `rotate(${p.b>p.c?-8:8}deg)`:"none",transition:"transform .5s"}}>
        <rect x="88" y="81" width="264" height="10" rx="5" fill="url(#chrome)"/>
        <circle cx="220" cy="86" r="9" fill="url(#brass)" stroke="#875631"/>
        {[104,336].map((x,i)=><g key={x} transform={`translate(${x} 86)`}>
          <path d="M-51 76L0 0L51 76" stroke="#755133" strokeWidth="2" fill="none"/>
          <path d="M-54 76Q0 124 54 76Z" fill="url(#brass)"/>
          <ellipse cy="76" rx="54" ry="5" fill="#a56b28"/>
          <rect x="-37" y="40" width="74" height="36" rx="5" fill="url(#enamel)"/>
          <text y="63" textAnchor="middle" fontWeight="bold" fontSize="13" fill="white">{i?fmt(p.c):`${a}x ${p.b<0?"−":"+"} ${Math.abs(p.b)}`}</text>
        </g>)}
      </g>
      <text x="220" y="240" textAnchor="middle" fontSize="20" fontWeight="800" fill="#b3402a">
        {result.headline}
      </text>
      <text x="220" y="266" textAnchor="middle" fontSize="12" fontWeight="700" fill="#6b6257">
        {result.details[1] ?? ""}
      </text>
    </Svg>
  );
}

function LinearFunction({ p }: { p: Params }) {
  const a = p.a ?? 1;
  const b = p.b ?? 0;
  const toX = (x: number) => 220 + x * 22;
  const toY = (y: number) => 140 - y * 11;
  const points: string[] = [];
  for (let x = -8; x <= 8; x += 0.5) {
    const y = a * x + b;
    if (y >= -10 && y <= 10) points.push(`${toX(x)},${toY(y)}`);
  }
  return (
    <Svg>
      <rect x="14" y="12" width="412" height="242" rx="10" fill="#ffffffb5" stroke="#87a4ae"/>
      {[-8, -4, 4, 8].map((x) => (
        <line key={`gx${x}`} x1={toX(x)} y1="20" x2={toX(x)} y2="260" stroke="#e4d9c4" strokeWidth="1" />
      ))}
      {[-8, -4, 4, 8].map((y) => (
        <line key={`gy${y}`} x1="20" y1={toY(y)} x2="420" y2={toY(y)} stroke="#e4d9c4" strokeWidth="1" />
      ))}
      <line x1="20" y1="140" x2="420" y2="140" stroke="var(--color-ink)" strokeWidth="2" />
      <line x1="220" y1="20" x2="220" y2="260" stroke="var(--color-ink)" strokeWidth="2" />
      <text x="414" y="132" fontSize="12" fontWeight="800" fill="#6b6257">x</text>
      <text x="228" y="28" fontSize="12" fontWeight="800" fill="#6b6257">y</text>
      <polyline style={{filter:"drop-shadow(0 3px 2px #80371b55)"}} points={points.join(" ")} fill="none" stroke="#b3402a" strokeWidth="4" strokeLinecap="round" />
      <circle cx={toX(0)} cy={toY(b)} r="5" fill="#3f9e8d" stroke="#fff" strokeWidth="2" />
      <text x={toX(0) + 12} y={toY(b) + (b > 7 || (b<=0 && b > -7) ? 18 : -12)} stroke="white" strokeWidth="4" paintOrder="stroke" fontSize="12" fontWeight="800" fill="#3f9e8d">(0; {fmt(b)})</text>
      <text x="220" y="275" textAnchor="middle" fontSize="14" fontWeight="800" fill="#2f2a26">
        y = {fmt(a)}x {b >= 0 ? "+" : "−"} {fmt(Math.abs(b))}
      </text>
    </Svg>
  );
}

function RightTriangle({ p }: { p: Params }) {
  const a = p.a ?? 3;
  const b = p.b ?? 4;
  const c = Math.sqrt(a * a + b * b);
  const scale = Math.min(150 / a, 230 / b);
  const ax = 90;
  const ay = 220;
  const bx = ax + b * scale;
  const by = ay;
  const cx = ax;
  const cy = ay - a * scale;
  const h = (a * b) / c;
  const footX = ax + ((b * a * a) / (c * c)) * scale;
  const footY = ay - ((a * b * b) / (c * c)) * scale;
  return (
    <Svg>
      <polygon points={`${ax},${ay} ${bx},${by} ${cx},${cy}`} fill="url(#brass)" stroke="#985724" strokeWidth="1.5" style={{filter:"drop-shadow(0 6px 0 #83431c) drop-shadow(2px 9px 5px #273d4844)"}} />
      <line x1={ax} y1={ay} x2={footX} y2={footY} stroke="#3f9e8d" strokeWidth="3" strokeDasharray="6 4" />
      <text textAnchor="end" x={ax - 8} y={(ay + cy) / 2} fontSize="15" fontWeight="800" fill="#b3402a">a = {fmt(a)}</text>
      <text x={(ax + bx) / 2} y={ay + 31} fontSize="15" fontWeight="800" fill="#b3402a">b = {fmt(b)}</text>
      <text x={(bx + cx) / 2 + 18} y={(by + cy) / 2 - 10} fontSize="15" fontWeight="800" fill="#2f2a26">c = {fmt(c)}</text>
      <text x="340" y="207" fontSize="12" fontWeight="800" fill="#3f9e8d">h = {fmt(h)}</text>
      <text x={ax - 38} y={ay + 16} fontSize="14" fontWeight="800" fill="#2f2a26">90°</text>
    </Svg>
  );
}

const STAGES: Record<SimType, (props: { p: Params }) => ReactElement> = {
  "force-motion": ForceMotion,
  buoyancy: Buoyancy,
  "ohm-law": OhmLaw,
  "convex-lens": ConvexLens,
  identities: Identities,
  "linear-equation": LinearEquation,
  "linear-function": LinearFunction,
  "right-triangle": RightTriangle,
};

interface SimStageProps {
  type: SimType;
  title: string;
  params: Params;
}

export function SimStage({ type, title, params }: SimStageProps) {
  const Stage = STAGES[type];
  const result = computeSimResult(type, params);
  return (
    <SimFrame title={title} subtitle={result.headline}>
      <Stage p={params} />
    </SimFrame>
  );
}
