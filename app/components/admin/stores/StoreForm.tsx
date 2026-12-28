"use client";
import { useState } from "react";
import { FiAlertCircle, FiPlus } from "react-icons/fi";
import SubmitButton from "@/app/components/ui/SubmitButton";
import { normalizeName } from "@/lib/normalizeName";
import { STORE_NAME_MAX } from "@/lib/store";
import type { ImportedStore } from "@/lib/storeImport";
import { Store } from "@/types";
import PageImport from "../PageImport";
import RateField from "./RateField";
import { saveStore } from "./saveStore";

type Props = {
  onAdded: (store: Store) => void;
  canEnterName?: boolean; // 名前を手で入力できる。できなければ、ページから取得した名前だけを使う
  registered?: Store[]; // 登録済みの一覧。渡すと、取得した店舗がすでにあればそれを選べる
  onSavingChange?: (isSaving: boolean) => void;
};

// 店舗の追加フォーム（管理画面と記録画面で共通）
export default function StoreForm({
  onAdded,
  canEnterName = false,
  registered,
  onSavingChange,
}: Props) {
  const [name, setName] = useState("");
  const [rate, setRate] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const existing = registered?.find((s) => normalizeName(s.name) === name);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving) return;
    if (existing) return onAdded(existing);
    setError(null);
    setIsSaving(true);
    onSavingChange?.(true);
    const { store, error } = await saveStore({ name, exchangeRate: rate });
    setIsSaving(false);
    onSavingChange?.(false);
    if (error !== undefined) return setError(error);
    setName("");
    setRate("");
    onAdded(store);
  };

  return (
    <>
      <PageImport
        id="storeUrl"
        endpoint="/api/stores/import"
        label={canEnterName ? "店舗ページから取得（任意）" : "店舗ページのURL"}
        placeholder="https://p-town.dmm.com/shops/…"
        help="DMMぱちタウンの店舗ページのURLを貼ると、店舗名を読み取ります。"
        siteUrl="https://p-town.dmm.com/shops"
        onImported={(store: ImportedStore) => {
          setError(null);
          setName(store.name);
          return "店舗名を取得しました。確認してから追加してください。";
        }}
      />
      {(canEnterName || name) && (
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label htmlFor="storeName" className="label">
              店舗名
            </label>
            {canEnterName ? (
              <input
                id="storeName"
                type="text"
                autoComplete="off"
                maxLength={STORE_NAME_MAX}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="input py-3"
                placeholder="例：○○ホール 新宿店"
              />
            ) : (
              <output
                id="storeName"
                className="block wrap-anywhere font-bold text-slate-900"
              >
                {name}
              </output>
            )}
          </div>
          {existing ? (
            <p className="text-sm text-slate-500">この店舗は登録済みです。</p>
          ) : (
            <RateField id="storeRate" value={rate} onChange={setRate} />
          )}
          {error && (
            <p role="alert" className="alert-error">
              <FiAlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              {error}
            </p>
          )}
          <SubmitButton
            text={existing ? "この店舗を選ぶ" : "店舗を追加"}
            loadingText="追加中..."
            loading={isSaving}
            icon={existing ? undefined : <FiPlus className="h-4 w-4" />}
            className="btn-primary w-full py-3"
          />
        </form>
      )}
    </>
  );
}
