import { readFile } from "node:fs/promises";
import path from "node:path";

// CHANGELOG.md（Keep a Changelog 形式）を構造化して読み込む（サーバー専用）

export type ChangelogItem = {
  text: string;
  children: string[];
};

export type ChangelogSection = {
  title: string; // 追加 / 変更 / 修正 など
  items: ChangelogItem[];
};

export type ChangelogNotes = {
  summary: string[];
  sections: ChangelogSection[];
};

export type ChangelogRelease = ChangelogNotes & {
  version: string;
  date: string | null;
  admin: ChangelogNotes | null; // 管理者向けの内容（なければ null）
  compareUrl: string | null;
};

const CHANGELOG_PATH = path.join(process.cwd(), "CHANGELOG.md");

// 管理者だけに見せる段落と項目の先頭に付ける目印
const ADMIN_MARK = "【管理者】";

const stripMark = (text: string) =>
  text.startsWith(ADMIN_MARK) ? text.slice(ADMIN_MARK.length).trim() : null;

// 項目を加える先のセクション（なければ作る）
const sectionOf = (notes: ChangelogNotes, title: string) => {
  const last = notes.sections.at(-1);
  if (last?.title === title) return last;
  const section: ChangelogSection = { title, items: [] };
  notes.sections.push(section);
  return section;
};

export const parseChangelog = (markdown: string): ChangelogRelease[] => {
  const releases: ChangelogRelease[] = [];
  const links = new Map<string, string>();
  let release: ChangelogRelease | null = null;
  let title: string | null = null; // 読んでいるセクションの見出し
  let item: ChangelogItem | null = null; // 子項目を加える先

  for (const raw of markdown.split("\n")) {
    const line = raw.trimEnd();

    // 末尾のリンク定義: [0.5.0]: https://...
    const link = line.match(/^\[([^\]]+)\]:\s*(\S+)$/);
    if (link) {
      links.set(link[1], link[2]);
      continue;
    }

    // バージョン見出し: ## [0.5.0] - 2026-12-22
    const heading = line.match(/^##\s+\[?([^\]\s]+)\]?(?:\s+-\s+(.+))?$/);
    if (heading) {
      release = {
        version: heading[1],
        date: heading[2]?.trim() ?? null,
        summary: [],
        sections: [],
        admin: null,
        compareUrl: null,
      };
      title = null;
      item = null;
      releases.push(release);
      continue;
    }
    if (!release) continue; // 冒頭の説明文は表示しない

    // セクション見出し: ### 追加
    const sub = line.match(/^###\s+(.+)$/);
    if (sub) {
      title = sub[1].trim();
      item = null;
      continue;
    }

    // 箇条書き（2スペース以上のインデントは子項目）
    const bullet = line.match(/^(\s*)[-*]\s+(.+)$/);
    if (bullet && title) {
      if (bullet[1].length >= 2 && item) {
        item.children.push(bullet[2]);
        continue;
      }
      const adminText = stripMark(bullet[2]);
      const notes: ChangelogNotes =
        adminText === null
          ? release
          : (release.admin ??= { summary: [], sections: [] });
      item = { text: adminText ?? bullet[2], children: [] };
      sectionOf(notes, title).items.push(item);
      continue;
    }

    // セクション前の段落はリリースの概要
    if (line.trim() && !title) {
      const adminText = stripMark(line.trim());
      if (adminText === null) release.summary.push(line.trim());
      else (release.admin ??= { summary: [], sections: [] }).summary.push(adminText);
    }
  }

  for (const r of releases) r.compareUrl = links.get(r.version) ?? null;
  return releases;
};

// アプリ上では表示しないセクション（未修正の弱点を外部に公開しないため。CHANGELOG.md には残す）
const HIDDEN_SECTIONS = new Set(["既知の問題"]);

const withoutHidden = <T extends ChangelogNotes>(notes: T): T => ({
  ...notes,
  sections: notes.sections.filter((s) => !HIDDEN_SECTIONS.has(s.title)),
});

// 管理者向けの内容を取り除く。何も残らないバージョンは、番号が飛んで見えないよう概要だけを出す
const forUsers = (release: ChangelogRelease): ChangelogRelease => {
  if (!release.admin) return release;
  const isEmpty = release.summary.length + release.sections.length === 0;
  return {
    ...release,
    summary: isEmpty ? ["管理機能を改善しました。"] : release.summary,
    admin: null,
    compareUrl: null, // 差分のページには、管理者向けの変更も載っている
  };
};

export const getChangelog = async (options: {
  includeAdmin: boolean;
}): Promise<ChangelogRelease[]> => {
  try {
    const releases = parseChangelog(await readFile(CHANGELOG_PATH, "utf8"));
    return releases.map((r) => {
      const release = withoutHidden({
        ...r,
        admin: r.admin && withoutHidden(r.admin),
      });
      return options.includeAdmin ? release : forUsers(release);
    });
  } catch (error) {
    console.error("CHANGELOG.md の読み込みに失敗しました:", error);
    return [];
  }
};
