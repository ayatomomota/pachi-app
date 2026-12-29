import type { NextConfig } from "next";
import { networkInterfaces } from "node:os";
import packageJson from "./package.json";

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
  // ヘッダーとリリースノートに、現在のバージョンを表示する
  env: { NEXT_PUBLIC_APP_VERSION: packageJson.version },
  // metadata を後から送らず、必ず <head> に出力する。
  // <body> に入るとブラウザが manifest を認識せず、ホーム画面のアプリとして開けない
  htmlLimitedBots: /.*/,
  // リリースノートページが実行時に読む CHANGELOG.md をデプロイ成果物に含める
  outputFileTracingIncludes: {
    "/release-notes": ["./CHANGELOG.md"],
  },
};

export default nextConfig;
