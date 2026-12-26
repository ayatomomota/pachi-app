"use client";
import { useState } from "react";
import { formatDate, TrendPoint } from "@/app/mypage/stats";
import { formatSigned } from "@/lib/balance";
import { niceTicks, yenAxisLabel } from "./chartScale";

const PLOT_HEIGHT = 128;

const dayOf = (dateKey: string) => Date.parse(dateKey) / 86_400_000;

type Props = {
  title: string;
  // 線ごとの推移。日付（dateKey）の並びは、すべての線で同じにする
  series: { label: string; color: string; points: TrendPoint[] }[];
};

// 累計の折れ線グラフ。なぞった日の値を上に表示する（指で隠れないよう、吹き出しは使わない）
export default function TrendChart({ title, series }: Props) {
  const { points } = series[0];
  const single = series.length === 1;
  const [selected, setSelected] = useState<number | null>(null);
  const last = points.length - 1;
  const index = Math.min(selected ?? last, last);
  const point = points[index];

  const ticks = niceTicks(series.flatMap((s) => s.points.map((p) => p.total)));
  const low = ticks[0];
  const high = ticks[ticks.length - 1];
  const start = dayOf(points[0].dateKey);
  const span = dayOf(points[last].dateKey) - start;
  // どちらも 0〜100（%）。y は上端が 0
  const xs = points.map((p) => ((dayOf(p.dateKey) - start) / span) * 100);
  const y = (v: number) => ((high - v) / (high - low)) * 100;

  const lineOf = (ps: TrendPoint[]) =>
    ps.map((p, i) => `${xs[i]},${y(p.total)}`).join(" L");

  const selectNearest = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    setSelected(
      xs.reduce(
        (best, value, i) =>
          Math.abs(value - x) < Math.abs(xs[best] - x) ? i : best,
        0
      )
    );
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    const next = {
      ArrowLeft: index - 1,
      ArrowRight: index + 1,
      Home: 0,
      End: last,
    }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    setSelected(Math.min(Math.max(next, 0), last));
  };

  const text = `${formatDate(point.dateKey)} ${series
    .map(({ label, points: ps }) => {
      const { total, balance } = ps[index];
      return `${label}の累計 ${formatSigned(total)}円、この日 ${formatSigned(balance)}円`;
    })
    .join("、")}`;

  return (
    <div className="mt-3 border-t border-slate-100 pt-3">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 text-xs text-slate-500">
        <h3 className="font-semibold text-slate-700">{title}（累計）</h3>
        <p className="tabular-nums">
          {formatDate(point.dateKey)}
          {single && (
            <>
              {" "}
              <span className="font-semibold text-slate-900">
                {formatSigned(point.total)}円
              </span>
              <span className="inline-block">
                （この日 {formatSigned(point.balance)}円）
              </span>
            </>
          )}
        </p>
      </div>
      {/* 凡例。選んだ日の値も表示する */}
      {!single && (
        <ul className="mt-1 flex flex-wrap gap-x-4 gap-y-0.5 text-xs text-slate-500">
          {series.map(({ label, color, points: ps }) => (
            <li key={label} className="flex items-center gap-1.5">
              <span
                className="h-0.5 w-3 rounded-full"
                style={{ backgroundColor: color }}
                aria-hidden
              />
              {label}
              <span className="font-semibold tabular-nums text-slate-900">
                {formatSigned(ps[index].total)}円
              </span>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-3 flex gap-2">
        <div
          className="relative w-10 shrink-0 text-right text-[10px] tabular-nums text-slate-500"
          style={{ height: PLOT_HEIGHT }}
          aria-hidden
        >
          {ticks.map((t) => (
            <span
              key={t}
              className="absolute right-0 -translate-y-1/2 leading-none"
              style={{ top: `${y(t)}%` }}
            >
              {yenAxisLabel(t)}
            </span>
          ))}
        </div>
        {/* 右端の点がはみ出さないよう、右に余白を取る */}
        <div
          role="slider"
          tabIndex={0}
          aria-label={`${title}（左右の矢印キーで日付を移動）`}
          aria-valuemin={0}
          aria-valuemax={last}
          aria-valuenow={index}
          aria-valuetext={text}
          className="relative mr-2 flex-1 cursor-crosshair touch-pan-y rounded outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          style={{ height: PLOT_HEIGHT }}
          onPointerDown={selectNearest}
          onPointerMove={selectNearest}
          onPointerLeave={(e) => {
            if (e.pointerType === "mouse") setSelected(null);
          }}
          onKeyDown={handleKeyDown}
        >
          {ticks.map((t) => (
            <div
              key={t}
              className={`absolute inset-x-0 h-px ${t === 0 ? "bg-slate-400" : "bg-slate-100"}`}
              style={{ top: `${y(t)}%` }}
            />
          ))}
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="absolute inset-0 h-full w-full overflow-visible"
            aria-hidden
          >
            {/* 線が複数のときは、重なって読みにくいので塗らない */}
            {single && (
              <path
                d={`M${xs[0]},${y(0)} L${lineOf(points)} L${xs[last]},${y(0)} Z`}
                fill={series[0].color}
                fillOpacity={0.1}
              />
            )}
            {series.map(({ label, color, points: ps }) => (
              <path
                key={label}
                d={`M${lineOf(ps)}`}
                fill="none"
                stroke={color}
                strokeWidth={2}
                strokeLinejoin="round"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
            ))}
          </svg>
          {selected !== null && (
            <div
              className="absolute inset-y-0 w-px bg-slate-400"
              style={{ left: `${xs[index]}%` }}
            />
          )}
          {series.map(({ label, color, points: ps }) => (
            <div
              key={label}
              className="absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-surface"
              style={{
                left: `${xs[index]}%`,
                top: `${y(ps[index].total)}%`,
                backgroundColor: color,
              }}
            />
          ))}
        </div>
      </div>
      <div className="ml-12 mr-2 mt-2 flex justify-between text-[11px] tabular-nums text-slate-500">
        <span>{formatDate(points[0].dateKey)}</span>
        <span>{formatDate(points[last].dateKey)}</span>
      </div>

      <details className="mt-1">
        <summary className="cursor-pointer text-xs font-medium text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400">
          表で表示
        </summary>
        <div
          role="region"
          aria-label={`${title}の表`}
          tabIndex={0}
          className="mt-2 max-h-64 overflow-y-auto"
        >
          <table className="w-full text-left text-xs">
            <thead className="sticky top-0 bg-surface text-slate-500">
              <tr>
                <th className="py-1.5 font-medium">日付</th>
                {single ? (
                  <>
                    <th className="py-1.5 text-right font-medium">
                      {series[0].label}（円）
                    </th>
                    <th className="py-1.5 text-right font-medium">累計（円）</th>
                  </>
                ) : (
                  series.map(({ label }) => (
                    <th key={label} className="py-1.5 text-right font-medium">
                      {label}の累計（円）
                    </th>
                  ))
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 tabular-nums text-slate-700">
              {points.map((p, i) => (
                <tr key={p.dateKey}>
                  <td className="py-1.5">{formatDate(p.dateKey)}</td>
                  {single && (
                    <td className="py-1.5 text-right">{formatSigned(p.balance)}</td>
                  )}
                  {series.map(({ label, points: ps }) => (
                    <td key={label} className="py-1.5 text-right">
                      {formatSigned(ps[i].total)}
                    </td>
                  ))}
                </tr>
              )).reverse()}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}
