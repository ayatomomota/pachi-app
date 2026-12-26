import { Suspense } from "react";
import { requireUser } from "@/lib/auth";
import {
  buildMachineBalances,
  buildMachineStats,
  buildMonthly,
  buildStoreStats,
  buildSummary,
  getMyPageData,
} from "./stats";
import ProfileCard from "../components/mypage/ProfileCard";
import StatTiles from "../components/mypage/StatTiles";
import BalanceSection from "../components/mypage/BalanceSection";
import MonthlyChart from "../components/mypage/MonthlyChart";
import MachineStats from "../components/mypage/MachineStats";
import StoreStats from "../components/mypage/StoreStats";
import RecentPlays from "../components/mypage/RecentPlays";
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
  const { user, memberDays, plays } = await getMyPageData(currentUser.id);
  const summary = buildSummary(plays);
  const months = buildMonthly(plays);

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

      <ProfileCard
        name={user?.name ?? null}
        email={currentUser.email ?? user?.email ?? ""}
        createdDate={user?.createdDate ?? null}
        days={memberDays}
      />

      <StatTiles summary={summary} />

      <div className="grid grid-cols-1 gap-3 sm:gap-6 lg:grid-cols-2">
        <MonthlyChart
          months={months}
          overallAverage={summary.overallAverage}
        />
        <MachineStats machines={buildMachineStats(plays)} />
      </div>

      <BalanceSection
        summary={summary}
        months={months}
        machines={buildMachineBalances(plays)}
      />

      <StoreStats stores={buildStoreStats(plays)} />

      <RecentPlays plays={plays.slice(0, 5)} />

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
