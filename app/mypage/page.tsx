import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  buildMachineStats,
  buildMonthly,
  buildSummary,
  getMyPageData,
} from "./stats";
import ProfileCard from "../components/mypage/ProfileCard";
import StatTiles from "../components/mypage/StatTiles";
import MonthlyChart from "../components/mypage/MonthlyChart";
import MachineStats from "../components/mypage/MachineStats";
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
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (!claims) redirect("/auth/login");

  const { user, memberDays, plays } = await getMyPageData(claims.sub);
  const summary = buildSummary(plays);

  return (
    <div className="page space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
          My page
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          マイページ
        </h1>
      </div>

      <ProfileCard
        name={user?.name ?? null}
        email={(claims.email as string | undefined) ?? user?.email ?? ""}
        createdDate={user?.createdDate ?? null}
        days={memberDays}
      />

      <StatTiles summary={summary} />

      <div className="grid gap-6 lg:grid-cols-2">
        <MonthlyChart
          months={buildMonthly(plays)}
          overallAverage={summary.overallAverage}
        />
        <MachineStats machines={buildMachineStats(plays)} />
      </div>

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
