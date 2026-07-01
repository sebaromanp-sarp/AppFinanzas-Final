"use client";

export default function MeterGauge({
  percent,
  label,
}: {
  percent: number; // 0-100+ (gastos / ingresos)
  label: string;
}) {
  const size = 200;
  const cx = size / 2;
  const cy = size / 2;
  const r = 80;
  const strokeWidth = 14;
  const arcDeg = 270;
  const rotate = 135; // centers the 90° gap at the bottom
  const circumference = 2 * Math.PI * r;
  const arcLength = (arcDeg / 360) * circumference;

  const clamped = Math.max(0, Math.min(percent, 100));
  const progressLength = (clamped / 100) * arcLength;

  const color = percent > 100 ? "var(--color-danger)" : percent > 80 ? "var(--color-warn)" : "var(--color-primary)";

  // Tick marks around the dial face (0, 25, 50, 75, 100)
  const ticks = [0, 25, 50, 75, 100].map((t) => {
    const angle = (arcDeg * (t / 100) - arcDeg / 2) * (Math.PI / 180);
    const x1 = cx + Math.sin(angle) * (r - strokeWidth / 2 - 4);
    const y1 = cy - Math.cos(angle) * (r - strokeWidth / 2 - 4);
    const x2 = cx + Math.sin(angle) * (r - strokeWidth / 2 - 10);
    const y2 = cy - Math.cos(angle) * (r - strokeWidth / 2 - 10);
    return { x1, y1, x2, y2, t };
  });

  return (
    <div className="flex flex-col items-center">
      <svg width={size} height={size * 0.78} viewBox={`0 0 ${size} ${size * 0.85}`}>
        <circle
          cx={cx}
          cy={cy}
          r={r}
          fill="none"
          stroke="var(--color-line)"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={`${arcLength} ${circumference - arcLength}`}
          transform={`rotate(${rotate} ${cx} ${cy})`}
        />
        <circle
          cx={cx}
          cy={cy}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={`${progressLength} ${circumference - progressLength}`}
          transform={`rotate(${rotate} ${cx} ${cy})`}
          className="transition-base"
          style={{ transitionDuration: "500ms" }}
        />
        {ticks.map((tick) => (
          <line
            key={tick.t}
            x1={tick.x1}
            y1={tick.y1}
            x2={tick.x2}
            y2={tick.y2}
            stroke="var(--color-ink-soft)"
            strokeWidth={1.5}
            opacity={0.4}
          />
        ))}
        <text
          x={cx}
          y={cy - 2}
          textAnchor="middle"
          className="font-display"
          style={{ fontSize: 30, fill: "var(--color-ink)" }}
        >
          {Math.round(percent)}%
        </text>
        <text
          x={cx}
          y={cy + 20}
          textAnchor="middle"
          style={{ fontSize: 11, fill: "var(--color-ink-soft)" }}
        >
          del ingreso usado
        </text>
      </svg>
      <p className="-mt-2 text-center text-xs text-ink-soft">{label}</p>
    </div>
  );
}
