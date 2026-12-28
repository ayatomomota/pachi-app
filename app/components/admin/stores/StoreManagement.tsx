"use client";
import { useState } from "react";
import { FiAlertCircle, FiEdit2, FiMapPin, FiPlus } from "react-icons/fi";
import SubmitButton from "@/app/components/ui/SubmitButton";
import { STORE_NAME_MAX } from "@/lib/store";
import { Store } from "@/types";
import StoreDialog from "./StoreDialog";
import { saveStore } from "./saveStore";

const sortByName = (stores: Store[]) =>
  [...stores].sort((a, b) => a.name.localeCompare(b.name, "ja"));

// 店舗の追加、一覧、編集
export default function StoreManagement({
  initialStores,
  canAdd,
  canEdit,
}: {
  initialStores: Store[];
  canAdd: boolean;
  canEdit: boolean;
}) {
  const [stores, setStores] = useState(() => sortByName(initialStores));
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [editing, setEditing] = useState<Store | null>(null);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSaving(true);
    const { store, error } = await saveStore({ name });
    setIsSaving(false);
    if (error !== undefined) return setError(error);
    setStores((prev) => sortByName([...prev, store]));
    setName("");
  };

  const handleSaved = (saved: Store) =>
    setStores((prev) =>
      sortByName(prev.map((s) => (s.id === saved.id ? saved : s)))
    );

  return (
    <div className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-3 lg:gap-8">
      {canAdd && (
        <div className="lg:col-span-1">
          <div className="card p-3 sm:p-6 lg:sticky lg:top-24">
            <h2 className="card-title mb-3 sm:mb-5">新規店舗の追加</h2>
            <form onSubmit={handleAdd} noValidate className="space-y-4">
              <div>
                <label htmlFor="storeName" className="label">
                  店舗名
                </label>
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
              </div>
              {error && (
                <p role="alert" className="alert-error">
                  <FiAlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  {error}
                </p>
              )}
              <SubmitButton
                text="店舗を追加"
                loadingText="追加中..."
                loading={isSaving}
                icon={<FiPlus className="h-4 w-4" />}
                className="btn-primary w-full py-3"
              />
            </form>
          </div>
        </div>
      )}

      <div className={canAdd ? "lg:col-span-2" : "lg:col-span-3"}>
        <div className="mb-2 flex sm:mb-4 items-center justify-between">
          <h2 className="card-title">登録済み店舗一覧</h2>
          <span className="badge bg-slate-100 text-slate-600">
            {stores.length} 店舗
          </span>
        </div>
        {stores.length === 0 ? (
          <p className="rounded-2xl border-2 border-dashed border-slate-200 px-4 py-14 text-center text-sm text-slate-500">
            まだ店舗が登録されていません。
          </p>
        ) : (
          <ul className="card divide-y divide-slate-100">
            {stores.map((store) => (
              <li
                key={store.id}
                className="flex items-center gap-3 px-3 py-1.5 text-sm sm:px-5 sm:py-3"
              >
                <FiMapPin className="h-4 w-4 shrink-0 text-slate-400" aria-hidden />
                <span className="min-w-0 flex-1 break-words font-medium text-slate-900">
                  {store.name}
                </span>
                {canEdit && (
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm shrink-0"
                    aria-label={`${store.name}を編集`}
                    onClick={() => setEditing(store)}
                  >
                    <FiEdit2 className="h-3.5 w-3.5" />
                    編集
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>

      {editing && (
        <StoreDialog
          key={editing.id}
          store={editing}
          onSaved={handleSaved}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  );
}
