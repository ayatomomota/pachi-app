"use client";
import { useId, useState } from "react";
import type { Permission } from "@prisma/client";
import { Machine, Play, Store } from "@/types";
import type { PlaceState } from "@/app/hooks/usePlace";
import type { PlayNoriuchiState } from "@/app/hooks/usePlayNoriuchi";
import { parseSeatNumber } from "@/lib/store";
import { updatePlayFields } from "./rotationActions";
import { rememberMachine, rememberStore } from "../addedPlaces";
import { findPastPlays, type PastPlay } from "../pastPlays";
import { dateKey } from "../playFilter";
import SearchPicker from "../../ui/SearchPicker";
import AddPlaceDialog from "./AddPlaceDialog";
import PastPlays from "./PastPlays";
import RotationLabel from "./RotationLabel";
import { FiAlertCircle } from "react-icons/fi";

type Props = {
  playId: string;
  initialPlay: Play;
  machines: Machine[];
  stores: Store[];
  machineId: string;
  setMachineId: (machineId: string) => void;
  place: PlaceState;
  changeStore: (store: Store | null) => void;
  noriuchi: PlayNoriuchiState;
  permissions: Permission[]; // ログイン中のユーザーが持つ権限
  pastPlays: PastPlay[]; // 自分の記録（前回のデータを探す）
};

// 遊技情報（日付、店舗、台番号、遊技台）を表示するコンポーネント
export default function RotationInfo({
  playId,
  initialPlay,
  machines,
  stores,
  machineId,
  setMachineId,
  place,
  changeStore,
  noriuchi,
  permissions,
  pastPlays,
}: Props) {
  const id = useId();
  const [userEnteredDate, setUserEnteredDate] = useState<string | null>(null);

  const [adding, setAdding] = useState<"machine" | "store" | null>(null); // 追加のダイアログ

  // --- stateの派生ロジック ---
  const initialDate = initialPlay?.playDate
    ? new Date(initialPlay.playDate).toISOString().split("T")[0]
    : "";

  const displayDate = userEnteredDate !== null ? userEnteredDate : initialDate;
  const border = machines.find((m) => m.id === machineId)?.border ?? null;
  const pastData = findPastPlays(
    pastPlays,
    {
      id: playId,
      createdDate: initialPlay.createdDate,
      dateKey: displayDate || dateKey({ ...initialPlay, playDate: null }),
      machineId,
      storeId: place.storeId,
      seatNumber: parseSeatNumber(place.seatText).value ?? null,
    },
    border
  );
  // ---

  // null なら未設定に戻す
  const changeMachine = (machine: Machine | null) => {
    setMachineId(machine?.id ?? "");
    void updatePlayFields(playId, { machineId: machine?.id ?? null, machine });
  };

  // 空にしたときは保存しない（日付なしの保存には未対応）
  const handleDateChange = async (value: string) => {
    setUserEnteredDate(value);
    if (!value) return;
    await updatePlayFields(playId, { playDate: new Date(value) });
    // 参加しているノリ打ちは日ごとに違う
    void noriuchi.reload();
  };

  return (
    // 店舗や遊技台の候補が下のカードに隠れないよう、重なり順を上げる
    <div className="card relative z-10 grid grid-cols-1 gap-2 p-2.5 sm:grid-cols-2 sm:gap-4 sm:p-5">
      <RotationLabel label="日付" inline>
        <div className="flex gap-2">
          <input
            type="date"
            className={`input min-w-0 flex-1 px-2 min-[360px]:px-3 ${
              displayDate ? "text-slate-900" : "text-slate-400"
            }`}
            value={displayDate}
            disabled={noriuchi.isLocked}
            onChange={(e) => void handleDateChange(e.target.value)}
          />
          <div className="relative w-24 shrink-0 min-[360px]:w-28">
            <input
              type="text"
              inputMode="numeric"
              autoComplete="off"
              enterKeyHint="done"
              aria-label="台番号"
              aria-invalid={!!place.seatError}
              aria-describedby={place.seatError ? `${id}-seat-error` : undefined}
              value={place.seatText}
              placeholder="台番号"
              onChange={(e) => place.changeSeat(e.target.value)}
              onBlur={place.blurSeat}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.nativeEvent.isComposing) {
                  e.currentTarget.blur();
                }
              }}
              className={`input text-right tabular-nums ${
                place.seatText ? "pr-10" : ""
              }`}
            />
            {place.seatText && (
              <span
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-500"
                aria-hidden
              >
                番台
              </span>
            )}
          </div>
        </div>
      </RotationLabel>
      <RotationLabel label="店舗" inline>
        <SearchPicker
          label="店舗"
          placeholder="店舗名で検索"
          items={stores}
          selectedId={place.storeId}
          onChange={(id) =>
            changeStore(stores.find((s) => s.id === id) ?? null)
          }
          onAdd={
            permissions.includes("STORE_CREATE")
              ? () => setAdding("store")
              : undefined
          }
        />
      </RotationLabel>
      <div className="sm:col-span-2">
        <RotationLabel label="遊技台" inline>
          <SearchPicker
            label="遊技台"
            placeholder="機種名で検索"
            items={machines}
            selectedId={machineId}
            onChange={(id) =>
              changeMachine(machines.find((m) => m.id === id) ?? null)
            }
            onAdd={
              permissions.includes("MACHINE_CREATE")
                ? () => setAdding("machine")
                : undefined
            }
            renderNote={(machine) =>
              machine.border !== null && (
                <span className="shrink-0 text-xs tabular-nums text-slate-500">
                  ボーダー {machine.border}
                </span>
              )
            }
          />
        </RotationLabel>
      </div>

      {pastData && (
        <PastPlays
          key={machineId}
          data={pastData}
          border={border}
          stores={stores}
          // 打っている途中に開き直したときは、記録の邪魔にならないよう畳んでおく
          defaultOpen={initialPlay.records.length === 0}
        />
      )}

      {adding && (
        <AddPlaceDialog
          kind={adding}
          machines={machines}
          stores={stores}
          onMachineAdded={(machine) => {
            rememberMachine(machine);
            changeMachine(machine);
            setAdding(null);
          }}
          onStoreAdded={(store) => {
            rememberStore(store);
            changeStore(store);
            setAdding(null);
          }}
          onClose={() => setAdding(null)}
        />
      )}
      {place.seatError && (
        <p
          id={`${id}-seat-error`}
          role="alert"
          className="text-xs font-medium text-rose-600 sm:col-span-2"
        >
          {place.seatError}
        </p>
      )}
      {place.status === "failed" && (
        <div role="alert" className="alert-error items-center sm:col-span-2">
          <FiAlertCircle className="h-4 w-4 shrink-0" />
          <span className="flex-1">店舗と台番号を保存できませんでした。</span>
          <button
            type="button"
            className="btn btn-danger btn-sm shrink-0"
            onClick={() => void place.retry()}
          >
            再試行
          </button>
        </div>
      )}
    </div>
  );
}
