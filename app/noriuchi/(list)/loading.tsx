import Loading from "@/app/components/common/loading";
import NoriuchiIntro from "@/app/components/noriuchi/NoriuchiIntro";

// 一覧だけに使う。招待の画面（/noriuchi/join）に適用されないよう (list) に分けている
export default function NoriuchiListLoading() {
  return (
    <div className="page max-w-3xl">
      <NoriuchiIntro />
      <Loading />
    </div>
  );
}
