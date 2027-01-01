import Loading from "@/app/components/common/loading";
import { DashboardHeading } from "@/app/components/admin/headings";

// この画面だけに使う。下の階層の画面に適用されないよう (home) に分けている
export default function AdminLoading() {
  return (
    <div className="page-wide">
      <DashboardHeading />
      <Loading />
    </div>
  );
}
