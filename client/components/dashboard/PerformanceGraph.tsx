import { useState } from "react";
import { LineChart } from "lucide-react";

interface PerformanceData {
  label: string;
  demoValue: number;
  actualValue: number;
}

interface PerformanceGraphProps {
  data: PerformanceData[];
  selectedPeriod: string;
  onPeriodChange: (period: string) => void;
}

export function PerformanceGraph({ data, selectedPeriod, onPeriodChange }: PerformanceGraphProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const periods = ["1D", "1W", "1M", "3M", "6M", "1Y", "ALL"];
  const maxValue = Math.max(...data.map((d) => Math.max(d.demoValue, d.actualValue)));
  const minValue = Math.min(...data.map((d) => Math.min(d.demoValue, d.actualValue)));
  const range = maxValue - minValue;
  const padding = range * 0.1;

  const height = 400;
  const width = 100;
  const chartPadding = 60;

  const points = data.map((d, i) => {
    const x = (i / (data.length - 1)) * (width - 2 * chartPadding / 100) + chartPadding / 100;
    const demoY = ((d.demoValue - minValue + padding) / (range + padding * 2)) * (height - 2 * chartPadding / 100);
    const actualY =
      ((d.actualValue - minValue + padding) / (range + padding * 2)) * (height - 2 * chartPadding / 100);

    return { x, demoY, actualY, ...d };
  });

  // Create SVG paths
  const demoPath = `M ${points
    .map((p) => `${p.x * 4.8},${height - p.demoY * 1.2}`)
    .join(" L ")}`;

  const actualPath = `M ${points
    .map((p) => `${p.x * 4.8},${height - p.actualY * 1.2}`)
    .join(" L ")}`;

  const hoveredData = hoveredIndex !== null ? points[hoveredIndex] : null;
  const demoValue = hoveredData?.demoValue || data[data.length - 1]?.demoValue;
  const actualValue = hoveredData?.actualValue || data[data.length - 1]?.actualValue;
  const difference = actualValue - demoValue;

  return (
    <div className="space-y-6">
      {/* Header with Period Selector */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-2xl font-bold text-foreground mb-1">Portfolio Performance</h3>
          <p className="text-sm text-muted-foreground">Track your growth over time</p>
        </div>

        {/* Period Tabs */}
        <div className="flex gap-2 p-1 rounded-xl bg-[#0d1117]/60 border border-accent-green/15 justify-start items-start">
          {periods.map((period) => (
            <button
              key={period}
              onClick={() => onPeriodChange(period)}
              className={`px-3 py-2 rounded-lg text-xs font-semibold transition-all duration-200 ${
                selectedPeriod === period
                  ? "bg-gradient-to-r from-accent-green to-[#4ade80] text-background shadow-lg shadow-accent-green/40"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {period}
            </button>
          ))}
        </div>
      </div>

      {/* Chart Container */}
      <div className="relative p-6 bg-[#1a1f2e]/40 border border-accent-green/10 rounded-2xl">
        {/* Value Display */}
        <div className="absolute top-6 right-6 space-y-4 text-sm z-10">
          <div>
            <p className="text-muted-foreground mb-1">Demo Portfolio</p>
            <p className="text-lg font-bold text-yellow-500">₹{demoValue.toLocaleString()}</p>
          </div>
          <div>
            <p className="text-muted-foreground mb-1">Actual Portfolio</p>
            <p className="text-lg font-bold text-accent-green">₹{actualValue.toLocaleString()}</p>
          </div>
          {difference !== 0 && (
            <div className="pt-2 border-t border-accent-green/20">
              <p className={`text-sm font-semibold ${difference > 0 ? "text-accent-green" : "text-red-500"}`}>
                {difference > 0 ? "+" : ""}₹{Math.abs(difference).toLocaleString()}
              </p>
              <p className="text-xs text-muted-foreground">Outperforming</p>
            </div>
          )}
        </div>

        {/* SVG Chart */}
        <svg
          viewBox={`0 0 ${width * 5} ${height}`}
          className="w-full h-96"
          onMouseMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const x = ((e.clientX - rect.left) / rect.width) * (width * 5);
            const index = Math.round((x / (width * 5)) * (points.length - 1));
            if (index >= 0 && index < points.length) {
              setHoveredIndex(index);
            }
          }}
          onMouseLeave={() => setHoveredIndex(null)}
        >
          <defs>
            <linearGradient id="demoGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="rgba(251, 191, 36, 0.4)" />
              <stop offset="100%" stopColor="rgba(251, 191, 36, 0)" />
            </linearGradient>
            <linearGradient id="actualGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="rgba(111, 255, 155, 0.4)" />
              <stop offset="100%" stopColor="rgba(111, 255, 155, 0)" />
            </linearGradient>
          </defs>

          {/* Grid Lines */}
          {[...Array(5)].map((_, i) => (
            <line
              key={`hgrid-${i}`}
              x1="0"
              y1={(height / 4) * i}
              x2={width * 5}
              y2={(height / 4) * i}
              stroke="rgba(111, 255, 155, 0.08)"
              strokeDasharray="4"
            />
          ))}

          {/* Demo Portfolio Line */}
          <path d={demoPath} stroke="#fbbf24" strokeWidth="3" fill="none" />

          {/* Actual Portfolio Line */}
          <path d={actualPath} stroke="#6fff9b" strokeWidth="3" fill="none" />

          {/* Hover Indicator */}
          {hoveredIndex !== null && (
            <>
              <line
                x1={points[hoveredIndex].x * 4.8}
                y1="0"
                x2={points[hoveredIndex].x * 4.8}
                y2={height}
                stroke="rgba(255, 255, 255, 0.2)"
                strokeWidth="1"
              />
              <circle
                cx={points[hoveredIndex].x * 4.8}
                cy={height - points[hoveredIndex].demoY * 1.2}
                r="5"
                fill="#fbbf24"
              />
              <circle
                cx={points[hoveredIndex].x * 4.8}
                cy={height - points[hoveredIndex].actualY * 1.2}
                r="5"
                fill="#6fff9b"
              />
            </>
          )}
        </svg>

        {/* Legend */}
        <div className="flex items-center justify-center gap-8 mt-6 pt-6 border-t border-accent-green/10">
          <div className="flex items-center gap-2">
            <div className="w-6 h-1 rounded-full bg-yellow-500" />
            <span className="text-sm text-foreground font-medium">Demo Portfolio</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-6 h-1 rounded-full bg-accent-green" />
            <span className="text-sm text-foreground font-medium">Actual Portfolio</span>
          </div>
        </div>
      </div>
    </div>
  );
}
