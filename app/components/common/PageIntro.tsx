// 画面の見出しと説明。読み込み中（loading.tsx）も同じものを表示し、位置が動かないようにする
export default function PageIntro({
  title,
  text,
}: {
  title: string;
  text: string;
}) {
  return (
    <>
      <h1 className="page-title mb-1">{title}</h1>
      <p className="mb-3 text-sm text-slate-500">{text}</p>
    </>
  );
}
