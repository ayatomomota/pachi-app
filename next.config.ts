import type { NextConfig } from "next";
import { execSync } from "node:child_process";
import { networkInterfaces } from "node:os";
import packageJson from "./package.json";

// ビルド時のコミットハッシュ（git が使えない環境では Vercel の環境変数、なければ空）
const commitSha = (() => {
  if (process.env.VERCEL_GIT_COMMIT_SHA) {
    return process.env.VERCEL_GIT_COMMIT_SHA.slice(0, 7);
  }
  try {
    return execSync("git rev-parse --short HEAD", { stdio: ["ignore", "pipe", "ignore"] })
      .toString()
      .trim();
  } catch {
    return "";
  }
})();

// 同じ Wi-Fi のスマホから開発サーバーを開けるよう、この PC の IP アドレスを許可する
// （許可しないと、IP アドレスで開いたときに JavaScript の読み込みが拒否される。本番には影響しない）
const localAddresses = Object.values(networkInterfaces())
  .flatMap((addresses) => addresses ?? [])
  .filter((address) => address.family === "IPv4" && !address.internal)
  .map((address) => address.address);

const nextConfig: NextConfig = {
  allowedDevOrigins: localAddresses,
  // 開発サーバーが AGENTS.md を自動で作らないようにする
  agentRules: false,
  experimental: { agentUpgrade: false },
  // バージョン表示用にビルド時の情報を埋め込む
  env: {
    NEXT_PUBLIC_APP_VERSION: packageJson.version,
    NEXT_PUBLIC_COMMIT_SHA: commitSha,
    NEXT_PUBLIC_BUILD_DATE: new Date().toISOString(),
  },
  // metadata を後から送らず、必ず <head> に出力する。
  // <body> に入るとブラウザが manifest を認識せず、ホーム画面のアプリとして開けない
  htmlLimitedBots: /.*/,
  // リリースノートページが実行時に読む CHANGELOG.md をデプロイ成果物に含める
  outputFileTracingIncludes: {
    "/release-notes": ["./CHANGELOG.md"],
  },
};

export default nextConfig;
