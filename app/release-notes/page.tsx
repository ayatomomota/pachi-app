import type { Metadata } from "next";
import { FiFileText } from "react-icons/fi";
import ReleaseFilter from "../components/release-notes/ReleaseFilter";
import ReleaseNotesHeading from "../components/release-notes/ReleaseNotesHeading";
import { getCurrentUser, isAdmin } from "@/lib/auth";
import { getChangelog } from "./changelog";

export const metadata: Metadata = {
  title: "リリースノート | パチンコ記録",
};

export default async function ReleaseNotesPage() {
  const admin = await isAdmin(await getCurrentUser());
  const releases = await getChangelog({ includeAdmin: admin });

  return (
    <div className="page max-w-3xl space-y-3 sm:space-y-6">
      <ReleaseNotesHeading isAdmin={admin} />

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
        <ReleaseFilter releases={releases} />
      )}
    </div>
  );
}
