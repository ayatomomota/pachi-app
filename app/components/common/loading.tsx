export default function Loading() {
  return (
    <div className="animate-fade-in flex flex-col items-center justify-center gap-3 py-12">
      <div
        className="h-10 w-10 animate-spin rounded-full border-[3px] border-indigo-100 border-t-indigo-600"
        role="status"
        aria-label="読み込み中"
      >
        <span className="sr-only">Loading...</span>
      </div>
      <p className="text-xs font-medium tracking-wide text-slate-400">
        読み込み中…
      </p>
    </div>
  );
}
