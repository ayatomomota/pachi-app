import Loading from "@/app/components/common/loading";
import { YearHeading } from "@/app/components/mypage/headings";

export default function YearLoading() {
  return (
    <div className="page">
      <YearHeading />
      <Loading />
    </div>
  );
}
