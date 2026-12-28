import { balanceOf, formatSigned, isValidYen, Money } from "./balance";
import { parsePlayerName } from "./playerName";
import { formatSavedPart, type SavedPart } from "./savedBalls";

// ノリ打ちの計算と入力の検証（画面とサーバーで共通）

export const MEMBERS_MAX = 10;

// --- 招待コード ---

// 読み間違えやすい文字（0 と O、1 と I と L）は使わない
export const CODE_CHARS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
export const CODE_LENGTH = 8;

const CODE_PATTERN = new RegExp(`^[${CODE_CHARS}]{${CODE_LENGTH}}$`);

// 入力された招待コードを整える（全角、小文字、区切りは許容する）。正しくなければ null
export const parseCode = (input: unknown): string | null => {
  if (typeof input !== "string") return null;
  const code = input
    .normalize("NFKC")
    .toUpperCase()
    .replace(/[\s\-ー−]/g, "");
  return CODE_PATTERN.test(code) ? code : null;
};

// 貼り付けた文章から招待コードを取り出す（コードだけ、招待リンク、招待の文章のどれでもよい）
export const extractCode = (input: string): string | null => {
  const text = input.normalize("NFKC").toUpperCase();
  const chars = `[${CODE_CHARS}]`;
  const found =
    // 1 行の入力欄に貼ると改行が消え、コードのすぐ後ろに文字が続くことがあるので、リンクを先に見る
    text.match(new RegExp(`/JOIN/(${chars}{${CODE_LENGTH}})(?![A-Z0-9])`))?.[1] ??
    text.match(new RegExp(`(?<![A-Z0-9])${chars}{4}-${chars}{4}(?![A-Z0-9])`))?.[0];
  return parseCode(found ?? input);
};

// 読みやすいように 4 文字ずつ区切る
export const formatCode = (code: string) => `${code.slice(0, 4)}-${code.slice(4)}`;

export const invitePath = (code: string) => `/noriuchi/join/${code}`;

// --- 日付 ---

// 遊技日（YYYY-MM-DD）を playDate の保存形式（UTC 0 時）にする。正しい日付でなければ null
export const parseDateKey = (value: unknown): Date | null => {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(value);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value)
    ? date
    : null;
};

const WEEKDAYS = ["日", "月", "火", "水", "木", "金", "土"];

// 例: 2026年12月28日（月）
export const formatDateKey = (dateKey: string) => {
  const [year, month, day] = dateKey.split("-").map(Number);
  return `${year}年${month}月${day}日（${WEEKDAYS[new Date(dateKey).getUTCDay()]}）`;
};

// --- 手入力の参加者 ---

export type ManualMember = Money & { name: string };

export const parseManualMember = (input: {
  name?: unknown;
  investment?: unknown;
  payout?: unknown;
}): { data: ManualMember; error?: never } | { data?: never; error: string } => {
  const { name, error } = parsePlayerName(
    typeof input.name === "string" ? input.name : ""
  );
  if (error) return { error: error.replace("プレイヤー名", "名前") };
  if (!name) return { error: "名前を入力してください。" };
  const { investment = null, payout = null } = input;
  if (!isValidYen(investment) || !isValidYen(payout)) {
    return { error: "投資と回収の金額が正しくありません。" };
  }
  return { data: { name, investment, payout } };
};

// --- 精算 ---

// 合計を均等に分ける。割り切れない分は、先頭の人から 1 円ずつ足して合計を一致させる
export const splitEvenly = (total: number, count: number): number[] => {
  const base = Math.floor(total / count);
  const rest = total - base * count;
  return Array.from({ length: count }, (_, i) => base + (i < rest ? 1 : 0));
};

export type Transfer = { from: string; to: string; amount: number };

// 誰が誰にいくら渡すかを、少ない回数で決める。
// diff は「取り分 − 自分の収支」で、プラスなら受け取り、マイナスなら支払い（合計は 0）
export const buildTransfers = (
  members: { id: string; diff: number }[]
): Transfer[] => {
  const left = members.map((m) => ({ ...m }));
  const transfers: Transfer[] = [];
  for (;;) {
    const to = left.reduce((a, b) => (b.diff > a.diff ? b : a));
    const from = left.reduce((a, b) => (b.diff < a.diff ? b : a));
    const amount = Math.min(to.diff, -from.diff);
    if (amount <= 0) return transfers;
    transfers.push({ from: from.id, to: to.id, amount });
    to.diff -= amount;
    from.diff += amount;
  }
};

// --- 画面に渡すデータ ---

export type NoriuchiPlay = Money & {
  id: string;
  machine: string | null;
  average: number | null;
  border: number | null;
  saved: SavedPart | null; // 投資と回収に含まれる貯玉の分
};

export type NoriuchiMemberView = {
  id: string;
  name: string | null; // プレイヤー名が未設定なら null
  kind: "user" | "manual" | "left"; // left は退会したユーザー
  isMe: boolean;
  investment: number; // 投資と回収の両方を入力した分の合計
  payout: number;
  saved: SavedPart | null; // そのうち貯玉の分（手入力と、退会したユーザーは分からないので null）
  balance: number;
  pending: number; // 投資か回収が未入力の件数
  empty: number; // そのうち、投資も回収も空の記録の件数（外して精算できる）
  entered: Money | null; // 手入力した金額（アプリのユーザーなら null）
  share: number; // 取り分（精算前は、いまの時点の計算）
  plays: NoriuchiPlay[];
};

export type NoriuchiView = {
  id: string;
  code: string | null; // 精算後は招待できないので null
  dateKey: string;
  day: NoriuchiDay;
  isSettled: boolean;
  isOwner: boolean;
  balance: number;
  members: NoriuchiMemberView[];
  transfers: Transfer[];
  version: string; // 見ている内容のまま精算されることを確かめるための値
  ownPlays: (NoriuchiPlay & { included: boolean; elsewhere: boolean })[]; // 自分のその日の記録
};

// 今日から見た遊技日。新しい記録が自動で含まれるのは、今日のノリ打ちだけ
export type NoriuchiDay = "past" | "today" | "future";

export const compareDay = (dateKey: string, today: string): NoriuchiDay =>
  dateKey === today ? "today" : dateKey < today ? "past" : "future";

// 遊技履歴や一覧に出す、ノリ打ちの要約
export type NoriuchiSummary = Pick<
  NoriuchiView,
  "id" | "dateKey" | "isSettled" | "balance"
> & { memberCount: number; share: number };

// 精算したノリ打ちで、自分の収支を取り分に合わせるための金額（取り分 − 自分の収支）
export type Adjustment = { dateKey: string; amount: number };

export const sumAdjustments = (adjustments: Adjustment[]) =>
  adjustments.reduce((sum, a) => sum + a.amount, 0);

// 記録画面に出す、その記録とノリ打ちの関係（同じ日のノリ打ちに参加していなければ null）
export type PlayNoriuchi = {
  id: string;
  included: boolean;
  isSettled: boolean;
} | null;

export const memberName = ({
  name,
  kind,
}: Pick<NoriuchiMemberView, "name" | "kind">) =>
  name ?? (kind === "left" ? "退会したユーザー" : "名前未設定");

// 金額が未入力の件数（手入力の参加者は、投資と回収で 1 件と数える）
export const countPending = (items: Money[]) =>
  items.filter((item) => balanceOf(item) === null).length;

// 投資も回収も入力していない記録の件数
export const countEmpty = (items: Money[]) =>
  items.filter((item) => item.investment === null && item.payout === null).length;

// 精算の結果を、ほかの人に送る文章にする
export const buildResultText = ({
  dateKey,
  balance,
  members,
  transfers,
}: Pick<NoriuchiView, "dateKey" | "balance" | "members" | "transfers">) => {
  const nameOf = new Map(members.map((m) => [m.id, memberName(m)]));
  return [
    `${formatDateKey(dateKey)}のノリ打ちの結果`,
    `合計 ${formatSigned(balance)}円（${members.length}人）`,
    "",
    ...members.flatMap((m) => [
      `${memberName(m)}: 収支 ${formatSigned(m.balance)}円 → 取り分 ${formatSigned(m.share)}円`,
      ...(m.saved ? [`（${formatSavedPart(m.saved)}）`] : []),
    ]),
    "",
    members.some((m) => m.saved) ? "お金の受け渡し（現金）" : "お金の受け渡し",
    ...(transfers.length === 0
      ? ["なし"]
      : transfers.map(
          ({ from, to, amount }) =>
            `${nameOf.get(from)} → ${nameOf.get(to)} ${amount.toLocaleString("ja-JP")}円`
        )),
  ].join("\n");
};
