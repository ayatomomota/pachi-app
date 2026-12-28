"use client";
import { useState } from "react";
import { FiEdit2 } from "react-icons/fi";
import SearchPicker from "@/app/components/ui/SearchPicker";
import {
  formatRate,
  type SavedBallsMap,
  totalSavedYen,
  ballsToYen,
} from "@/lib/savedBalls";
import type { Store } from "@/types";
import SavedBallsDialog from "./SavedBallsDialog";

type Props = { stores: Store[]; initial: SavedBallsMap };

// 店舗ごとの残高の一覧と、実際の玉数への修正
export default function SavedBallsList({ stores, initial }: Props) {
  const [balls, setBalls] = useState(initial);
  const [editing, setEditing] = useState<Store | null>(null);
  const items = stores.filter((s) => balls[s.id]);

  return (
    <div className="space-y-3 sm:space-y-5">
      {items.length > 0 && (
        <section className="card card-pad" aria-labelledby="saved-list">
          <div className="mb-2 flex items-baseline justify-between gap-3">
            <h2 id="saved-list" className="card-title">
              残高
            </h2>
            <p className="text-sm tabular-nums text-slate-500">
              合計 約
              <span className="font-bold text-slate-900">
                {totalSavedYen(stores, balls).toLocaleString("ja-JP")}
              </span>
              円
            </p>
          </div>
          <ul className="divide-y divide-slate-100">
            {items.map((store) => (
              <li key={store.id} className="flex items-center gap-2 py-2 last:pb-0">
                <div className="min-w-0 flex-1">
                  <p className="wrap-anywhere text-sm font-medium text-slate-900">
                    {store.name}
                  </p>
                  <p className="text-xs text-slate-500">
                    {formatRate(store.exchangeRate)}
                  </p>
                </div>
                <div className="shrink-0 text-right tabular-nums">
                  <p
                    className={`font-bold ${
                      balls[store.id] < 0 ? "text-rose-600" : "text-slate-900"
                    }`}
                  >
                    {balls[store.id].toLocaleString("ja-JP")}
                    <span className="ml-0.5 text-xs font-medium text-slate-500">
                      玉
                    </span>
                  </p>
                  <p className="text-xs text-slate-500">
                    約
                    {ballsToYen(balls[store.id], store.exchangeRate).toLocaleString(
                      "ja-JP"
                    )}
                    円
                  </p>
                </div>
                <button
                  type="button"
                  className="btn btn-ghost btn-icon shrink-0"
                  aria-label={`${store.name}の残高を直す`}
                  onClick={() => setEditing(store)}
                >
                  <FiEdit2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* 店舗の候補が下のカードに隠れないよう、重なり順を上げる */}
      <section className="card card-pad relative z-10" aria-labelledby="saved-add">
        <h2 id="saved-add" className="card-title mb-2">
          店舗を選んで残高を登録
        </h2>
        <SearchPicker
          label="店舗"
          placeholder="店舗名で検索"
          items={stores}
          selectedId=""
          onChange={(id) => setEditing(stores.find((s) => s.id === id) ?? null)}
        />
        <ul className="mt-3 list-disc space-y-1 pl-5 text-xs text-slate-500">
          <li>使い始めるときや、換金して減ったときは、いまの玉数に直してください。</li>
          <li>残高を直しても、収支は変わりません。</li>
        </ul>
      </section>

      {editing && (
        <SavedBallsDialog
          store={editing}
          balls={balls[editing.id] ?? 0}
          onSaved={(value) => {
            setBalls((prev) => ({ ...prev, [editing.id]: value }));
            setEditing(null);
          }}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  );
}
