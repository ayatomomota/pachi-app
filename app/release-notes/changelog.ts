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

export type ChangelogRelease = {
  version: string;
  date: string | null;
  summary: string[];
  sections: ChangelogSection[];
  compareUrl: string | null;
};

const CHANGELOG_PATH = path.join(process.cwd(), "CHANGELOG.md");

export const parseChangelog = (markdown: string): ChangelogRelease[] => {
  const releases: ChangelogRelease[] = [];
  const links = new Map<string, string>();
  let release: ChangelogRelease | null = null;
  let section: ChangelogSection | null = null;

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
        compareUrl: null,
      };
      section = null;
      releases.push(release);
      continue;
    }
    if (!release) continue; // 冒頭の説明文は表示しない

    // セクション見出し: ### 追加
    const sub = line.match(/^###\s+(.+)$/);
    if (sub) {
      section = { title: sub[1].trim(), items: [] };
      release.sections.push(section);
      continue;
    }

    // 箇条書き（2スペース以上のインデントは子項目）
    const bullet = line.match(/^(\s*)[-*]\s+(.+)$/);
    if (bullet && section) {
      if (bullet[1].length >= 2 && section.items.length > 0) {
        section.items[section.items.length - 1].children.push(bullet[2]);
      } else {
        section.items.push({ text: bullet[2], children: [] });
      }
      continue;
    }

    // セクション前の段落はリリースの概要
    if (line.trim() && !section) release.summary.push(line.trim());
  }

  for (const r of releases) r.compareUrl = links.get(r.version) ?? null;
  return releases;
};

// アプリ上では表示しないセクション（未修正の弱点を外部に公開しないため。CHANGELOG.md には残す）
const HIDDEN_SECTIONS = new Set(["既知の問題"]);

export const getChangelog = async (): Promise<ChangelogRelease[]> => {
  try {
    const releases = parseChangelog(await readFile(CHANGELOG_PATH, "utf8"));
    return releases.map((r) => ({
      ...r,
      sections: r.sections.filter((s) => !HIDDEN_SECTIONS.has(s.title)),
    }));
  } catch (error) {
    console.error("CHANGELOG.md の読み込みに失敗しました:", error);
    return [];
  }
};
