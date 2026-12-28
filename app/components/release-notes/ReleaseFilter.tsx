"use client";

import { useState } from "react";
import { FiChevronDown } from "react-icons/fi";

type Props = {
  items: { version: string; label: string; card: React.ReactNode }[];
};

// 表示するバージョンを選ぶ。バージョンが増えても場所を取らないよう、1 行の選択欄にする
export default function ReleaseFilter({ items }: Props) {
  const [selected, setSelected] = useState("");
  const shown = selected
    ? items.filter((item) => item.version === selected)
    : items;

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
          <option value="">すべてのバージョン（{items.length}件）</option>
          {items.map(({ version, label }) => (
            <option key={version} value={version}>
              {label}
            </option>
          ))}
        </select>
        <FiChevronDown
          aria-hidden
          className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
        />
      </div>

      <div className="space-y-3 sm:space-y-5">
        {shown.map(({ version, card }) => (
          <div key={version}>{card}</div>
        ))}
      </div>
    </>
  );
}
