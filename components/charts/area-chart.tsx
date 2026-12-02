"use client";

import { useId, useState } from "react";
import { cn } from "@/lib/cn";
import { formatCompact, formatCurrency } from "@/lib/format";

export function AreaChart({
  data,
  className,
}: {
  data: { label: string; value: number }[];
  className?: string;
}) {
  const gradientId = useId().replace(/:/g, "");
  const [hover, setHover] = useState<number | null>(null);

  const width = 640;
  const height = 240;
  const padding = { top: 20, right: 16, bottom: 32, left: 52 };
  const innerWidth = width - padding.left - padding.right;
  const innerHeight = height - padding.top - padding.bottom;
  const max = Math.max(...data.map((point) => point.value), 1);

  const x = (index: number) =>
    padding.left +
    (data.length <= 1 ? innerWidth / 2 : (index / (data.length - 1)) * innerWidth);
  const y = (value: number) =>
    padding.top + innerHeight - (value / max) * innerHeight;

  const linePath = data
    .map((point, index) => `${index === 0 ? "M" : "L"}${x(index)},${y(point.value)}`)
    .join(" ");
  const areaPath = `${linePath} L${x(data.length - 1)},${padding.top + innerHeight} L${x(0)},${padding.top + innerHeight} Z`;

  return (
    <div className={cn("relative w-full", className)}>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-auto w-full"
        role="img"
        aria-label="Evolución mensual de ingresos"
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="rgb(99 102 241)" stopOpacity="0.35" />
            <stop offset="100%" stopColor="rgb(99 102 241)" stopOpacity="0" />
          </linearGradient>
        </defs>

        {[0, 0.25, 0.5, 0.75, 1].map((fraction) => {
          const gridY = padding.top + innerHeight * (1 - fraction);
          return (
            <g key={fraction}>
              <line
                x1={padding.left}
                x2={width - padding.right}
                y1={gridY}
                y2={gridY}
                className="stroke-slate-200 dark:stroke-slate-800"
                strokeDasharray="4 4"
              />
              <text
                x={padding.left - 10}
                y={gridY + 4}
                textAnchor="end"
                className="fill-slate-400 text-[10px] dark:fill-slate-500"
              >
                {formatCompact(max * fraction)}
              </text>
            </g>
          );
        })}

        <path d={areaPath} fill={`url(#${gradientId})`} />
        <path
          d={linePath}
          fill="none"
          stroke="rgb(99 102 241)"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {data.map((point, index) => (
          <g key={`${point.label}-${index}`}>
            <circle
              cx={x(index)}
              cy={y(point.value)}
              r={hover === index ? 5.5 : 3.5}
              className="fill-indigo-600 stroke-white dark:stroke-slate-900"
              strokeWidth="2"
            />
            <rect
              x={x(index) - innerWidth / (data.length * 2)}
              y={padding.top}
              width={innerWidth / data.length}
              height={innerHeight}
              fill="transparent"
              onMouseEnter={() => setHover(index)}
              onMouseLeave={() => setHover(null)}
            />
            <text
              x={x(index)}
              y={height - 8}
              textAnchor="middle"
              className="fill-slate-400 text-[11px] dark:fill-slate-500"
            >
              {point.label}
            </text>
          </g>
        ))}
      </svg>

      {hover !== null ? (
        <div
          className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs shadow-lg dark:border-slate-700 dark:bg-slate-800"
          style={{
            left: `${(x(hover) / width) * 100}%`,
            top: `${(y(data[hover].value) / height) * 100}%`,
          }}
        >
          <p className="font-medium capitalize text-slate-500 dark:text-slate-400">
            {data[hover].label}
          </p>
          <p className="font-semibold text-slate-900 dark:text-slate-100">
            {formatCurrency(data[hover].value)}
          </p>
        </div>
      ) : null}
    </div>
  );
}
