import Loading from "../components/common/loading";
import ReleaseNotesHeading from "../components/release-notes/ReleaseNotesHeading";

// 管理者かどうかの確認を待つ間も、開いたことがすぐ分かるようにする
export default function ReleaseNotesLoading() {
  return (
    <div className="page max-w-3xl space-y-3 sm:space-y-6">
      <ReleaseNotesHeading />
      <Loading />
    </div>
  );
}
