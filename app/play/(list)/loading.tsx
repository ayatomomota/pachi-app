import Loading from "@/app/components/common/loading";
import PlayListHeading from "@/app/components/play/PlayListHeading";

export default function PlayListLoading() {
  return (
    <div className="page space-y-3 sm:space-y-6">
      <PlayListHeading />
      <Loading />
    </div>
  );
}
