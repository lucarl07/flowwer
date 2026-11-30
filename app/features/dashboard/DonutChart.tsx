import $styles from "./DonutChart.module.css";

export interface DonutSlice {
  name: string;
  value: number;
  color: string;
}

interface DonutChartProps {
  data: DonutSlice[];
}

const W = 270;
const H = 230;
const CX = W / 2;
const CY = H / 2;
const R = 52;
const STROKE = 30;
const LABEL_R = R + STROKE / 2 + 8;
const CIRC = 2 * Math.PI * R;

const formatPercent = (n: number) =>
  `${n.toLocaleString("pt-BR", { maximumFractionDigits: 1 })}%`;

export default function DonutChart({ data }: DonutChartProps) {
  const total = data.reduce((sum, d) => sum + d.value, 0);
  let acc = 0;

  const slices = data.map((d) => {
    const frac = d.value / total;
    const start = acc;
    acc += frac;
    return { ...d, frac, start };
  });

  return (
    <div className={$styles.box}>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className={$styles.svg}
        role="img"
        aria-label="Gastos por categoria"
      >
        <g transform={`rotate(-90 ${CX} ${CY})`}>
          {slices.map((s) => (
            <circle
              key={s.name}
              cx={CX}
              cy={CY}
              r={R}
              fill="none"
              strokeWidth={STROKE}
              style={{ stroke: s.color }}
              strokeDasharray={`${s.frac * CIRC} ${CIRC}`}
              strokeDashoffset={-s.start * CIRC}
            />
          ))}
        </g>

        {slices.map((s) => {
          const angle = (s.start + s.frac / 2) * 2 * Math.PI; // 0 = topo, sentido horário
          const sin = Math.sin(angle);
          const cos = Math.cos(angle);
          const anchor = sin > 0.35 ? "start" : sin < -0.35 ? "end" : "middle";
          let ly = CY - cos * LABEL_R;
          if (anchor === "middle")
            ly += cos > 0 ? -12 : 6; // rótulos de duas linhas acima/abaixo do anel
          else ly -= 2;
          const lx = CX + sin * LABEL_R;

          return (
            <text
              key={s.name}
              x={lx}
              y={ly}
              textAnchor={anchor}
              className={$styles.label}
            >
              <tspan x={lx}>{s.name}</tspan>
              <tspan x={lx} dy="1.15em">
                {formatPercent(s.frac * 100)}
              </tspan>
            </text>
          );
        })}
      </svg>
    </div>
  );
}
