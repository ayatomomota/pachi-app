import { FiExternalLink, FiShield, FiTag } from "react-icons/fi";
import type { ChangelogNotes, ChangelogRelease } from "@/app/release-notes/changelog";
import InlineMarkdown from "./InlineMarkdown";

// セクション名ごとの目印の色（-500 はライト・ダークの両方で使える）
const SECTION_DOT: Record<string, string> = {
  追加: "bg-emerald-500",
  変更: "bg-indigo-500",
  "改善（パフォーマンス）": "bg-violet-500",
  改善: "bg-violet-500",
  修正: "bg-amber-500",
  セキュリティ: "bg-orange-600",
  既知の問題: "bg-rose-500",
  内部: "bg-slate-400",
};

// 概要と、セクションごとの項目
const Notes = ({ notes }: { notes: ChangelogNotes }) => (
  <>
    {notes.summary.length > 0 && (
      <p className="text-sm leading-relaxed text-slate-600">
        {notes.summary.map((s, i) => (
          <InlineMarkdown key={i} text={s} />
        ))}
      </p>
    )}

    {notes.sections.map((section) => (
      <section key={section.title}>
        <h3 className="mb-2.5 flex items-center gap-2 text-sm font-semibold text-slate-900">
          <span
            className={`h-2 w-2 rounded-full ${SECTION_DOT[section.title] ?? "bg-slate-400"}`}
            aria-hidden
          />
          {section.title}
        </h3>
        <ul className="space-y-2 pl-4">
          {section.items.map((item, i) => (
            <li
              key={i}
              className="relative text-sm leading-relaxed text-slate-600 before:absolute before:-left-3 before:top-[0.6em] before:h-1 before:w-1 before:rounded-full before:bg-slate-300"
            >
              <InlineMarkdown text={item.text} />
              {item.children.length > 0 && (
                <ul className="mt-1.5 space-y-1 border-l border-slate-200 pl-3">
                  {item.children.map((child, j) => (
                    <li key={j} className="text-slate-500">
                      <InlineMarkdown text={child} />
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
      </section>
    ))}
  </>
);

type Props = {
  release: ChangelogRelease;
  isLatest: boolean;
  isCurrent: boolean;
};

export default function ReleaseCard({ release, isLatest, isCurrent }: Props) {
  return (
    <article
      id={`v${release.version}`}
      className="card scroll-mt-24 overflow-hidden"
    >
      <header className="flex flex-wrap items-center gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
        <h2 className="flex items-center gap-2 text-xl font-bold tracking-tight text-slate-900">
          <FiTag className="h-4 w-4 text-indigo-500 dark:text-indigo-400" />v
          {release.version}
        </h2>
        {release.date && (
          <time className="text-sm tabular-nums text-slate-500">
            {release.date}
          </time>
        )}
        {isLatest && (
          <span className="badge bg-indigo-50 text-indigo-700">最新</span>
        )}
        {isCurrent && !isLatest && (
          <span className="badge bg-emerald-50 text-emerald-700">
            現在のバージョン
          </span>
        )}
        {release.compareUrl && (
          <a
            href={release.compareUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-ghost btn-sm ml-auto"
          >
            変更差分
            <FiExternalLink className="h-3.5 w-3.5" />
          </a>
        )}
      </header>

      <div className="space-y-6 px-5 py-5 sm:px-6">
        {release.summary.length + release.sections.length > 0 && (
          <Notes notes={release} />
        )}
        {release.admin && (
          <div className="space-y-6 rounded-xl bg-slate-50 p-4 ring-1 ring-slate-200/70">
            <p className="badge bg-indigo-50 text-indigo-700">
              <FiShield className="h-3 w-3" />
              管理者向け
            </p>
            <Notes notes={release.admin} />
          </div>
        )}
      </div>
    </article>
  );
}
