"use client";

import { useEffect, useState } from "react";
import { FiMonitor, FiMoon, FiSun } from "react-icons/fi";
import { THEME_COLORS } from "@/lib/theme";

type Theme = "system" | "light" | "dark";

const STORAGE_KEY = "theme";
const ORDER: Theme[] = ["system", "light", "dark"];
const LABELS: Record<Theme, string> = {
  system: "テーマ：システム設定",
  light: "テーマ：ライト",
  dark: "テーマ：ダーク",
};

const prefersDark = () =>
  window.matchMedia("(prefers-color-scheme: dark)").matches;

const applyTheme = (theme: Theme) => {
  const dark = theme === "dark" || (theme === "system" && prefersDark());
  document.documentElement.classList.toggle("dark", dark);
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", dark ? THEME_COLORS.dark : THEME_COLORS.light);
};

const readTheme = (): Theme => {
  const saved = localStorage.getItem(STORAGE_KEY);
  return saved === "light" || saved === "dark" ? saved : "system";
};

// テーマ切り替えボタン（システム → ライト → ダーク の順に切り替え）
export default function ThemeToggle() {
  const [theme, setTheme] = useState<Theme | null>(null);

  useEffect(() => {
    // 初期値は layout の inline スクリプトが適用済みの設定を読むだけ
    setTheme(readTheme()); // eslint-disable-line react-hooks/set-state-in-effect
  }, []);

  // システム設定に従う場合は OS 側の変更に追従する
  useEffect(() => {
    if (theme !== "system") return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => applyTheme("system");
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [theme]);

  const cycle = () => {
    const next = ORDER[(ORDER.indexOf(theme ?? "system") + 1) % ORDER.length];
    if (next === "system") localStorage.removeItem(STORAGE_KEY);
    else localStorage.setItem(STORAGE_KEY, next);
    applyTheme(next);
    setTheme(next);
  };

  const current = theme ?? "system";
  const Icon =
    current === "light" ? FiSun : current === "dark" ? FiMoon : FiMonitor;

  return (
    <button
      type="button"
      onClick={cycle}
      aria-label={LABELS[current]}
      title={LABELS[current]}
      className="btn btn-ghost btn-icon h-9 w-9"
    >
      {/* マウント前は描画しない（サーバーとクライアントでアイコンがずれるため） */}
      {theme && <Icon className="h-4 w-4" />}
    </button>
  );
}
