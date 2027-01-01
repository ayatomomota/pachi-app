const currentVersion = process.env.NEXT_PUBLIC_APP_VERSION;

// リリースノートの見出し。読み込み中も同じものを表示する
export default function ReleaseNotesHeading({
  isAdmin = false,
}: {
  isAdmin?: boolean;
}) {
  return (
    <div>
      <p className="eyebrow">
        Release notes
      </p>
      <h1 className="page-title">
        リリースノート
      </h1>
      <p className="mt-2 text-sm text-slate-500">
        バージョンごとの主な変更点です。現在のバージョンは{" "}
        <span className="font-mono font-semibold text-slate-700">
          v{currentVersion}
        </span>{" "}
        です。
        {isAdmin && "「管理者向け」の内容は、管理者だけに表示されます。"}
      </p>
    </div>
  );
}
