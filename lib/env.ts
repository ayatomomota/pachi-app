// 開発サーバー（npm run dev）で動いているか。本番のビルドでは必ず false になる
export const isDevelopment = process.env.NODE_ENV === "development";

// ホーム画面のアイコンの下に出る名前。本番のアプリと見分けられるようにする
export const APP_SHORT_NAME = isDevelopment ? "【開発】記録" : "パチンコ記録";
