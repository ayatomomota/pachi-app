import Loading from "@/app/components/common/loading";
import SavedBallsIntro from "@/app/components/saved-balls/SavedBallsIntro";

export default function SavedBallsLoading() {
  return (
    <div className="page max-w-3xl">
      <SavedBallsIntro />
      <Loading />
    </div>
  );
}
