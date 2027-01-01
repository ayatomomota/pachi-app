"use client";
import { startTransition, useEffect, useRef } from "react";
import { Record } from "@/types";
import { FiList, FiRotateCcw, FiZap } from "react-icons/fi";
import RotationTableHeader from "./RotationTableHeader";
import RotationTableCell from "./RotationTableCell";
import SubmitButton from "../../ui/SubmitButton";
import { SOURCES } from "./SourceToggle";

type Props = {
  records: Record[];
  isSaving: boolean;
  handleDeleteLast: () => void;
  lastDeleted: Record | undefined; // 元に戻せる記録
  handleUndo: () => Promise<void>;
};

// 持ち玉か貯玉で打った記録に付ける印
const SourceMark = ({ source: value }: Pick<Record, "source">) => {
  const source = SOURCES.find((s) => s.value === value);
  return source?.mark ? (
    <span
      title={source.label}
      className="ml-0.5 rounded bg-emerald-500/15 px-0.5 text-[10px] font-semibold text-emerald-700 dark:text-emerald-400"
    >
      <span aria-hidden>{source.mark}</span>
      <span className="sr-only">{source.label}</span>
    </span>
  ) : null;
};

// 記録一覧。高さは横に並ぶ入力欄に合わせ、入りきらない分は中でスクロールする
export default function RotationDisplay({
  records,
  isSaving,
  handleDeleteLast,
  lastDeleted,
  handleUndo,
}: Props) {
  const scrollRef = useRef<HTMLDivElement>(null);

  // 最新の記録が常に見えるよう、一番下までスクロールする
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [records.length]);

  // 番号と件数は、大当たり後の再開を除いて数える
  const numbers = records.map(
    (_, i) => records.slice(0, i + 1).filter((r) => r.diff !== null).length
  );
  const addedCount = numbers.at(-1) ?? 0;

  // 削除ボタンのすぐ上に置く。入力欄の位置が動かないよう、一覧の高さを縮めて場所を作る
  const undo = lastDeleted && (
    <div className="flex items-center justify-between gap-1 border-t border-slate-100 py-1 pl-3 pr-1.5 text-xs text-slate-600 sm:pl-5 sm:pr-3">
      <p role="status" className="min-w-0">
        <span className="tabular-nums">
          {lastDeleted.total.toLocaleString()}
        </span>
        を削除
      </p>
      <button
        type="button"
        className="btn btn-secondary btn-sm shrink-0 px-2"
        disabled={isSaving}
        onClick={() => startTransition(handleUndo)}
      >
        元に戻す
      </button>
    </div>
  );

  return (
    <div className="card relative min-h-64 sm:min-h-80 min-w-0 overflow-hidden">
      <div className="absolute inset-0 flex flex-col">
        <h2 className="card-title flex items-center border-b border-slate-100 px-3 py-1.5 text-sm sm:px-5 sm:py-3 sm:text-base">
          記録一覧
          <span className="badge ml-2 bg-slate-100 text-slate-600">
            {addedCount}
          </span>
        </h2>

        {records.length === 0 ? (
          <>
            <div className="flex flex-1 flex-col items-center justify-center gap-2 px-3 text-center">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                <FiList className="h-5 w-5" />
              </span>
              <p className="text-sm font-medium text-slate-600">
                記録がありません
              </p>
              <p className="text-xs text-slate-400">
                累計回転数を入力して「追加」してください。
              </p>
            </div>
            {undo}
          </>
        ) : (
          <>
            <div
              ref={scrollRef}
              role="region"
              aria-label="記録一覧"
              tabIndex={0}
              className="min-h-0 flex-1 overflow-y-auto"
            >
              <table className="w-full border-collapse">
                <thead className="sticky top-0 bg-slate-50">
                  <tr>
                    <RotationTableHeader header="No" />
                    <RotationTableHeader header="累計" />
                    <RotationTableHeader header="回転数" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {records.map((record, index) =>
                    record.diff === null ? (
                      <tr key={record.id} className="bg-amber-500/10">
                        <td
                          colSpan={3}
                          className="px-2 py-1 text-center sm:py-2 text-xs font-semibold text-slate-700"
                        >
                          <FiZap
                            className="mr-1 inline h-3.5 w-3.5 text-amber-500"
                            aria-hidden
                          />
                          大当たり後{" "}
                          <span className="inline-block">
                            <span className="tabular-nums">
                              {record.total.toLocaleString()}
                            </span>{" "}
                            回から再開
                          </span>
                        </td>
                      </tr>
                    ) : (
                      <tr
                        key={record.id}
                        className="transition-colors hover:bg-indigo-50/50"
                      >
                        <RotationTableCell>
                          <span className="text-slate-400">
                            {numbers[index]}
                          </span>
                          <SourceMark source={record.source} />
                        </RotationTableCell>
                        <RotationTableCell>
                          <span className="font-medium text-slate-900">
                            {record.total.toLocaleString()}
                          </span>
                        </RotationTableCell>
                        <RotationTableCell>
                          <span className="badge bg-indigo-50 font-semibold text-indigo-700">
                            {record.diff.toLocaleString()}
                          </span>
                        </RotationTableCell>
                      </tr>
                    )
                  )}
                </tbody>
              </table>
            </div>
            {undo}
            <form className="border-t border-slate-100 p-1.5 sm:p-3">
              <SubmitButton
                text="最後の記録を削除"
                loadingText="削除中..."
                icon={<FiRotateCcw className="h-3.5 w-3.5" />}
                className="btn-danger btn-sm w-full px-1"
                formAction={handleDeleteLast}
                disabled={isSaving}
              />
            </form>
          </>
        )}
      </div>
    </div>
  );
}
