import { redirect } from "next/navigation";

// サーバー側で即座にリダイレクトする（クライアントJSの読み込みを待たない）
export default function Home() {
  redirect("/play");
}
