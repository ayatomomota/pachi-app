import BackLink from "@/app/components/common/BackLink";
import Loading from "@/app/components/common/loading";

export default function NoriuchiLoading() {
  return (
    <div className="page max-w-3xl">
      <BackLink href="/play">遊技履歴に戻る</BackLink>
      <h1 className="page-title">ノリ打ち</h1>
      <Loading />
    </div>
  );
}
