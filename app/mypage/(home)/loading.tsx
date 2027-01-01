import Loading from "@/app/components/common/loading";
import { MyPageHeading } from "@/app/components/mypage/headings";

// この画面だけに使う。下の階層の画面に適用されないよう (home) に分けている
export default function MyPageLoading() {
  return (
    <div className="page space-y-3 sm:space-y-6">
      <MyPageHeading />
      <Loading />
    </div>
  );
}
