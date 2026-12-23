"use client";

import { useState, useTransition } from "react";
import { FiEdit2 } from "react-icons/fi";
import { updatePlayerName } from "@/app/mypage/actions";
import { PLAYER_NAME_MAX, parsePlayerName } from "@/lib/playerName";

export default function PlayerNameEditor({ name }: { name: string | null }) {
  const [isEditing, setIsEditing] = useState(false);
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const invalid = parsePlayerName(value).error;
    if (invalid) {
      setError(invalid);
      return;
    }
    setError(null);
    startTransition(async () => {
      try {
        const result = await updatePlayerName(value);
        if (result.error) setError(result.error);
        else setIsEditing(false);
      } catch {
        setError("プレイヤー名の変更に失敗しました。時間をおいて再度お試しください。");
      }
    });
  };

  if (!isEditing) {
    return (
      <div className="flex items-center gap-1">
        <p
          className={`truncate text-lg font-semibold ${name ? "text-slate-900" : "text-slate-400"}`}
        >
          {name ?? "プレイヤー名 未設定"}
        </p>
        <button
          type="button"
          aria-label="プレイヤー名を編集"
          onClick={() => {
            setValue(name ?? "");
            setError(null);
            setIsEditing(true);
          }}
          className="btn btn-ghost btn-icon shrink-0"
        >
          <FiEdit2 className="h-4 w-4" />
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-md">
      <label htmlFor="player-name" className="label">
        プレイヤー名（{PLAYER_NAME_MAX}文字以内）
      </label>
      <div className="flex flex-wrap gap-2">
        <input
          id="player-name"
          type="text"
          autoFocus
          autoComplete="nickname"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          aria-invalid={error !== null}
          aria-describedby={error ? "player-name-error" : undefined}
          className="input min-w-40 flex-1"
          placeholder="空欄で未設定に戻します"
        />
        <button type="submit" disabled={isPending} className="btn btn-primary">
          {isPending ? "保存中..." : "保存"}
        </button>
        <button
          type="button"
          disabled={isPending}
          onClick={() => setIsEditing(false)}
          className="btn btn-ghost"
        >
          キャンセル
        </button>
      </div>
      {error && (
        <p
          id="player-name-error"
          role="alert"
          className="mt-2 text-sm font-medium text-rose-600"
        >
          {error}
        </p>
      )}
    </form>
  );
}
