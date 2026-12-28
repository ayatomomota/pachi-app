"use client";
import { useState } from "react";
import MachineForm from "@/app/components/admin/add-machine/MachineForm";
import StoreForm from "@/app/components/admin/stores/StoreForm";
import Dialog from "@/app/components/ui/Dialog";
import type { Machine, Store } from "@/types";

type Props = {
  kind: "machine" | "store";
  machines: Machine[];
  stores: Store[];
  onMachineAdded: (machine: Machine) => void;
  onStoreAdded: (store: Store) => void;
  onClose: () => void;
};

// 記録画面から、一覧にない遊技台・店舗を追加するダイアログ（開いている間だけマウントする）
export default function AddPlaceDialog({
  kind,
  machines,
  stores,
  onMachineAdded,
  onStoreAdded,
  onClose,
}: Props) {
  const [isSaving, setIsSaving] = useState(false);

  return (
    <Dialog
      title={kind === "machine" ? "遊技台を追加" : "店舗を追加"}
      isBusy={isSaving}
      onClose={onClose}
    >
      {kind === "machine" ? (
        <MachineForm
          registered={machines}
          onAdded={onMachineAdded}
          onSavingChange={setIsSaving}
        />
      ) : (
        <StoreForm
          registered={stores}
          onAdded={onStoreAdded}
          onSavingChange={setIsSaving}
        />
      )}
      <button
        type="button"
        className="btn btn-ghost mt-2 w-full"
        disabled={isSaving}
        onClick={onClose}
      >
        キャンセル
      </button>
    </Dialog>
  );
}
