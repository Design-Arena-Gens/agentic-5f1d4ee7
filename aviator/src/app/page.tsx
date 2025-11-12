"use client";

import { useMemo, useState } from "react";
import {
  AlertTriangle,
  Brain,
  Gauge,
  LineChart,
  Sparkles,
} from "lucide-react";

import { ProbabilityChart } from "@/components/probability-chart";
import { StatCard } from "@/components/stat-card";
import {
  calculateMomentum,
  simulateFlights,
  streakFrequency,
} from "@/lib/prediction";

const defaultHistory = [
  1.18, 1.46, 2.15, 1.72, 4.28, 9.9, 1.1, 1.26, 2.91, 5.87, 1.34, 1.41, 3.5,
  12.6, 1.9, 2.2, 9.4, 1.05, 1.6, 2.8, 14.3, 1.12, 1.47,
];

const defaultInput = defaultHistory.join(" ");

function parseHistory(value: string) {
  return value
    .split(/[\s,|]+/)
    .map((token) => parseFloat(token))
    .filter((num) => Number.isFinite(num) && num > 0);
}

function formatPercent(value: number, digits = 0) {
  return `${(value * 100).toFixed(digits)}%`;
}

export default function Home() {
  const [historyInput, setHistoryInput] = useState(defaultInput);
  const [snapshotMultiplier, setSnapshotMultiplier] = useState("");
  const [riskSlider, setRiskSlider] = useState(40);

  const history = useMemo(
    () => parseHistory(historyInput),
    [historyInput]
  );

  const simulation = useMemo(
    () => simulateFlights(history, 2500, riskSlider / 100),
    [history, riskSlider]
  );

  const momentum = useMemo(
    () => calculateMomentum(history),
    [history]
  );

  const streakRisk = useMemo(
    () => streakFrequency(history),
    [history]
  );

  const topBucket = useMemo(() => {
    return simulation.distribution.reduce(
      (best, current) =>
        current.probability > best.probability ? current : best,
      simulation.distribution[0] ?? { label: "—", probability: 0, midPoint: 0 }
    );
  }, [simulation.distribution]);

  const strategyInsights = useMemo(() => {
    const lines: string[] = [];

    if (simulation.burstProbability > 0.42) {
      lines.push(
        "Reduce exposure above 1.5× — nearly half of simulated runs crash before that point."
      );
    } else if (simulation.burstProbability < 0.25) {
      lines.push(
        "Favour mid-tier multipliers; sub-1.5× busts are comparatively rare in this window."
      );
    }

    if (simulation.tailRisk > 0.08) {
      lines.push(
        "Size a small moonshot allocation: tail events above 10× appear more frequently than baseline."
      );
    } else {
      lines.push(
        "Focus on consistent gains — high-multiple hits >10× remain statistically scarce."
      );
    }

    if (momentum > 0.12) {
      lines.push(
        "Recent momentum leans bullish; consider staggering exits to capture extended climbs."
      );
    } else if (momentum < -0.12) {
      lines.push(
        "Downward momentum detected; tighten auto cash-out or skip a round to reset variance."
      );
    }

    if (riskSlider > 60) {
      lines.push(
        "Aggressive stance active — expect deeper drawdowns. Keep dry powder to reload after streaks."
      );
    } else if (riskSlider < 25) {
      lines.push(
        "Capital preservation mode — lock-in early and prioritise streak recovery over outlier hunting."
      );
    }

    return lines.slice(0, 4);
  }, [simulation.burstProbability, simulation.tailRisk, momentum, riskSlider]);

  const lastTwelve = useMemo(
    () => history.slice(-12).reverse(),
    [history]
  );

  const handleSnapshotAdd = () => {
    const parsed = parseFloat(snapshotMultiplier);
    if (!Number.isFinite(parsed) || parsed <= 0) return;

    const next = `${historyInput.trim()} ${parsed}`;
    setHistoryInput(next.trim());
    setSnapshotMultiplier("");
  };

  const riskLabels = ["Defensive", "Balanced", "Progressive", "Aggressive"];
  const riskLabel =
    riskSlider < 25
      ? riskLabels[0]
      : riskSlider < 50
        ? riskLabels[1]
        : riskSlider < 75
          ? riskLabels[2]
          : riskLabels[3];

  return (
    <main className="relative min-h-screen overflow-hidden bg-[radial-gradient(circle_at_top,_#1e293b,_#020617_70%)] pb-24 text-white">
      <div className="absolute inset-0 -z-10 bg-[url('/grid.svg')] opacity-20 mix-blend-soft-light" />
      <div className="mx-auto flex max-w-6xl flex-col gap-10 px-6 pt-16 md:px-10">
        <header className="rounded-3xl border border-cyan-200/10 bg-gradient-to-br from-slate-900/70 via-slate-900/50 to-slate-950/70 p-10 shadow-2xl shadow-cyan-500/5 backdrop-blur">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full border border-cyan-400/40 bg-cyan-500/10 px-4 py-1 text-xs font-semibold uppercase tracking-widest text-cyan-200/90">
                Flight path intelligence
              </p>
              <h1 className="mt-4 text-4xl font-semibold tracking-tight text-slate-50 sm:text-5xl">
                Aviator Prediction Command Center
              </h1>
              <p className="mt-3 max-w-xl text-base leading-relaxed text-slate-300">
                Analyse your recent round history, simulate 2,500 next-flight
                pathways, and adapt your cash-out strategy with probabilistic
                guardrails. Everything updates live as you tune risk exposure.
              </p>
            </div>
            <div className="glass-panel relative flex w-full max-w-xs flex-col gap-4 overflow-hidden rounded-2xl border border-white/10 p-6">
              <span className="text-xs uppercase tracking-[0.35em] text-slate-400">
                Next focus zone
              </span>
              <h2 className="text-3xl font-semibold text-cyan-200">
                {topBucket.label}
              </h2>
              <p className="text-sm text-slate-300">
                Likelihood {formatPercent(topBucket.probability, 1)}
              </p>
              <p className="rounded-xl border border-cyan-400/20 bg-cyan-500/10 px-4 py-2 text-sm text-cyan-100">
                Recommended auto cash-out:{" "}
                <span className="text-lg font-semibold text-white">
                  {simulation.recommendedCashout.toFixed(2)}×
                </span>
              </p>
            </div>
          </div>
        </header>

        <section className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Expected value"
            value={`${simulation.expectedValue.toFixed(2)}×`}
            change={`Median ${simulation.median.toFixed(2)}×`}
            tone="positive"
            icon={<LineChart className="h-5 w-5" />}
          />
          <StatCard
            label="Bust risk ≤ 1.5×"
            value={formatPercent(simulation.burstProbability, 1)}
            change={`Tail chance >10× ${formatPercent(simulation.tailRisk, 1)}`}
            tone="negative"
            icon={<AlertTriangle className="h-5 w-5" />}
          />
          <StatCard
            label="Momentum"
            value={`${(momentum * 100).toFixed(1)} pts`}
            change={`Volatility ${formatPercent(Math.min(0.95, Math.abs(momentum) + simulation.confidence / 10), 1)}`}
            tone={momentum >= 0 ? "positive" : "negative"}
            icon={<Gauge className="h-5 w-5" />}
          />
          <StatCard
            label="Confidence"
            value={formatPercent(simulation.confidence, 0)}
            change={`Longest low streak ${Math.round(
              streakRisk * Math.max(3, history.length)
            )} rounds`}
            tone="neutral"
            icon={<Brain className="h-5 w-5" />}
          />
        </section>

        <section className="grid gap-8 xl:grid-cols-[1.4fr_1fr]">
          <ProbabilityChart data={simulation.distribution} />
          <div className="glass-panel flex h-full flex-col gap-6 rounded-3xl border border-white/10 p-6">
            <h3 className="text-lg font-semibold text-white/90">
              Risk posture
            </h3>
            <div>
              <div className="flex items-center justify-between text-xs uppercase tracking-[0.3em] text-slate-400">
                <span>Capital shield</span>
                <span>Moonshot</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={riskSlider}
                onChange={(event) => setRiskSlider(Number(event.target.value))}
                className="mt-3 h-2 w-full cursor-pointer appearance-none rounded-full bg-white/10 accent-cyan-300"
              />
              <p className="mt-3 text-sm text-slate-300">
                {riskLabel} profile • {riskSlider}%
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Adjust to reflect how much variance you&apos;re willing to absorb on
                the next round. We reshape the Monte Carlo quantiles in real
                time.
              </p>
            </div>
            <div className="rounded-2xl border border-cyan-500/20 bg-cyan-500/10 p-4">
              <h4 className="flex items-center gap-2 text-sm font-semibold text-cyan-200">
                <Sparkles className="h-4 w-4" />
                Strategy cues
              </h4>
              <ul className="mt-3 space-y-3 text-sm text-slate-200">
                {strategyInsights.map((line) => (
                  <li key={line} className="flex gap-2">
                    <span className="mt-1 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-cyan-300" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className="grid gap-8 lg:grid-cols-[1.45fr_1fr]">
          <div className="glass-panel rounded-3xl border border-white/10 p-6">
            <h3 className="text-lg font-semibold text-white/90">
              Flight history input
            </h3>
            <p className="mt-2 text-sm text-slate-400">
              Paste multipliers separated by spaces or commas. We automatically
              cleanse invalid values and prioritise the latest rounds when
              generating the forecast.
            </p>
            <textarea
              value={historyInput}
              onChange={(event) => setHistoryInput(event.target.value)}
              rows={6}
              className="mt-4 w-full rounded-2xl border border-white/10 bg-slate-900/60 px-4 py-3 text-sm text-slate-200 outline-none focus:border-cyan-400/60 focus:ring-2 focus:ring-cyan-400/30"
              placeholder="Example: 1.24 1.63 2.1 7.5 1.12 ..."
            />
            <div className="mt-4 flex flex-col gap-3 md:flex-row md:items-center">
              <div className="flex flex-1 items-center gap-2 rounded-2xl border border-white/10 bg-slate-900/60 px-3 py-2">
                <input
                  value={snapshotMultiplier}
                  onChange={(event) => setSnapshotMultiplier(event.target.value)}
                  type="number"
                  min={1}
                  step={0.01}
                  className="w-full bg-transparent text-sm text-slate-200 outline-none"
                  placeholder="Add latest multiplier"
                />
                <button
                  type="button"
                  onClick={handleSnapshotAdd}
                  className="rounded-xl bg-cyan-500/80 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400"
                >
                  Append
                </button>
              </div>
              <div className="flex gap-2 text-xs text-slate-400">
                <button
                  type="button"
                  onClick={() =>
                    setHistoryInput(
                      "1.16 1.42 1.71 2.14 2.83 3.05 4.9 7.6 1.08 1.27 2.49 6.2"
                    )
                  }
                  className="rounded-xl border border-white/10 px-3 py-2 transition hover:border-cyan-400/50 hover:text-cyan-200"
                >
                  Stable sample
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setHistoryInput(
                      "1.08 1.11 15.4 1.02 1.18 1.25 9.8 12.7 1.06 1.19 2.42 18.9"
                    )
                  }
                  className="rounded-xl border border-white/10 px-3 py-2 transition hover:border-cyan-400/50 hover:text-cyan-200"
                >
                  Volatile sample
                </button>
              </div>
            </div>
            <p className="mt-6 text-xs text-slate-500">
              Disclaimer: This simulator uses heuristic modelling and Monte
              Carlo experiments on your inputs. It does not guarantee actual
              game outcomes — always play within your limits.
            </p>
          </div>

          <div className="glass-panel rounded-3xl border border-white/10 p-6">
            <h3 className="text-lg font-semibold text-white/90">
              Latest streak overview
            </h3>
            <p className="mt-2 text-sm text-slate-400">
              Last {lastTwelve.length} rounds (newest first). Use this to spot
              compression or breakout patterns before committing your next
              stake.
            </p>
            <div className="mt-4 grid grid-cols-3 gap-3 text-sm text-slate-200">
              {lastTwelve.map((value, index) => (
                <div
                  key={`${value}-${index}`}
                  className={`flex flex-col items-center rounded-xl border px-3 py-2 ${
                    value <= 1.5
                      ? "border-rose-400/30 bg-rose-500/10 text-rose-200"
                      : value >= 5
                        ? "border-emerald-400/30 bg-emerald-500/10 text-emerald-200"
                        : "border-white/10 bg-slate-900/60"
                  }`}
                >
                  <span className="text-xs text-slate-400">#{index + 1}</span>
                  <span className="text-lg font-semibold">
                    {value.toFixed(2)}×
                  </span>
                </div>
              ))}
            </div>
            <p className="mt-4 text-xs text-slate-400">
              Longest low streak ratio: {(streakRisk * 100).toFixed(0)}%
              {" • "}
              Sample size: {history.length} rounds.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
