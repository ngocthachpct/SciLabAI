"use client";


interface PourAnimationProps {
  /** HEX of the liquid being poured (used for stream + bottle content) */
  color: string;
  /** Bottle label color by reagent group */
  labelColor: string;
  /** Chemical formula shown on the label */
  formula: string;
  /** Side of the beaker the bottle comes from */
  side: "left" | "right";
  /** True while this reagent is being poured */
  level?: number;
  pouring: boolean;
}


export function PourAnimation({ color, labelColor, formula, side, pouring, level = 50 }: PourAnimationProps) {
  return (
    <div aria-hidden className="pour-source" data-side={side} data-active={pouring}>
      <div className="pour-bottle" style={{backgroundColor:color}}>
        <b style={{backgroundColor:labelColor}}>{formula}</b>
      </div>
      <div className="pour-jet" style={{backgroundColor:color,height: 205 - 1.46 * level}} />
    </div>
  );
}
