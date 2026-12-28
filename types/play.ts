import { Machine } from "./machine";
import { Record } from "./record";
import { Store } from "./store";

export type Play = {
  id: string;
  userId: string; // Added userId
  machineId: string | null; // machineId can be null if no machine is selected
  createdDate: Date;
  playDate: Date | null; // playDate can be null
  average: number | null; // average can be null
  startCount: number | null; // startCount can be null
  investment: number | null; // 投資（円）
  payout: number | null; // 回収（円）
  savedUsed: number | null; // 使った貯玉（玉）
  savedAdded: number | null; // 預けた玉
  ballRate: number | null; // 貯玉を円に直すときに使った換金率（null なら等価）
  storeId: string | null;
  store: Store | null; // 店舗
  seatNumber: number | null; // 台番号
  memo: string | null; // メモ
  noriuchiId: string | null; // 含めているノリ打ち
  machine: Machine | null; // machine can be null
  records: Record[]; // Added records
};

// 一覧表示用（records を含まない）
export type PlaySummary = Omit<Play, "records">;
