import BackAdmin from "./BackAdmin";
import Header from "./Header";

// 各画面の見出し。読み込み中（loading.tsx）も同じものを表示し、文言や位置が変わらないようにする

export const DashboardHeading = () => (
  <Header
    title="管理者ダッシュボード"
    description="サイト全体の利用状況の確認と管理を行います。"
  />
);

export const MachinesHeading = () => (
  <>
    <BackAdmin />
    <Header
      title="遊技台の管理"
      description="新しい遊技台の登録や、既存の台の情報を管理します。"
    />
  </>
);

export const StoresHeading = () => (
  <>
    <BackAdmin />
    <Header
      title="店舗の管理"
      description="記録画面で選べる店舗の追加・編集・削除を行います。"
    />
  </>
);

export const UsersHeading = () => (
  <>
    <BackAdmin />
    <Header title="ユーザー管理" description="ユーザーの情報を管理します。" />
  </>
);
