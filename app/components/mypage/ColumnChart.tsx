import { niceTicks } from "./chartScale";

export type Column = {
  key: string;
  label: string; // 軸に表示する短い名前
  fullLabel: string;
  value: number | null; // データがなければ null
  note: string; // 件数などの補足
};

type Props = {
  title: string;
  description: string;
  columns: Column[];
  format: (value: number) => string;
  axisLabel: (value: number) => string;
  reference?: { label: string; value: number }; // 平均などの参照線
  tableHeaders: [string, string, string]; // 名前、値、補足
};

const PLOT_HEIGHT = 144;
const LABELS_MAX = 7; // これより多いときは、軸の名前を 1 つおきに表示する

// 棒グラフ。0 の線から上がプラス、下がマイナス
export default function ColumnChart({
  title,
  description,
  columns,
  format,
  axisLabel,
  reference,
  tableHeaders,
}: Props) {
  const values = columns.flatMap((c) => c.value ?? []);
  const ticks = niceTicks(reference ? [...values, reference.value] : values);
  const low = ticks[0];
  const high = ticks[ticks.length - 1];
  const y = (v: number) => ((v - low) / (high - low)) * PLOT_HEIGHT;
  // 数値を直接書くのは、プラスの最高とマイナスの最低だけにする（ほかは隣の棒に重なる）
  const max = Math.max(...values);
  const min = Math.min(...values);
  const labeled = new Set([
    max > 0 ? columns.find((c) => c.value === max)?.key : undefined,
    min < 0 ? columns.find((c) => c.value === min)?.key : undefined,
  ]);
  const hasLabel = (i: number) =>
    columns.length <= LABELS_MAX || (columns.length - 1 - i) % 2 === 0;

  return (
    <section className="card card-pad">
      <h2 className="card-title">{title}</h2>
      <p className="mt-0.5 text-xs text-slate-500">{description}</p>
      {reference && (
        <p className="mt-1 flex items-center gap-2 text-xs text-slate-500">
          <span
            className="w-5 border-t-[1.5px] border-dashed border-slate-400"
            aria-hidden
          />
          {reference.label}{" "}
          <span className="font-semibold tabular-nums text-slate-700">
            {format(reference.value)}
          </span>
        </p>
      )}

      <div className="mt-6 flex gap-2">
        <div
          className="relative w-10 shrink-0 text-right text-[10px] tabular-nums text-slate-500"
          style={{ height: PLOT_HEIGHT }}
          aria-hidden
        >
          {ticks.map((t) => (
            <span
              key={t}
              className="absolute right-0 translate-y-1/2 leading-none"
              style={{ bottom: y(t) }}
            >
              {axisLabel(t)}
            </span>
          ))}
        </div>

        <div className="relative flex-1" style={{ height: PLOT_HEIGHT }}>
          {ticks.map((t) => (
            <div
              key={t}
              className={`absolute inset-x-0 h-px ${t === 0 ? "bg-slate-400" : "bg-slate-100"}`}
              style={{ bottom: y(t) }}
              aria-hidden
            />
          ))}
          {reference && (
            <div
              className="absolute inset-x-0 z-10 border-t-[1.5px] border-dashed border-slate-400"
              style={{ bottom: y(reference.value) }}
              aria-hidden
            />
          )}
          <div className="absolute inset-0 flex">
            {columns.map(({ key, fullLabel, value, note }, i) => {
              const isLoss = value !== null && value < 0;
              // 端の列では、はみ出さないよう内側に寄せる
              const side =
                i < columns.length / 3
                  ? "left-0"
                  : i >= (columns.length * 2) / 3
                    ? "right-0"
                    : "left-1/2 -translate-x-1/2";
              return (
                <div
                  key={key}
                  tabIndex={0}
                  role="img"
                  className="group relative flex h-full min-w-0 flex-1 justify-center rounded px-0.5 outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                  aria-label={`${fullLabel} ${value === null ? "記録なし" : `${format(value)} ${note}`}`}
                >
                  {value !== null && value !== 0 && (
                    <div
                      className="absolute inset-x-0.5 flex justify-center"
                      style={{
                        bottom: isLoss ? y(value) : y(0),
                        height: Math.max(Math.abs(y(value) - y(0)), 2),
                      }}
                    >
                      <div
                        className={`h-full w-full max-w-6 transition-opacity group-hover:opacity-80 ${
                          isLoss ? "rounded-b bg-[#e11d48]" : "rounded-t bg-[#6366f1]"
                        }`}
                      />
                    </div>
                  )}
                  {value !== null && labeled.has(key) && (
                    <span
                      className={`absolute z-10 whitespace-nowrap text-[11px] font-semibold leading-none tabular-nums text-slate-700 ${side}`}
                      style={{ bottom: isLoss ? y(value) - 15 : y(value) + 5 }}
                    >
                      {format(value)}
                    </span>
                  )}
                  <div
                    className={`pointer-events-none absolute bottom-full z-20 mb-1 hidden w-max tooltip group-hover:block group-focus-visible:block ${side}`}
                  >
                    <p className="font-semibold">
                      {value === null ? "記録なし" : format(value)}
                    </p>
                    <p className="text-white/70">
                      {fullLabel}
                      {value !== null && `・${note}`}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="ml-12 mt-5 flex text-[11px] text-slate-500" aria-hidden>
        {columns.map((c, i) => (
          <span key={c.key} className="flex min-w-0 flex-1 justify-center whitespace-nowrap">
            {hasLabel(i) && c.label}
          </span>
        ))}
      </div>

      <details className="mt-2">
        <summary className="cursor-pointer text-xs font-medium text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400">
          表で表示
        </summary>
        <table className="mt-2 w-full text-left text-xs">
          <thead className="text-slate-500">
            <tr>
              {tableHeaders.map((h, i) => (
                <th key={h} className={`py-1.5 font-medium ${i ? "text-right" : ""}`}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 tabular-nums text-slate-700">
            {columns.map((c) => (
              <tr key={c.key}>
                <td className="py-1.5">{c.fullLabel}</td>
                <td className="py-1.5 text-right">
                  {c.value === null ? "—" : format(c.value)}
                </td>
                <td className="py-1.5 text-right">
                  {c.value === null ? "—" : c.note}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </section>
  );
}
