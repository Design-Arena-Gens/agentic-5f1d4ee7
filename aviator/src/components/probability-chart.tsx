import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type ProbabilityChartProps = {
  data: {
    label: string;
    probability: number;
    midPoint: number;
  }[];
};

export function ProbabilityChart({ data }: ProbabilityChartProps) {
  return (
    <div className="glass-panel h-80 w-full rounded-3xl border border-white/5 p-6 text-white">
      <h3 className="text-lg font-semibold tracking-tight text-white/90">
        Next-round distribution forecast
      </h3>
      <p className="mb-4 mt-1 text-sm text-slate-400">
        Simulated outcomes across 2,500 Monte Carlo runs
      </p>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data}>
          <defs>
            <linearGradient id="colorProbability" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.85} />
              <stop offset="95%" stopColor="#22d3ee" stopOpacity={0.1} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.2)" />
          <XAxis
            dataKey="label"
            tick={{ fill: "#CBD5F5", fontSize: 12 }}
            tickMargin={12}
          />
          <YAxis
            tickFormatter={(value) => `${(value * 100).toFixed(0)}%`}
            tick={{ fill: "#CBD5F5", fontSize: 12 }}
            tickMargin={12}
          />
          <Tooltip
            content={({ payload }) => {
              if (!payload || payload.length === 0) return null;
              const item = payload[0].payload;
              return (
                <div className="rounded-xl border border-white/10 bg-slate-900/90 px-4 py-3 text-sm text-slate-200 shadow-lg backdrop-blur">
                  <p className="font-semibold text-cyan-300">{item.label}</p>
                  <p className="mt-1">
                    Probability: <span>{(item.probability * 100).toFixed(1)}%</span>
                  </p>
                  <p className="mt-1">
                    Expected value: <span>{item.midPoint.toFixed(2)}×</span>
                  </p>
                </div>
              );
            }}
          />
          <Area
            type="monotone"
            dataKey="probability"
            stroke="#06b6d4"
            strokeWidth={3}
            fill="url(#colorProbability)"
            fillOpacity={1}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
