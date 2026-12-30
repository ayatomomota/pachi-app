import type { Metadata } from "next";
import { FiFileText } from "react-icons/fi";
import ReleaseCard from "../components/release-notes/ReleaseCard";
import ReleaseFilter from "../components/release-notes/ReleaseFilter";
import { getCurrentUser, isAdmin } from "@/lib/auth";
import { getChangelog } from "./changelog";

export const metadata: Metadata = {
  title: "リリースノート | パチンコ記録",
};

const currentVersion = process.env.NEXT_PUBLIC_APP_VERSION;

export default async function ReleaseNotesPage() {
  const admin = await isAdmin(await getCurrentUser());
  const releases = await getChangelog({ includeAdmin: admin });

  return (
    <div className="page max-w-3xl space-y-3 sm:space-y-6">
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
          {admin && "「管理者向け」の内容は、管理者だけに表示されます。"}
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
        <ReleaseFilter
          items={releases.map((r, i) => ({
            version: r.version,
            label: `v${r.version}${r.date ? `（${r.date}）` : ""}`,
            card: (
              <ReleaseCard
                release={r}
                isLatest={i === 0}
                isCurrent={r.version === currentVersion}
              />
            ),
          }))}
        />
      )}
    </div>
  );
}
