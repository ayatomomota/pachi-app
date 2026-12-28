"use client";
import { useId, useState } from "react";
import { FiAlertCircle, FiCheck } from "react-icons/fi";
import { usePlayAutosave } from "@/app/hooks/usePlayAutosave";
import { parseMemo } from "@/lib/memo";
import type { Play } from "@/types";

// 遊技のメモ（入力内容は自動で保存する）。ノリ打ちの精算後も変えられる
export default function MemoCard({ play }: { play: Play }) {
  const id = useId();
  const { initial, status, update, cancel, flush } = usePlayAutosave(play.id, {
    memo: play.memo,
  });
  const [text, setText] = useState(initial.memo ?? "");
  const { error } = parseMemo(text);

  const change = (next: string) => {
    setText(next);
    const { value } = parseMemo(next);
    if (value === undefined) return cancel();
    update({ memo: value });
  };

  return (
    <section className="card card-pad" aria-labelledby={`${id}-title`}>
      <div className="mb-1.5 flex items-center justify-between gap-3">
        <h2 id={`${id}-title`} className="card-title">
          メモ
        </h2>
        <p role="status" className="flex items-center gap-1 text-xs text-slate-500">
          {status === "saving" && "保存中..."}
          {status === "saved" && (
            <>
              <FiCheck className="h-3.5 w-3.5" aria-hidden />
              保存しました
            </>
          )}
        </p>
      </div>
      <textarea
        className="input block max-h-60 min-h-16 resize-none field-sizing-content"
        rows={2}
        aria-labelledby={`${id}-title`}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-error` : undefined}
        placeholder="例：釘の印象、やめた理由"
        value={text}
        onChange={(e) => change(e.target.value)}
        onBlur={() => void flush()}
      />
      {error && (
        <p
          id={`${id}-error`}
          role="alert"
          className="mt-1.5 text-xs font-medium text-rose-600"
        >
          {error}
        </p>
      )}
      {status === "failed" && (
        <div role="alert" className="alert-error mt-3 items-center">
          <FiAlertCircle className="h-4 w-4 shrink-0" />
          <span className="flex-1">メモを保存できませんでした。</span>
          <button
            type="button"
            className="btn btn-danger btn-sm shrink-0"
            onClick={() => void flush()}
          >
            再試行
          </button>
        </div>
      )}
    </section>
  );
}
