import BackLink from "../common/BackLink";

// 各画面の見出し。読み込み中（loading.tsx）も同じものを表示し、文言や位置が変わらないようにする

export const MyPageHeading = () => (
  <div>
    <p className="eyebrow">
      My page
    </p>
    <h1 className="page-title">
      マイページ
    </h1>
  </div>
);

const SubHeading = ({ title }: { title: string }) => (
  <>
    <BackLink href="/mypage">マイページに戻る</BackLink>
    <h1 className="page-title mb-3 sm:mb-6">{title}</h1>
  </>
);

export const YearHeading = () => <SubHeading title="年間のまとめ" />;

export const PasswordHeading = () => <SubHeading title="パスワードの変更" />;
