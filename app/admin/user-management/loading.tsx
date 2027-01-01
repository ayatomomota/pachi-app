import Loading from "@/app/components/common/loading";
import { UsersHeading } from "@/app/components/admin/headings";

export default function UsersLoading() {
  return (
    <div className="page-wide">
      <UsersHeading />
      <Loading />
    </div>
  );
}
