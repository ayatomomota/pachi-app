export type Store = {
  id: string;
  name: string;
  exchangeRate: number | null; // 換金率（100円あたりの玉数。null なら等価とみなす）
};
