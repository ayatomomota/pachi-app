"use client";
import { useId, useState } from "react";
import { parseYen } from "@/lib/balance";
import { NoriuchiMemberView, parseManualMember } from "@/lib/noriuchi";
import Dialog from "../ui/Dialog";
import ErrorAlert from "./ErrorAlert";

type Props = {
  member: NoriuchiMemberView | null; // null なら追加
  isBusy: boolean;
  onSave: (body: object) => Promise<string | null>; // 失敗したら理由を返す
  onRemove: () => void;
  onClose: () => void;
};

const toText = (value: number | null) => value?.toLocaleString("ja-JP") ?? "";

// アプリを使っていない参加者の、名前と金額の入力
export default function ManualMemberDialog({
  member,
  isBusy,
  onSave,
  onRemove,
  onClose,
}: Props) {
  const id = useId();
  const [name, setName] = useState(member?.name ?? "");
  const [texts, setTexts] = useState({
    investment: toText(member?.entered?.investment ?? null),
    payout: toText(member?.entered?.payout ?? null),
  });
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const investment = parseYen(texts.investment);
    const payout = parseYen(texts.payout);
    const yenError = investment.error ?? payout.error;
    if (yenError) return setError(`金額は${yenError}`);
    const { data, error } = parseManualMember({
      name,
      investment: investment.value,
      payout: payout.value,
    });
    if (error !== undefined) return setError(error);
    const message = await onSave({ ...data, memberId: member?.id ?? null });
    if (message) setError(message);
    else onClose();
  };

  return (
    <Dialog
      title={member ? "参加者の編集" : "アプリを使っていない人を追加"}
      isBusy={isBusy}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-3">
        <div>
          <label htmlFor={`${id}-name`} className="label">
            名前
          </label>
          <input
            id={`${id}-name`}
            className="input"
            autoComplete="off"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          {(["investment", "payout"] as const).map((key) => (
            <div key={key}>
              <label htmlFor={`${id}-${key}`} className="label">
                {key === "investment" ? "投資（円）" : "回収（円）"}
              </label>
              <input
                id={`${id}-${key}`}
                className="input text-right tabular-nums"
                inputMode="numeric"
                autoComplete="off"
                value={texts[key]}
                onChange={(e) =>
                  setTexts((prev) => ({ ...prev, [key]: e.target.value }))
                }
              />
            </div>
          ))}
        </div>
        <p className="text-xs text-slate-500">
          金額はあとから入力できます。回収がないときは 0 を入力してください。貯玉を使ったり預けたりした分は、円に直して含めてください。
        </p>
        <ErrorAlert message={error} />
        <div className="flex items-center justify-end gap-2 pt-1">
          {member && (
            <button
              type="button"
              className="btn btn-danger mr-auto"
              disabled={isBusy}
              onClick={onRemove}
            >
              外す
            </button>
          )}
          <button
            type="button"
            className="btn btn-ghost px-3"
            disabled={isBusy}
            onClick={onClose}
          >
            キャンセル
          </button>
          <button type="submit" className="btn btn-primary" disabled={isBusy}>
            {isBusy ? "保存中..." : member ? "保存" : "追加"}
          </button>
        </div>
      </form>
    </Dialog>
  );
}
