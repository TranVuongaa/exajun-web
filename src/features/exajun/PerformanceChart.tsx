import { useId } from "react";
import { performance, type Period } from "./demo-data";
import s from "./ExajunDashboard.module.css";

export function PerformanceChart({ period }: { period: Period }) {
  const id = useId().replaceAll(":", "");
  const { efficiency, uptime, labels } = performance[period];
  const x = (index: number) => 54 + index * (385 / 18);
  const y = (value: number) => 167 - value * 1.07;
  const points = (values: number[]) =>
    values.map((value, i) => `${x(i)},${y(value)}`).join(" ");
  return (
    <svg
      className={s.chart}
      viewBox="0 0 455 200"
      role="img"
      aria-label={`${period} performance: efficiency and uptime. Highlighted value 98.2 percent. Sample data.`}
    >
      <defs>
        <linearGradient id={`${id}-area`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--chart-red)" stopOpacity=".3" />
          <stop offset="100%" stopColor="var(--chart-red)" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${id}-label`} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="var(--metal-light)" />
          <stop offset="100%" stopColor="var(--surface)" />
        </linearGradient>
      </defs>
      <circle cx="42" cy="24" r="4.5" fill="var(--foreground)" />
      <text x="53" y="28">
        Efficiency
      </text>
      <circle cx="126" cy="24" r="4.5" fill="var(--chart-red)" />
      <text x="137" y="28">
        Uptime
      </text>
      {[0, 25, 50, 75, 100].map((value) => (
        <g key={value}>
          <line
            x1="54"
            y1={y(value)}
            x2="439"
            y2={y(value)}
            className={s.chartGrid}
          />
          <text x="34" y={y(value) + 4} textAnchor="end">
            {value}%
          </text>
        </g>
      ))}
      {Array.from({ length: 19 }, (_, i) => (
        <line
          key={i}
          x1={x(i)}
          y1="60"
          x2={x(i)}
          y2="167"
          className={s.chartGrid}
        />
      ))}
      <polygon
        points={`54,167 ${points(uptime)} 439,167`}
        fill={`url(#${id}-area)`}
      />
      <polyline
        points={points(efficiency)}
        fill="none"
        stroke="var(--foreground)"
        strokeWidth="1.5"
      />
      <polyline
        points={points(uptime)}
        fill="none"
        stroke="var(--chart-red)"
        strokeWidth="1.6"
      />
      {efficiency.map((value, i) => (
        <circle
          key={i}
          cx={x(i)}
          cy={y(value)}
          r="2.4"
          fill="var(--foreground)"
        />
      ))}
      {uptime.map((value, i) => (
        <circle
          key={i}
          cx={x(i)}
          cy={y(value)}
          r="2.5"
          fill="var(--chart-red)"
        />
      ))}
      <circle
        cx={x(12)}
        cy={y(98.2)}
        r="9"
        fill="var(--chart-red)"
        opacity=".17"
      />
      <circle
        cx={x(12)}
        cy={y(98.2)}
        r="5"
        fill="var(--foreground)"
        stroke="var(--chart-red)"
        strokeWidth="2"
      />
      <rect
        x={x(12) - 31}
        y="13"
        width="63"
        height="27"
        rx="5"
        fill={`url(#${id}-label)`}
        stroke="var(--metal-light)"
      />
      <path d={`M${x(12) - 4} 40 l4 5 4-5`} fill="var(--metal-light)" />
      <text x={x(12)} y="33" textAnchor="middle" className={s.chartCallout}>
        98.2%
      </text>
      {labels.map((label, i) => (
        <text
          key={label}
          x={54 + i * 72}
          y="188"
          textAnchor={i === 0 ? "start" : "middle"}
        >
          {label}
        </text>
      ))}
    </svg>
  );
}
