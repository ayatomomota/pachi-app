import type { MetadataRoute } from "next";
import { APP_SHORT_NAME } from "@/lib/env";

// ホーム画面に追加したとき、アドレスバーのない全画面のアプリとして開くための設定
export default function manifest(): MetadataRoute.Manifest {
  const icon = { type: "image/png", purpose: "any" } as const;
  return {
    id: "/",
    name: APP_SHORT_NAME,
    short_name: APP_SHORT_NAME,
    description: "パチンコの回転数と収支を記録するアプリです。",
    lang: "ja",
    start_url: "/play",
    scope: "/",
    display: "standalone",
    background_color: "#f6f7fb",
    theme_color: "#f6f7fb",
    icons: [
      { ...icon, src: "/icons/icon-192.png", sizes: "192x192" },
      { ...icon, src: "/icons/icon-512.png", sizes: "512x512" },
      {
        ...icon,
        src: "/icons/icon-512.png",
        sizes: "512x512",
        purpose: "maskable",
      },
    ],
  };
}
