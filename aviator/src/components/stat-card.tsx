import type { ReactNode } from "react";

type StatCardProps = {
  label: string;
  value: string;
  change?: string;
  tone?: "positive" | "neutral" | "negative";
  icon?: ReactNode;
};

const toneStyles: Record<
  NonNullable<StatCardProps["tone"]>,
  string
> = {
  positive: "text-emerald-300",
  neutral: "text-slate-200",
  negative: "text-rose-300",
};

export function StatCard({
  label,
  value,
  change,
  tone = "neutral",
  icon,
}: StatCardProps) {
  return (
    <article className="glass-panel rounded-2xl border border-white/5 p-5 transition-transform duration-300 hover:-translate-y-1 hover:border-white/10">
      <div className="flex items-center gap-3 text-slate-300">
        {icon && (
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-slate-100">
            {icon}
          </span>
        )}
        <span className="text-sm uppercase tracking-wide text-slate-400">
          {label}
        </span>
      </div>
      <p className="mt-4 text-3xl font-semibold tracking-tight text-white">
        {value}
      </p>
      {change && (
        <p className={`mt-2 text-sm font-medium ${toneStyles[tone]}`}>
          {change}
        </p>
      )}
    </article>
  );
}
