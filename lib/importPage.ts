import type { Permission } from "@prisma/client";
import { authorizeApi } from "./auth";

const TIMEOUT_MS = 10_000;

type Options<T> = {
  permission: Permission | Permission[]; // 複数なら、どれか 1 つを持っていればよい
  label: string; // ページの呼び名（例: 機種ページ）
  nameLabel: string; // 読み取る名前の呼び名（例: 機器名）
  example: string; // URL の例
  parseUrl: (input: unknown) => string | null;
  parsePage: (html: string) => T | null;
};

// DMMぱちタウンのページを 1 ページだけ読み、入力欄に入れる値とページの URL を返す API（登録はしない。遊技台と店舗で共通）
export const handleImport = async <T extends object>(
  request: Request,
  { permission, label, nameLabel, example, parseUrl, parsePage }: Options<T>
) => {
  const { error } = await authorizeApi({ permission });
  if (error) return error;

  const body = await request.json().catch(() => null);
  const url = parseUrl(body?.url);
  if (!url) {
    return new Response(
      `DMMぱちタウンの${label}のURL（${example}）を入力してください。`,
      { status: 400 }
    );
  }

  try {
    const res = await fetch(url, {
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (res.status === 404) {
      return new Response(`${label}が見つかりません。URLを確認してください。`, {
        status: 404,
      });
    }
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const data = parsePage(await res.text());
    if (!data) {
      return new Response(
        `このページには${nameLabel}が見つかりませんでした。別のページで試すか、管理者に追加を依頼してください。`,
        { status: 422 }
      );
    }
    return Response.json({ ...data, pageUrl: url });
  } catch (err) {
    console.error(`${label}の取得に失敗しました:`, err);
    return new Response(
      `${label}を読み込めませんでした。時間をおいて、もう一度お試しください。`,
      { status: 502 }
    );
  }
};
