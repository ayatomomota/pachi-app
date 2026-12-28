"use client";
import { useState } from "react";
import { FiEdit2, FiMapPin, FiTrash2 } from "react-icons/fi";
import { forgetPlace } from "@/app/components/play/addedPlaces";
import { formatRate } from "@/lib/savedBalls";
import { Store } from "@/types";
import RemoveDialog from "../RemoveDialog";
import { useUsage } from "../useUsage";
import StoreDialog from "./StoreDialog";
import StoreForm from "./StoreForm";

const sortByName = (stores: Store[]) =>
  [...stores].sort((a, b) => a.name.localeCompare(b.name, "ja"));

// 店舗の追加、一覧、編集、削除
export default function StoreManagement({
  initialStores,
  usage,
  canAdd,
  canEdit,
  canDelete,
  isAdmin,
}: {
  initialStores: Store[];
  usage: Record<string, number>;
  canAdd: boolean;
  canEdit: boolean;
  canDelete: boolean;
  isAdmin: boolean; // 名前の手入力と統合は管理者だけ
}) {
  const [stores, setStores] = useState(() => sortByName(initialStores));
  const [editing, setEditing] = useState<Store | null>(null);
  const [removing, setRemoving] = useState<Store | null>(null);
  const { usageOf, moveUsage } = useUsage(usage);

  const handleSaved = (saved: Store) =>
    setStores((prev) =>
      sortByName(prev.map((s) => (s.id === saved.id ? saved : s)))
    );

  const handleRemoved = (id: string, mergeInto: string | null) => {
    setStores((prev) => prev.filter((s) => s.id !== id));
    moveUsage(id, mergeInto);
    forgetPlace(id);
  };

  return (
    <div className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-3 lg:gap-8">
      {canAdd && (
        <div className="lg:col-span-1">
          <div className="card p-3 sm:p-6 lg:sticky lg:top-24">
            <h2 className="card-title mb-3 sm:mb-5">新規店舗の追加</h2>
            <StoreForm
              canEnterName={isAdmin}
              onAdded={(store) =>
                setStores((prev) => sortByName([...prev, store]))
              }
            />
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
                <span className="min-w-0 flex-1 wrap-anywhere font-medium text-slate-900">
                  {store.name}
                  {store.exchangeRate !== null && (
                    <span className="block text-xs font-normal text-slate-500">
                      {formatRate(store.exchangeRate)}
                    </span>
                  )}
                  {canDelete && (
                    <span className="block text-xs font-normal text-slate-500">
                      {usageOf(store.id) > 0
                        ? `記録 ${usageOf(store.id).toLocaleString()} 件`
                        : "未使用"}
                    </span>
                  )}
                </span>
                {canEdit && (
                  <button
                    type="button"
                    className="btn btn-ghost btn-icon shrink-0"
                    aria-label={`${store.name}を編集`}
                    onClick={() => setEditing(store)}
                  >
                    <FiEdit2 className="h-4 w-4" />
                  </button>
                )}
                {canDelete && (
                  <button
                    type="button"
                    className="btn btn-ghost btn-icon shrink-0 hover:bg-rose-50 hover:text-rose-600"
                    aria-label={`${store.name}を削除`}
                    onClick={() => setRemoving(store)}
                  >
                    <FiTrash2 className="h-4 w-4" />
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
      {removing && (
        <RemoveDialog
          key={removing.id}
          label="店舗"
          endpoint="/api/stores"
          item={removing}
          items={stores}
          usage={usageOf(removing.id)}
          canMerge={isAdmin}
          onRemoved={handleRemoved}
          onClose={() => setRemoving(null)}
        />
      )}
    </div>
  );
}
