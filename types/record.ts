export type Record = {
  id: string;
  total: number;
  diff: number | null; // null なら大当たり後の再開（total がその回転数）
  playId: string;
};
