import Loading from "@/app/components/common/loading";
import { MachinesHeading } from "@/app/components/admin/headings";

export default function MachinesLoading() {
  return (
    <div className="page-wide">
      <MachinesHeading />
      <Loading />
    </div>
  );
}
