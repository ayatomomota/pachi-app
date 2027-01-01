import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Header from "./components/header/Header";
import BottomNav from "./components/common/BottomNav";
import { APP_SHORT_NAME, isDevelopment } from "@/lib/env";
import { STARTUP_IMAGES } from "@/lib/startupImages";
import { THEME_COLORS } from "@/lib/theme";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// 描画前にテーマを適用して、読み込み時の白いちらつきを防ぐ。
// 画面上部（時計などの部分）の色も合わせる。React が管理すると画面の移動で元に戻るため、ここで作る。
// マイページで切り替えたとき（themechange）と、端末の設定が変わったときにも適用し直す
const themeScript = `(function(){try{var q=window.matchMedia("(prefers-color-scheme: dark)");var m=document.createElement("meta");m.name="theme-color";document.head.appendChild(m);var f=function(){var t=localStorage.getItem("theme");var d=t==="dark"||(t!=="light"&&q.matches);document.documentElement.classList.toggle("dark",d);m.content=d?"${THEME_COLORS.dark}":"${THEME_COLORS.light}"};f();q.addEventListener("change",f);window.addEventListener("themechange",f)}catch(e){}})()`;

// iOS の Chrome は自動入力のため、フォームや入力欄に目印の属性を足す。
// 開発中はこれが表示の食い違いとしてエラーになるので、足されたら取り除く（本番には含めない）
const devScript = `new MutationObserver(function(records){records.forEach(function(r){r.target.removeAttribute("__gcruniqueid")})}).observe(document,{subtree:true,attributes:true,attributeFilter:["__gcruniqueid"]})`;

export const metadata: Metadata = {
  title: "パチンコ記録",
  description: "パチンコ記録用アプリです。",
  appleWebApp: {
    title: APP_SHORT_NAME,
    statusBarStyle: "default",
    startupImage: STARTUP_IMAGES,
  },
  // Next.js は標準の mobile-web-app-capable だけを出力する。iOS の起動画面には、こちらも必要
  other: { "apple-mobile-web-app-capable": "yes" },
  formatDetection: { telephone: false }, // iOS が回転数や金額を電話番号とみなすのを防ぐ
};

// 画面の端まで使う。ホームバーやカメラと重なる部分は、env(safe-area-inset-*) で余白を取る
export const viewport: Viewport = { viewportFit: "cover" };

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        {isDevelopment && (
          <script dangerouslySetInnerHTML={{ __html: devScript }} />
        )}
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} flex min-h-screen flex-col antialiased`}
        suppressHydrationWarning // 拡張機能が body に属性を足しても警告を出さない
      >
        <Header />
        <div className="flex flex-1 flex-col">{children}</div>
        <BottomNav />
      </body>
    </html>
  );
}
