import { StoreStat } from "@/app/mypage/stats";
import { formatSigned } from "@/lib/balance";

// 店舗別の遊技回数、平均回転数、収支
export default function StoreStats({ stores }: { stores: StoreStat[] }) {
  return (
    <section className="card card-pad" aria-labelledby="store-title">
      <h2 id="store-title" className="card-title">
        店舗別の成績
      </h2>
      <p className="mt-0.5 text-xs text-slate-500">
        収支の高い順・収支は投資と回収の両方を入力した遊技の合計
      </p>
      {stores.length === 0 ? (
        <p className="py-8 text-center text-sm text-slate-400">
          記録画面で店舗を選ぶと、ここに集計が表示されます。
        </p>
      ) : (
        <ul
          className="mt-2 max-h-96 sm:mt-4 divide-y divide-slate-100 overflow-y-auto"
          tabIndex={0}
          aria-label="店舗別の成績"
        >
          {stores.map((s) => (
            <li key={s.id} className="flex items-center gap-3 py-1.5 text-sm sm:py-2.5">
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium text-slate-700">{s.name}</p>
                <p className="mt-0.5 text-xs tabular-nums text-slate-500">
                  {s.playCount}回遊技・平均 {s.average ?? "—"} 回
                </p>
              </div>
              <span
                className={`shrink-0 text-right font-semibold tabular-nums ${
                  s.balance !== null && s.balance < 0
                    ? "text-rose-600"
                    : "text-slate-900"
                }`}
              >
                {s.balance === null ? (
                  <span className="text-xs font-medium text-slate-500">
                    収支なし
                  </span>
                ) : (
                  `${formatSigned(s.balance)}円`
                )}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
