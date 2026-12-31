import { Suspense } from "react";
import { requireUser } from "@/lib/auth";
import { getMyPageData } from "./data";
import { buildYearRange } from "./stats";
import Dashboard from "../components/mypage/Dashboard";
import YearLink from "../components/mypage/YearLink";
import SavedBallsLink from "../components/mypage/SavedBallsLink";
import ProfileCard from "../components/mypage/ProfileCard";
import GoogleLinkSection from "../components/mypage/GoogleLinkSection";
import AccountSettings from "../components/mypage/AccountSettings";

type Props = {
  searchParams: Promise<{
    google?: string | string[];
    google_error?: string | string[];
  }>;
};

export default async function MyPage({ searchParams }: Props) {
  const { google, google_error: googleError } = await searchParams;
  const currentUser = await requireUser();
  const { user, memberDays, plays, adjustments, stores, savedBalls, today } =
    await getMyPageData(currentUser.id);

  return (
    <div className="page space-y-3 sm:space-y-6">
      <div>
        <p className="eyebrow">
          My page
        </p>
        <h1 className="page-title">
          マイページ
        </h1>
      </div>

      <Dashboard plays={plays} adjustments={adjustments} today={today} />
      <YearLink
        year={buildYearRange([...plays, ...adjustments], today).initial}
      />
      <SavedBallsLink stores={stores} savedBalls={savedBalls} />

      <h2 className="pt-3 text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
        アカウント
      </h2>
      <ProfileCard
        id={currentUser.id}
        iconUpdatedAt={user?.iconUpdatedAt ?? null}
        name={user?.name ?? null}
        email={currentUser.email ?? user?.email ?? ""}
        createdDate={user?.createdDate ?? null}
        days={memberDays}
      />

      <Suspense fallback={<div className="card h-40 animate-pulse" />}>
        <GoogleLinkSection
          errorCode={googleError ? String(googleError) : null}
          justLinked={google === "linked"}
        />
      </Suspense>

      <AccountSettings />
    </div>
  );
}
