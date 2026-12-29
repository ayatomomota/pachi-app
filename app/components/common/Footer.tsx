import Link from "next/link";

const version = process.env.NEXT_PUBLIC_APP_VERSION;
const commit = process.env.NEXT_PUBLIC_COMMIT_SHA;
const buildDate = process.env.NEXT_PUBLIC_BUILD_DATE;

// 全ページ共通のフッター（アプリのバージョンを表示）
// iPhone の画面の角の丸みで見切れないよう、左右と下は余白を広めに取る
export default function Footer() {
  const built = buildDate
    ? new Date(buildDate).toLocaleString("ja-JP", { timeZone: "Asia/Tokyo" })
    : null;

  return (
    <footer className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-6 pb-[calc(2rem+env(safe-area-inset-bottom))] pt-4 text-xs sm:pt-8 text-slate-400 lg:px-8">
      <span>© パチンコ記録</span>
      <Link
        href="/release-notes"
        className="badge bg-slate-100 font-mono text-slate-500 transition-colors hover:bg-indigo-50 hover:text-indigo-600 dark:hover:text-indigo-400"
        title={`リリースノートを見る${built ? `（ビルド日時：${built}）` : ""}`}
      >
        v{version}
        {commit && <span className="text-slate-400">· {commit}</span>}
      </Link>
    </footer>
  );
}
