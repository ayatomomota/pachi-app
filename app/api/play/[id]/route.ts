import { authorizeApi } from "@/lib/auth";
import { isValidYen } from "@/lib/balance";
import { parseMemo } from "@/lib/memo";
import { respond, updatePlay } from "@/lib/noriuchiData";
import { isValidBalls, isValidRate } from "@/lib/savedBalls";
import { isValidSeatNumber } from "@/lib/store";
import { NextResponse } from "next/server";

type Params = { params: Promise<{ id: string }> };

const isNullableNumber = (v: unknown): v is number | null =>
  v === null || (typeof v === "number" && Number.isFinite(v));

// クライアントから更新してよい項目だけを取り出す（userId などは書き換えさせない）
const pickUpdatableFields = (body: Record<string, unknown>) => {
  const data: {
    machineId?: string | null;
    playDate?: Date | null;
    startCount?: number | null;
    average?: number | null;
    investment?: number | null;
    payout?: number | null;
    savedUsed?: number | null;
    savedAdded?: number | null;
    ballRate?: number | null;
    storeId?: string | null;
    seatNumber?: number | null;
    memo?: string | null;
  } = {};

  for (const key of ["machineId", "storeId"] as const) {
    if (!(key in body)) continue;
    const v = body[key];
    if (v !== null && typeof v !== "string") return null;
    data[key] = v || null;
  }
  if ("playDate" in body) {
    const v = body.playDate;
    if (v === null || v === "") {
      data.playDate = null;
    } else {
      if (typeof v !== "string") return null;
      const date = new Date(v);
      if (Number.isNaN(date.getTime())) return null;
      data.playDate = date;
    }
  }
  if ("startCount" in body) {
    if (!isNullableNumber(body.startCount)) return null;
    data.startCount = body.startCount === null ? null : Math.trunc(body.startCount);
  }
  if ("average" in body) {
    if (!isNullableNumber(body.average)) return null;
    data.average = body.average;
  }
  for (const key of ["investment", "payout"] as const) {
    if (!(key in body)) continue;
    const v = body[key];
    if (!isValidYen(v)) return null;
    data[key] = v;
  }
  for (const key of ["savedUsed", "savedAdded"] as const) {
    if (!(key in body)) continue;
    const v = body[key];
    if (!isValidBalls(v)) return null;
    data[key] = v;
  }
  if ("ballRate" in body) {
    if (!isValidRate(body.ballRate)) return null;
    data.ballRate = body.ballRate;
  }
  if ("seatNumber" in body) {
    if (!isValidSeatNumber(body.seatNumber)) return null;
    data.seatNumber = body.seatNumber;
  }
  if ("memo" in body) {
    const { value } = parseMemo(body.memo);
    if (value === undefined) return null;
    data.memo = value;
  }
  return data;
};

export async function PUT(req: Request, { params }: Params) {
  const { user, error } = await authorizeApi();
  if (error) return error;

  const { id } = await params;
  const body = await req.json().catch(() => null);
  const data =
    body && typeof body === "object" && !Array.isArray(body)
      ? pickUpdatableFields(body)
      : null;
  if (!data) {
    return NextResponse.json({ error: "入力内容が不正です。" }, { status: 400 });
  }

  return respond(async () => {
    await updatePlay(id, user.id, data);
    return { id };
  });
}
