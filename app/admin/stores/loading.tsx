import Loading from "@/app/components/common/loading";
import { StoresHeading } from "@/app/components/admin/headings";

export default function StoresLoading() {
  return (
    <div className="page-wide">
      <StoresHeading />
      <Loading />
    </div>
  );
}
