import Loading from "@/app/components/common/loading";
import { PasswordHeading } from "@/app/components/mypage/headings";

export default function PasswordLoading() {
  return (
    <div className="page max-w-md">
      <PasswordHeading />
      <Loading />
    </div>
  );
}
