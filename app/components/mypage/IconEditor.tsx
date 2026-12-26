"use client";

import { useRef, useState } from "react";
import { FiCamera } from "react-icons/fi";
import { setIcon, useIcon } from "@/app/hooks/useIcon";
import { resizeIcon } from "@/lib/resizeIcon";
import Avatar, { AvatarUser } from "../common/Avatar";

// アイコンの表示と、画像の設定・削除
export default function IconEditor({ user }: { user: AvatarUser }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const hasImage = useIcon(user.id, user.iconUpdatedAt) !== null;
  const [error, setError] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);

  const save = async (init: RequestInit, failed: string) => {
    try {
      const res = await fetch("/api/icon", init);
      if (!res.ok) {
        setError(res.status === 400 ? await res.text() : failed);
        return;
      }
      setIcon(user.id, (await res.json()).iconUpdatedAt);
    } catch {
      setError(failed);
    }
  };

  const handleSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // 同じ画像をもう一度選べるようにする
    if (!file) return;
    setError(null);
    setIsPending(true);
    const icon = await resizeIcon(file).catch(() => null);
    if (icon) {
      await save(
        { method: "PUT", body: icon },
        "画像の保存に失敗しました。時間をおいて再度お試しください。"
      );
    } else {
      setError("この画像は読み込めません。別の画像を選んでください。");
    }
    setIsPending(false);
  };

  const handleDelete = async () => {
    if (!window.confirm("アイコンの画像を削除しますか？")) return;
    setError(null);
    setIsPending(true);
    await save(
      { method: "DELETE" },
      "画像の削除に失敗しました。時間をおいて再度お試しください。"
    );
    setIsPending(false);
  };

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        aria-label="アイコンの画像"
        onChange={handleSelect}
        className="hidden"
      />
      <button
        type="button"
        aria-label="アイコンの画像を選ぶ"
        disabled={isPending}
        onClick={() => inputRef.current?.click()}
        className="relative shrink-0 rounded-full focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-500/30"
      >
        <Avatar
          user={user}
          className={`h-14 w-14 rounded-full text-xl shadow-lg shadow-indigo-500/30 sm:h-16 sm:w-16 sm:text-2xl ${isPending ? "opacity-50" : ""}`}
        />
        <span className="absolute -bottom-0.5 -right-0.5 flex h-6 w-6 items-center justify-center rounded-full bg-surface text-slate-600 shadow ring-1 ring-slate-200">
          <FiCamera className="h-3.5 w-3.5" aria-hidden />
        </span>
      </button>
      <div className="flex items-center gap-1">
        <button
          type="button"
          disabled={isPending}
          onClick={() => inputRef.current?.click()}
          className="btn btn-secondary btn-sm"
        >
          {isPending ? "保存中..." : hasImage ? "画像を変更" : "画像を設定"}
        </button>
        {hasImage && (
          <button
            type="button"
            disabled={isPending}
            onClick={handleDelete}
            className="btn btn-ghost btn-sm"
          >
            画像を削除
          </button>
        )}
      </div>
      {error && (
        <p role="alert" className="w-full text-sm font-medium text-rose-600">
          {error}
        </p>
      )}
    </div>
  );
}
