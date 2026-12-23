import type { Metadata } from "next";
import { FiFileText } from "react-icons/fi";
import ReleaseCard from "../components/release-notes/ReleaseCard";
import { getChangelog } from "./changelog";

export const metadata: Metadata = {
  title: "リリースノート | パチンコ記録",
};

const currentVersion = process.env.NEXT_PUBLIC_APP_VERSION;

export default async function ReleaseNotesPage() {
  const releases = await getChangelog();

  return (
    <div className="page max-w-3xl space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
          Release notes
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          リリースノート
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          バージョンごとの主な変更点です。現在のバージョンは{" "}
          <span className="font-mono font-semibold text-slate-700">
            v{currentVersion}
          </span>{" "}
          です。
        </p>
      </div>

      {releases.length === 0 ? (
        <div className="card flex flex-col items-center gap-3 px-6 py-14 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
            <FiFileText className="h-6 w-6" />
          </span>
          <p className="text-sm text-slate-500">
            リリースノートを読み込めませんでした。
          </p>
        </div>
      ) : (
        <>
          {/* バージョンへのジャンプ */}
          <nav aria-label="バージョン一覧" className="flex flex-wrap gap-2">
            {releases.map((r) => (
              <a
                key={r.version}
                href={`#v${r.version}`}
                className="badge bg-surface py-1 font-mono text-slate-600 ring-1 ring-slate-200 transition-colors hover:text-indigo-600 hover:ring-indigo-200 dark:hover:text-indigo-400"
              >
                v{r.version}
              </a>
            ))}
          </nav>

          <div className="space-y-5">
            {releases.map((r, i) => (
              <ReleaseCard
                key={r.version}
                release={r}
                isLatest={i === 0}
                isCurrent={r.version === currentVersion}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
