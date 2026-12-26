import type { NextConfig } from "next";
import { execSync } from "node:child_process";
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

const nextConfig: NextConfig = {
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
