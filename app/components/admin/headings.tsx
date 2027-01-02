import BackAdmin from "./BackAdmin";
import Header from "./Header";

// 各画面の見出し。読み込み中（loading.tsx）も同じものを表示し、文言や位置が変わらないようにする

export const DashboardHeading = () => <Header title="管理者ダッシュボード" />;

export const MachinesHeading = () => (
  <>
    <BackAdmin />
    <Header title="遊技台の管理" />
  </>
);

export const StoresHeading = () => (
  <>
    <BackAdmin />
    <Header title="店舗の管理" />
  </>
);

export const UsersHeading = () => (
  <>
    <BackAdmin />
    <Header title="ユーザー管理" />
  </>
);
