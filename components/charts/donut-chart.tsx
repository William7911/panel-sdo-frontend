export function DonutChart({
  data,
  total,
  centerLabel = "clientes",
}: {
  data: { label: string; value: number; color: string }[];
  total?: number;
  centerLabel?: string;
}) {
  const size = 180;
  const radius = 68;
  const stroke = 18;
  const circumference = 2 * Math.PI * radius;
  const sum = total ?? data.reduce((acc, item) => acc + item.value, 0);
  const fractions = data.map((segment) =>
    sum === 0 ? 0 : segment.value / sum,
  );
  const offsets = fractions.map((_, index) =>
    fractions
      .slice(0, index)
      .reduce((acc, fraction) => acc + fraction * circumference, 0),
  );

  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row sm:justify-center">
      <div className="relative h-[180px] w-[180px] shrink-0">
        <svg viewBox={`0 0 ${size} ${size}`} className="h-full w-full -rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            strokeWidth={stroke}
            className="stroke-slate-100 dark:stroke-slate-800"
          />
          {data.map((segment, index) => {
            const dash = fractions[index] * circumference;
            return (
              <circle
                key={segment.label}
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke={segment.color}
                strokeWidth={stroke}
                strokeDasharray={`${dash} ${circumference - dash}`}
                strokeDashoffset={-offsets[index]}
                strokeLinecap="butt"
              />
            );
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-semibold text-slate-900 dark:text-slate-100">
            {sum}
          </span>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {centerLabel}
          </span>
        </div>
      </div>

      <ul className="w-full space-y-2 sm:w-auto">
        {data.map((segment) => (
          <li key={segment.label} className="flex items-center gap-2 text-sm">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: segment.color }}
            />
            <span className="flex-1 text-slate-600 dark:text-slate-300">
              {segment.label}
            </span>
            <span className="font-medium text-slate-900 dark:text-slate-100">
              {segment.value}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
