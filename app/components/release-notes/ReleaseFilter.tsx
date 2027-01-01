"use client";

import { useState } from "react";
import { FiChevronDown } from "react-icons/fi";
import type { ChangelogRelease } from "@/app/release-notes/changelog";
import ReleaseCard from "./ReleaseCard";

const currentVersion = process.env.NEXT_PUBLIC_APP_VERSION;

const INITIAL_COUNT = 5; // 最初に表示する件数
const MORE_COUNT = 10; // 「もっと見る」で増やす件数

type Props = {
  releases: ChangelogRelease[]; // 新しい順
};

// 表示するバージョンを選ぶ。バージョンが増えても場所を取らないよう、1 行の選択欄にする
export default function ReleaseFilter({ releases }: Props) {
  const [selected, setSelected] = useState("");
  const [count, setCount] = useState(INITIAL_COUNT);
  const shown = selected
    ? releases.filter((release) => release.version === selected)
    : releases.slice(0, count);
  const restCount = selected ? 0 : releases.length - shown.length;

  return (
    <>
      <div className="relative sm:max-w-xs">
        <select
          aria-label="表示するバージョン"
          autoComplete="off"
          value={selected}
          onChange={(e) => setSelected(e.target.value)}
          className="input cursor-pointer appearance-none pr-10"
        >
          <option value="">すべてのバージョン（{releases.length}件）</option>
          {releases.map(({ version, date }) => (
            <option key={version} value={version}>
              v{version}
              {date && `（${date}）`}
            </option>
          ))}
        </select>
        <FiChevronDown
          aria-hidden
          className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
        />
      </div>

      <div className="space-y-3 sm:space-y-5">
        {shown.map((release) => (
          <ReleaseCard
            key={release.version}
            release={release}
            isLatest={release === releases[0]}
            isCurrent={release.version === currentVersion}
          />
        ))}
      </div>

      {restCount > 0 && (
        <button
          type="button"
          className="btn btn-secondary w-full"
          onClick={() => setCount((prev) => prev + MORE_COUNT)}
        >
          もっと見る（残り{restCount}件）
        </button>
      )}
    </>
  );
}
