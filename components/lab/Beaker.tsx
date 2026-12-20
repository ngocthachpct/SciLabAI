"use client";

import "./glass.css";

export interface BeakerProps {
  liquidColor: string;
  /** 0–100 */
  liquidLevel: number;
  hasGas: boolean;
  gasColor?: string | null;
  hasPrecipitate: boolean;
  precipitateColor?: string | null;
  heat: "normal" | "exothermic" | "endothermic";
  /** Solid metal thrown into the beaker */
  solidPiece?: { color: string } | null;
}


export function Beaker({
  liquidColor, liquidLevel, hasGas, gasColor, hasPrecipitate,
  precipitateColor, heat, solidPiece,
}: BeakerProps) {
  const depth = Math.max(0, Math.min(1, liquidLevel / 100)) * 146;
  const sediment = precipitateColor ?? "#94a3b8";
  return (
    <div className="vessel" data-heat={heat} aria-hidden>
      <div className="glass-base" />
      <div className="glass-wall">
        <div className="solution" style={{height:depth, backgroundColor:liquidColor, opacity:depth ? 1 : 0}}>
          <div className="meniscus" key={depth}>
            <i />
          </div>
          {hasGas && Array.from({length:26}, (_,i) => (
            <div key={i} className="gas-column" style={{
              left: (6+i*37%87)+"%", animationDuration: (1.6+i%7*.23)+"s",
              animationDelay: (-i*.47)+"s", ["--rest" as string]: (i*13%86)+"%"
            }}>
              <i style={{width:4+i%8, color:gasColor || "#fff"}}/>
            </div>
          ))}
          {hasPrecipitate && <>
            {Array.from({length:36}, (_,i) => (
              <div key={i} className="floc" style={{
                left:(4+i*29%90)+"%", top:(i*17%65)+"%",
                animationDelay:(i%9*.12)+"s"
              }}>
                <i style={{width:3+i%6, background:sediment}} />
              </div>
            ))}
            <div className="sediment" style={{backgroundColor:sediment}} />
          </>}
        </div>
        {solidPiece && <div className="metal-chip" style={{backgroundColor:solidPiece.color}} />}
        <div className="glass-glint" />
        <div className="graduations">
          {Array.from({length: 11}, (_,i) => <i key={i} />)}
        </div>
      </div>
      <div className="glass-rim"/>
    </div>
  );
}
