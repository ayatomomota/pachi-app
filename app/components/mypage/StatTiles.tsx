import { Summary } from "@/app/mypage/stats";
import { formatSigned } from "@/lib/balance";

export default function StatTiles({ summary: s }: { summary: Summary }) {
  const tiles = [
    {
      label: "勝率",
      value: s.winRate,
      unit: "%",
      note: `${s.wins}勝${s.losses}敗${s.draws > 0 ? `${s.draws}分` : ""}`,
    },
    {
      label: "1回の収支",
      value: s.balancePerPlay === null ? null : formatSigned(s.balancePerPlay),
      unit: "円",
      note: "1遊技の平均",
    },
    {
      label: "遊技回数",
      value: s.playCount.toLocaleString("ja-JP"),
      unit: "回",
      note: `記録 ${s.recordCount.toLocaleString("ja-JP")}件`,
    },
    {
      label: "平均回転数",
      value: s.average,
      unit: "回",
      note: "1,000円あたり",
    },
    {
      label: "ボーダー以上",
      value: s.border.rate,
      unit: "%",
      note: `${s.border.count}回中 ${s.border.aboveCount}回`,
    },
    {
      label: "総回転数",
      value: s.totalRotations.toLocaleString("ja-JP"),
      unit: "回",
      note: "記録した回転",
    },
  ];

  return (
    <dl className="grid grid-cols-2 gap-2 min-[360px]:grid-cols-3 sm:gap-4">
      {tiles.map(({ label, value, unit, note }) => (
        <div key={label} className="card px-3 py-2 sm:p-5">
          <dt className="text-xs font-medium text-slate-500">{label}</dt>
          <dd className="whitespace-nowrap text-lg font-semibold leading-7 tracking-tight text-slate-900 sm:mt-1 sm:text-2xl">
            {value ?? "—"}
            {value !== null && (
              <span className="ml-0.5 text-xs font-medium text-slate-500">
                {unit}
              </span>
            )}
          </dd>
          <dd className="text-[11px] tabular-nums text-slate-500 sm:text-xs">
            {note}
          </dd>
        </div>
      ))}
    </dl>
  );
}
