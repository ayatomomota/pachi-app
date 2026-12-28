import { useState } from "react";
import { parseSeatNumber } from "@/lib/store";
import type { Play, Store } from "@/types";
import { usePlayAutosave } from "./usePlayAutosave";

type Place = Pick<Play, "storeId" | "store" | "seatNumber">;

// 店舗と台番号の入力と自動保存を管理するフック
export const usePlace = (
  playId: string,
  { storeId, store, seatNumber }: Place
) => {
  const { initial, status, update, cancel, flush } = usePlayAutosave<Place>(
    playId,
    { storeId, store, seatNumber }
  );
  const [selectedId, setSelectedId] = useState(initial.storeId ?? "");
  const [seatText, setSeatText] = useState(initial.seatNumber?.toString() ?? "");
  const { value: seat, error: seatError } = parseSeatNumber(seatText);

  const changeStore = (next: Store | null) => {
    setSelectedId(next?.id ?? "");
    update({ storeId: next?.id ?? null, store: next });
    void flush();
  };

  const changeSeat = (text: string) => {
    setSeatText(text);
    const { value, error } = parseSeatNumber(text);
    if (error !== undefined) return cancel();
    update({ seatNumber: value });
  };

  const blurSeat = () => {
    if (seat !== undefined) setSeatText(seat?.toString() ?? "");
    void flush();
  };

  return {
    storeId: selectedId, // 未設定なら空文字
    changeStore,
    seatText,
    seatError,
    changeSeat,
    blurSeat,
    status,
    retry: flush,
  };
};

export type PlaceState = ReturnType<typeof usePlace>;
