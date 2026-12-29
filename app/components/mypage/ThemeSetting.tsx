"use client";
import { useSyncExternalStore } from "react";
import { FiMonitor, FiMoon, FiSun } from "react-icons/fi";

const THEMES = [
  { value: "system", label: "自動", icon: FiMonitor },
  { value: "light", label: "ライト", icon: FiSun },
  { value: "dark", label: "ダーク", icon: FiMoon },
] as const;

type Theme = (typeof THEMES)[number]["value"];

const STORAGE_KEY = "theme";
const CHANGE_EVENT = "themechange"; // layout のスクリプトが受け取り、画面に適用する

const readTheme = (): Theme => {
  const saved = localStorage.getItem(STORAGE_KEY);
  return saved === "light" || saved === "dark" ? saved : "system";
};

const subscribe = (listener: () => void) => {
  window.addEventListener(CHANGE_EVENT, listener);
  return () => window.removeEventListener(CHANGE_EVENT, listener);
};

const selectTheme = (theme: Theme) => {
  if (theme === "system") localStorage.removeItem(STORAGE_KEY);
  else localStorage.setItem(STORAGE_KEY, theme);
  window.dispatchEvent(new Event(CHANGE_EVENT));
};

// テーマの切り替え。「自動」は端末の設定に合わせる
export default function ThemeSetting() {
  // サーバーでは設定が分からないので、表示されるまでは何も選ばない
  const current = useSyncExternalStore(subscribe, readTheme, () => null);

  return (
    <div
      role="radiogroup"
      aria-label="テーマ"
      className="flex shrink-0 rounded-lg bg-slate-100 p-0.5"
    >
      {THEMES.map(({ value, label, icon: Icon }) => {
        const isSelected = value === current;
        return (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={isSelected}
            onClick={() => selectTheme(value)}
            className={`flex items-center gap-1 whitespace-nowrap rounded-md px-2 py-1.5 text-xs font-semibold transition-colors ${
              isSelected ? "bg-surface text-indigo-700 shadow-sm" : "text-slate-500"
            }`}
          >
            <Icon className="hidden h-3.5 w-3.5 min-[360px]:block" aria-hidden />
            {label}
          </button>
        );
      })}
    </div>
  );
}
