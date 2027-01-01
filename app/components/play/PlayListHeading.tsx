import { FiPlus } from "react-icons/fi";

// 遊技履歴の見出しと「新しい記録」のボタン。
// 読み込み中は onCreate を渡さず、見出しの位置が動かないよう、ボタンの場所だけを空けておく
export default function PlayListHeading({
  onCreate,
}: {
  onCreate?: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-2 sm:items-end">
      <div>
        <p className="eyebrow">
          History
        </p>
        <h1 className="page-title">
          遊技履歴
        </h1>
      </div>
      <button
        type="button"
        className={`btn btn-primary px-3 sm:px-4 ${onCreate ? "" : "invisible"}`}
        onClick={onCreate}
      >
        <FiPlus className="h-4 w-4" />
        新しい記録
      </button>
    </div>
  );
}
