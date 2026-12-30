export type Machine = {
  id: string;
  name: string;
  modelName: string | null; // 型式名
  keywords: string | null; // 検索用の読み仮名と略称
  pageUrl: string | null; // DMMぱちタウンの機種ページ
  border: number | null; // ボーダー（1,000円あたりの回転数）
};
