import useElementSize from "~/utils/useElementSize";

import $styles from "./LineChart.module.css";

export interface LineSeries {
  name: string;
  color: string;
  values: number[];
}

interface LineChartProps {
  labels: string[];
  series: LineSeries[];
  yMax?: number;
  yStep?: number;
}

const PAD = { l: 34, r: 14, t: 10, b: 28 };
const INSET = 12;

type Pt = { x: number; y: number };

function smoothPath(pts: Pt[]) {
  let d = `M${pts[0].x},${pts[0].y}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    d += ` C${p1.x + (p2.x - p0.x) / 6},${p1.y + (p2.y - p0.y) / 6} ${p2.x - (p3.x - p1.x) / 6},${p2.y - (p3.y - p1.y) / 6} ${p2.x},${p2.y}`;
  }
  return d;
}

export default function LineChart({
  labels,
  series,
  yMax = 25,
  yStep = 5,
}: LineChartProps) {
  const { ref, width: W, height: H } = useElementSize<HTMLDivElement>();

  const innerW = W - PAD.l - PAD.r;
  const innerH = H - PAD.t - PAD.b;
  const x = (i: number) =>
    PAD.l + INSET + (i * (innerW - INSET * 2)) / (labels.length - 1);
  const y = (v: number) => PAD.t + innerH - (v / yMax) * innerH;
  const ticks = Array.from({ length: yMax / yStep + 1 }, (_, i) => i * yStep);

  return (
    <div className={$styles.wrapper}>
      <ul className={$styles.legend}>
        {series.map((s) => (
          <li key={s.name} className={$styles.legendItem}>
            <span className={$styles.dot} style={{ background: s.color }} />
            {s.name}
          </li>
        ))}
      </ul>

      <div ref={ref} className={$styles.area}>
        {W > 0 && H > 0 && (
          <svg
            width={W}
            height={H}
            viewBox={`0 0 ${W} ${H}`}
            className={$styles.svg}
            role="img"
            aria-label="Evolução mensal"
          >
            {ticks.map((t) => (
              <g key={t}>
                <line
                  x1={PAD.l}
                  x2={W - PAD.r}
                  y1={y(t)}
                  y2={y(t)}
                  className={$styles.grid}
                />
                <text
                  x={PAD.l - 8}
                  y={y(t) + 4}
                  textAnchor="end"
                  className={$styles.tick}
                >
                  {t}
                </text>
              </g>
            ))}

            {labels.map((l, i) => (
              <text
                key={l}
                x={x(i)}
                y={H - 8}
                textAnchor="middle"
                className={$styles.tick}
              >
                {l}
              </text>
            ))}

            {series.map((s) => {
              const pts = s.values.map((v, i) => ({ x: x(i), y: y(v) }));
              return (
                <g key={s.name}>
                  <path
                    d={smoothPath(pts)}
                    className={$styles.line}
                    style={{ stroke: s.color }}
                  />
                  {pts.map((p, i) => (
                    <circle
                      key={i}
                      cx={p.x}
                      cy={p.y}
                      r={3.5}
                      style={{ fill: s.color }}
                    />
                  ))}
                </g>
              );
            })}
          </svg>
        )}
      </div>
    </div>
  );
}
