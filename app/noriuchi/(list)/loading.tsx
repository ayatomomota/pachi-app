import Loading from "@/app/components/common/loading";

// 一覧だけに使う。招待の画面（/noriuchi/join）に適用されないよう (list) に分けている
export default function NoriuchiListLoading() {
  return (
    <div className="page max-w-3xl">
      <h1 className="page-title mb-3 sm:mb-6">ノリ打ち</h1>
      <Loading />
    </div>
  );
}
