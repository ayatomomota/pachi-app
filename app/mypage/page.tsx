import { FiTool } from "react-icons/fi";

export default function MyPage() {
  return (
    <div className="page">
      <div className="card flex flex-col items-center gap-3 px-6 py-16 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
          <FiTool className="h-6 w-6" />
        </span>
        <h1 className="text-lg font-semibold text-slate-900">マイページ</h1>
        <p className="text-sm text-slate-500">現在開発中です。もうしばらくお待ちください。</p>
      </div>
    </div>
  );
}
