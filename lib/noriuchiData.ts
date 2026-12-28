import { randomInt } from "node:crypto";
import { Prisma } from "@prisma/client";
import { balanceOf, sumBalance } from "@/lib/balance";
import { jstDateKey, todayAsPlayDate } from "@/lib/date";
import { prisma } from "@/lib/prisma";
import {
  Adjustment,
  buildTransfers,
  CODE_CHARS,
  CODE_LENGTH,
  compareDay,
  countEmpty,
  countPending,
  ManualMember,
  MEMBERS_MAX,
  NoriuchiMemberView,
  NoriuchiSummary,
  NoriuchiView,
  PlayNoriuchi,
  splitEvenly,
} from "@/lib/noriuchi";
import { sumSavedPart } from "@/lib/savedBalls";

// ノリ打ちの読み書き（サーバー専用）。
// 内容を見たり変えたりできるのは参加者だけ。変更は必ず change() を通し、
// ノリ打ちの行をロックしてから行う（精算と金額の変更が同時に起きても、食い違わないようにする）

export class NoriuchiError extends Error {
  constructor(
    readonly status: 400 | 404 | 409,
    message: string
  ) {
    super(message);
  }
}

const notFound = () => new NoriuchiError(404, "ノリ打ちが見つかりません。");

const settled = () =>
  new NoriuchiError(
    409,
    "このノリ打ちは精算済みです。変更するには、精算を取り消してください。"
  );

const playSelect = {
  id: true,
  userId: true,
  investment: true,
  payout: true,
  savedUsed: true,
  savedAdded: true,
  ballRate: true,
  average: true,
  noriuchiId: true,
  machine: { select: { name: true, border: true } },
} satisfies Prisma.PlaySelect;

const include = {
  members: {
    orderBy: [{ createdAt: "asc" }, { id: "asc" }],
    include: { user: { select: { name: true } } },
  },
  plays: { orderBy: { createdDate: "asc" }, select: playSelect },
} satisfies Prisma.NoriuchiInclude;

type NoriuchiRow = Prisma.NoriuchiGetPayload<{ include: typeof include }>;
type PlayRow = Prisma.PlayGetPayload<{ select: typeof playSelect }>;
type Tx = Prisma.TransactionClient;

export const toDateKey = (date: Date) => date.toISOString().slice(0, 10);

const toPlay = (p: PlayRow) => ({
  id: p.id,
  machine: p.machine?.name ?? null,
  average: p.average,
  border: p.machine?.border ?? null,
  investment: p.investment,
  payout: p.payout,
  saved: sumSavedPart([p]),
});

// 今日から見た遊技日
const dayOf = (playDate: Date) =>
  compareDay(toDateKey(playDate), toDateKey(todayAsPlayDate()));

// 参加者ごとの金額と取り分を計算する
const calculate = (row: NoriuchiRow, userId: string) => {
  const isSettled = row.settledAt !== null;
  const members = row.members.map((m): NoriuchiMemberView => {
    const plays = m.userId ? row.plays.filter((p) => p.userId === m.userId) : [];
    // 精算後は、精算したときの金額を使う
    const items = m.userId && !isSettled ? plays : [m];
    const { investment, payout } = sumBalance(items);
    return {
      id: m.id,
      name: m.user?.name ?? m.name,
      kind: m.userId ? "user" : m.name === null ? "left" : "manual",
      isMe: m.userId === userId,
      investment,
      payout,
      // 投資と回収の合計と同じく、両方を入力した記録だけを数える
      saved: sumSavedPart(plays.filter((p) => balanceOf(p) !== null)),
      balance: payout - investment,
      pending: countPending(items),
      empty: m.userId && !isSettled ? countEmpty(plays) : 0,
      entered: m.userId ? null : { investment: m.investment, payout: m.payout },
      share: 0,
      plays: plays.map(toPlay),
    };
  });
  const balance = members.reduce((sum, m) => sum + m.balance, 0);
  const shares = splitEvenly(balance, members.length);
  return {
    balance,
    members: members.map((m, i) => ({
      ...m,
      share: row.members[i].share ?? shares[i],
    })),
  };
};

const versionOf = (members: NoriuchiMemberView[]) =>
  members
    .map((m) => [m.id, m.investment, m.payout, m.pending, m.empty].join(":"))
    .join("|");

// 参加しているノリ打ちの詳細。参加していなければ null
export const getNoriuchi = async (
  id: string,
  userId: string
): Promise<NoriuchiView | null> => {
  const row = await prisma.noriuchi.findFirst({
    where: { id, members: { some: { userId } } },
    include,
  });
  if (!row) return null;

  const ownPlays = await prisma.play.findMany({
    where: { userId, ...onDate(row.playDate) },
    orderBy: { createdDate: "asc" },
    select: playSelect,
  });
  const { balance, members } = calculate(row, userId);
  const isSettled = row.settledAt !== null;
  return {
    id: row.id,
    code: isSettled ? null : row.code,
    dateKey: toDateKey(row.playDate),
    day: dayOf(row.playDate),
    isSettled,
    isOwner: row.ownerId === userId,
    balance,
    members,
    transfers: buildTransfers(
      members.map((m) => ({ id: m.id, diff: m.share - m.balance }))
    ),
    version: versionOf(members),
    ownPlays: ownPlays.map((p) => ({
      ...toPlay(p),
      included: p.noriuchiId === id,
      elsewhere: p.noriuchiId !== null && p.noriuchiId !== id,
    })),
  };
};

// 遊技日が date の遊技。遊技日が未設定なら作成日（日本時間）で判断する
const onDate = (date: Date): Prisma.PlayWhereInput => {
  const next = new Date(date.getTime() + 86_400_000);
  const jst = (d: Date) => new Date(d.getTime() - 9 * 3_600_000);
  return {
    OR: [
      { playDate: { gte: date, lt: next } },
      { playDate: null, createdDate: { gte: jst(date), lt: jst(next) } },
    ],
  };
};

const dateKeyOf = (play: { playDate: Date | null; createdDate: Date }) =>
  play.playDate
    ? toDateKey(play.playDate)
    : jstDateKey(play.createdDate.getTime());

// 参加しているノリ打ちの要約（新しい順）
export const getNoriuchiSummaries = async (
  userId: string,
  options: { openOnly?: boolean } = {}
): Promise<NoriuchiSummary[]> => {
  const rows = await prisma.noriuchi.findMany({
    where: {
      members: { some: { userId } },
      ...(options.openOnly && { settledAt: null }),
    },
    orderBy: [{ playDate: "desc" }, { createdAt: "desc" }],
    include,
  });
  return rows.map((row) => {
    const { balance, members } = calculate(row, userId);
    return {
      id: row.id,
      dateKey: toDateKey(row.playDate),
      isSettled: row.settledAt !== null,
      balance,
      memberCount: members.length,
      share: members.find((m) => m.isMe)?.share ?? 0,
    };
  });
};

// 精算したノリ打ちごとの、自分の収支に加える金額（取り分 − 自分の収支）
export const getAdjustments = async (userId: string): Promise<Adjustment[]> => {
  const rows = await prisma.noriuchiMember.findMany({
    where: { userId, share: { not: null }, noriuchi: { settledAt: { not: null } } },
    select: {
      share: true,
      investment: true,
      payout: true,
      noriuchi: { select: { playDate: true } },
    },
  });
  return rows.map(({ share, investment, payout, noriuchi }) => ({
    dateKey: toDateKey(noriuchi.playDate),
    amount: (share ?? 0) - ((payout ?? 0) - (investment ?? 0)),
  }));
};

// --- 変更 ---

const lock = async (tx: Tx, id: string) => {
  await tx.$queryRaw`SELECT id FROM "Noriuchi" WHERE id = ${id} FOR UPDATE`;
  return tx.noriuchi.findUnique({ where: { id }, include });
};

// ノリ打ちをロックし、参加者であることを確かめてから変更する
const change = <T>(
  id: string,
  userId: string,
  apply: (tx: Tx, row: NoriuchiRow) => Promise<T>
) =>
  prisma.$transaction(async (tx) => {
    const row = await lock(tx, id);
    if (!row?.members.some((m) => m.userId === userId)) throw notFound();
    return apply(tx, row);
  });

// 精算前だけできる変更
const changeOpen: typeof change = (id, userId, apply) =>
  change(id, userId, (tx, row) => {
    if (row.settledAt) throw settled();
    return apply(tx, row);
  });

const newCode = () =>
  Array.from({ length: CODE_LENGTH }, () => CODE_CHARS[randomInt(CODE_CHARS.length)]).join("");

export const createNoriuchi = async (userId: string, playDate: Date) =>
  prisma.noriuchi.create({
    data: {
      code: newCode(),
      playDate,
      ownerId: userId,
      members: { create: { userId } },
    },
    select: { id: true },
  });

// 招待コードのノリ打ち。参加する前に見せてよい内容だけを返す（精算済みなら null）
export const findInvite = async (code: string, userId: string) => {
  const row = await prisma.noriuchi.findFirst({
    where: { code, settledAt: null },
    select: {
      id: true,
      playDate: true,
      owner: { select: { name: true } },
      members: { select: { userId: true } },
    },
  });
  return (
    row && {
      id: row.id,
      dateKey: toDateKey(row.playDate),
      day: dayOf(row.playDate),
      ownerName: row.owner?.name ?? null,
      memberCount: row.members.length,
      isMember: row.members.some((m) => m.userId === userId),
    }
  );
};

const checkCapacity = (row: NoriuchiRow) => {
  if (row.members.length >= MEMBERS_MAX) {
    throw new NoriuchiError(409, `参加できるのは${MEMBERS_MAX}人までです。`);
  }
};

export const joinNoriuchi = async (code: string, userId: string) => {
  const invalid = () =>
    new NoriuchiError(
      404,
      "この招待コードは使えません。精算済みか、コードが間違っている可能性があります。"
    );
  const found = await prisma.noriuchi.findUnique({
    where: { code },
    select: { id: true },
  });
  if (!found) throw invalid();
  await prisma.$transaction(async (tx) => {
    const row = await lock(tx, found.id);
    if (!row || row.settledAt) throw invalid();
    if (row.members.some((m) => m.userId === userId)) return; // 参加済み
    checkCapacity(row);
    await tx.noriuchiMember.create({ data: { noriuchiId: row.id, userId } });
  });
  return found;
};

// 手入力の参加者を追加・変更する
export const saveManualMember = (
  id: string,
  userId: string,
  memberId: string | null,
  data: ManualMember
) =>
  changeOpen(id, userId, async (tx, row) => {
    if (memberId === null) {
      checkCapacity(row);
      await tx.noriuchiMember.create({ data: { ...data, noriuchiId: id } });
      return;
    }
    const { count } = await tx.noriuchiMember.updateMany({
      where: { id: memberId, noriuchiId: id, userId: null },
      data,
    });
    if (count === 0) throw new NoriuchiError(404, "参加者が見つかりません。");
  });

// 参加者を抜き、その人の記録をノリ打ちから外す
const removeUser = async (tx: Tx, id: string, userId: string) => {
  await tx.play.updateMany({
    where: { noriuchiId: id, userId },
    data: { noriuchiId: null },
  });
  await tx.noriuchiMember.deleteMany({ where: { noriuchiId: id, userId } });
};

// 参加者を外す。手入力の参加者は誰でも、アプリのユーザーは作成した人だけが外せる
export const removeMember = (id: string, userId: string, memberId: string) =>
  changeOpen(id, userId, async (tx, row) => {
    const member = row.members.find((m) => m.id === memberId);
    if (!member) return; // すでに外れている
    if (!member.userId) {
      await tx.noriuchiMember.delete({ where: { id: memberId } });
      return;
    }
    if (row.ownerId !== userId) {
      throw new NoriuchiError(409, "ほかの参加者を外せるのは、作成した人だけです。");
    }
    if (member.userId === userId) {
      throw new NoriuchiError(409, "作成した人は抜けられません。");
    }
    await removeUser(tx, id, member.userId);
  });

// 抜ける（作成した人は抜けられないので、削除する）
export const leaveNoriuchi = (id: string, userId: string) =>
  changeOpen(id, userId, async (tx, row) => {
    if (row.ownerId === userId) {
      throw new NoriuchiError(409, "作成した人は抜けられません。");
    }
    await removeUser(tx, id, userId);
  });

export const deleteNoriuchi = (id: string, userId: string) =>
  change(id, userId, async (tx, row) => {
    if (row.ownerId !== userId) {
      throw new NoriuchiError(409, "削除できるのは、作成した人だけです。");
    }
    await tx.noriuchi.delete({ where: { id } });
  });

// 精算する。version は画面に表示していた内容で、変わっていれば精算しない。
// skipEmpty なら、投資も回収も空の記録をノリ打ちから外して精算する
export const settleNoriuchi = (
  id: string,
  userId: string,
  version: unknown,
  skipEmpty: boolean
) =>
  change(id, userId, async (tx, row) => {
    if (row.settledAt) return;
    const { members } = calculate(row, userId);
    if (members.length < 2) {
      throw new NoriuchiError(409, "参加者が 1 人だけのため、精算できません。");
    }
    if (members.some((m) => m.pending > (skipEmpty ? m.empty : 0))) {
      throw new NoriuchiError(409, "投資か回収が未入力のため、精算できません。");
    }
    if (versionOf(members) !== version) {
      throw new NoriuchiError(
        409,
        "金額か参加者が変わりました。内容を確かめてから、もう一度精算してください。"
      );
    }
    await tx.play.updateMany({
      where: { noriuchiId: id, investment: null, payout: null },
      data: { noriuchiId: null },
    });
    for (const { id: memberId, investment, payout, share } of members) {
      await tx.noriuchiMember.update({
        where: { id: memberId },
        data: { investment, payout, share },
      });
    }
    await tx.noriuchi.update({ where: { id }, data: { settledAt: new Date() } });
  });

// 精算を取り消し、金額を変えられるようにする
export const reopenNoriuchi = (id: string, userId: string) =>
  change(id, userId, async (tx, row) => {
    if (!row.settledAt) return;
    await tx.noriuchiMember.updateMany({
      where: { noriuchiId: id },
      data: { share: null },
    });
    // アプリのユーザーの金額は、また遊技の記録から計算する
    await tx.noriuchiMember.updateMany({
      where: { noriuchiId: id, userId: { not: null } },
      data: { investment: null, payout: null },
    });
    await tx.noriuchi.update({ where: { id }, data: { settledAt: null } });
  });

// --- 遊技の記録との関係 ---

const findPlay = async (db: Tx, id: string, userId: string) => {
  const play = await db.play.findFirst({
    where: { id, userId },
    select: { noriuchiId: true, playDate: true, createdDate: true },
  });
  if (!play) throw new NoriuchiError(404, "遊技記録が見つかりません。");
  return play;
};

// 参加中で精算前のノリ打ち（新しい順）
const findOpen = (userId: string) =>
  prisma.noriuchi.findMany({
    where: { settledAt: null, members: { some: { userId } } },
    orderBy: { createdAt: "desc" },
    select: { id: true, playDate: true },
  });

// その日のノリ打ちのうち、最も新しいもの
const pickByDate = (
  items: Awaited<ReturnType<typeof findOpen>>,
  dateKey: string
) => items.find((item) => toDateKey(item.playDate) === dateKey);

export const getPlayNoriuchi = async (
  playId: string,
  userId: string
): Promise<PlayNoriuchi> => {
  // 記録画面の表示を遅くしないよう、並列で取得する
  const [play, openItems] = await Promise.all([
    prisma.play.findFirst({
      where: { id: playId, userId },
      select: {
        playDate: true,
        createdDate: true,
        noriuchi: { select: { id: true, settledAt: true } },
      },
    }),
    findOpen(userId),
  ]);
  if (!play) return null;
  if (play.noriuchi) {
    const { id, settledAt } = play.noriuchi;
    return { id, included: true, isSettled: settledAt !== null };
  }
  const open = pickByDate(openItems, dateKeyOf(play));
  return open ? { id: open.id, included: false, isSettled: false } : null;
};

// 記録をノリ打ちに含める（noriuchiId が null なら外す）
export const setPlayNoriuchi = async (
  playId: string,
  userId: string,
  noriuchiId: string | null
) => {
  const current = (await findPlay(prisma, playId, userId)).noriuchiId;
  const target = noriuchiId ?? current;
  if (current === noriuchiId || !target) return;
  await changeOpen(target, userId, async (tx, row) => {
    const play = await findPlay(tx, playId, userId);
    if (noriuchiId && play.noriuchiId && play.noriuchiId !== noriuchiId) {
      throw new NoriuchiError(409, "この記録は、別のノリ打ちに含まれています。");
    }
    if (noriuchiId && dateKeyOf(play) !== toDateKey(row.playDate)) {
      throw new NoriuchiError(409, "遊技日が違う記録は、ノリ打ちに含められません。");
    }
    await tx.play.updateMany({
      where: { id: playId, userId, noriuchiId: play.noriuchiId },
      data: { noriuchiId },
    });
  });
};

// 新しい記録を作成する。その日のノリ打ちに参加していれば、自動で含める
export const createPlay = async (data: {
  id: string;
  userId: string;
  storeId: string | null;
  playDate: Date;
}) => {
  const select = { id: true };
  const open = pickByDate(
    await findOpen(data.userId),
    toDateKey(data.playDate)
  );
  if (!open) return prisma.play.create({ data, select });
  return prisma.$transaction(async (tx) => {
    // 確認してからここまでの間に、精算したり抜けたりしていれば含めない
    const row = await lock(tx, open.id);
    const canInclude =
      row &&
      !row.settledAt &&
      row.members.some((m) => m.userId === data.userId);
    return tx.play.create({
      data: { ...data, noriuchiId: canInclude ? open.id : null },
      select,
    });
  });
};

// ノリ打ちに含めた記録を変更・削除する。精算済みならできない
const changePlay = async (
  playId: string,
  userId: string,
  apply: (tx: Tx, row: NoriuchiRow | null) => Promise<unknown>
) => {
  const { noriuchiId } = await findPlay(prisma, playId, userId);
  await prisma.$transaction(async (tx) => {
    const row = noriuchiId ? await lock(tx, noriuchiId) : null;
    // ロックを待つ間に、含めるノリ打ちが変わっていないか
    if ((await findPlay(tx, playId, userId)).noriuchiId !== noriuchiId) {
      throw new NoriuchiError(409, "もう一度お試しください。");
    }
    if (row?.settledAt) {
      throw new NoriuchiError(
        409,
        "精算済みのノリ打ちに含まれているため、変更できません。"
      );
    }
    await apply(tx, row);
  });
};

// 遊技の項目を保存する。ノリ打ちに含めた記録の金額と日付は、精算済みなら変えられない
export const updatePlay = async (
  id: string,
  userId: string,
  data: Prisma.PlayUncheckedUpdateManyInput
) => {
  const isGuarded = [
    "investment",
    "payout",
    "savedUsed",
    "savedAdded",
    "ballRate",
    "playDate",
  ].some((k) => k in data);
  // ほとんどの記録はノリ打ちと関係ないので、まず 1 回の更新で済ませる
  const { count } = await prisma.play.updateMany({
    where: { id, userId, ...(isGuarded && { noriuchiId: null }) },
    data,
  });
  if (count > 0) return;
  await changePlay(id, userId, async (tx, row) => {
    const { createdDate } = await findPlay(tx, id, userId);
    // 日付を変えて、ノリ打ちの日と違う日になったら外す
    const isMoved =
      row &&
      "playDate" in data &&
      dateKeyOf({ playDate: data.playDate as Date | null, createdDate }) !==
        toDateKey(row.playDate);
    await tx.play.updateMany({
      where: { id, userId },
      data: { ...data, ...(isMoved && { noriuchiId: null }) },
    });
  });
};

export const deletePlay = async (id: string, userId: string) => {
  const { count } = await prisma.play.deleteMany({
    where: { id, userId, noriuchiId: null },
  });
  if (count > 0) return;
  await changePlay(id, userId, (tx) =>
    tx.play.deleteMany({ where: { id, userId } })
  );
};

// --- API の応答 ---

// 処理を実行し、失敗したら理由を返す
export const respond = async (run: () => Promise<unknown>) => {
  try {
    return Response.json((await run()) ?? {});
  } catch (err) {
    if (err instanceof NoriuchiError) {
      return Response.json({ error: err.message }, { status: err.status });
    }
    console.error("ノリ打ちの処理に失敗しました:", err);
    return Response.json({ error: "処理に失敗しました。" }, { status: 500 });
  }
};
