"use client";

import { useState, useTransition } from "react";
import { FcGoogle } from "react-icons/fc";
import {
  FiAlertCircle,
  FiEdit2,
  FiSearch,
  FiShield,
  FiTrash2,
  FiUserPlus,
} from "react-icons/fi";
import { initialOf } from "@/lib/playerName";
import { updateUserRole } from "@/app/admin/user-management/userActions";
import UserDialog from "./UserDialog";

// PrismaのUserモデルに基づく型定義
// サーバーからクライアントへ渡る際にDateはstringになるため、stringで定義
type User = {
  id: string;
  name: string | null;
  email: string | null;
  createdDate: Date;
  playCount: number;
  role: "USER" | "ADMIN";
  isFixedAdmin: boolean; // 環境変数で指定された管理者（画面からは変更不可）
  isSelf: boolean;
  isGoogleLinked: boolean | null; // null は取得失敗（不明）
  googleEmail: string | null;
};

type PropsType = {
  users: User[];
};

const UserManagement = ({ users }: PropsType) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [dialog, setDialog] = useState<{
    mode: "edit" | "delete";
    user: User;
  } | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleToggleRole = (user: User) => {
    const nextRole = user.role === "ADMIN" ? "USER" : "ADMIN";
    const name = user.email ?? user.id;
    const message =
      nextRole === "ADMIN"
        ? `${name} を管理者にしますか？\n遊戯台の追加やユーザーの権限変更ができるようになります。`
        : `${name} の管理者権限を解除しますか？`;
    if (!window.confirm(message)) return;

    setError(null);
    setPendingId(user.id);
    startTransition(async () => {
      try {
        const result = await updateUserRole(user.id, nextRole);
        if (result.error) setError(result.error);
      } catch {
        setError("ロールの変更に失敗しました。時間をおいて再度お試しください。");
      }
    });
  };

  const keyword = searchTerm.toLowerCase();
  const filteredUsers = users.filter((user) =>
    !keyword || [user.name, user.email].some((v) => v?.toLowerCase().includes(keyword))
  );

  return (
    <div className="card overflow-hidden">
      <div className="flex flex-col gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <h2 className="card-title">ユーザー一覧</h2>
          <span className="badge bg-slate-100 text-slate-600">
            {filteredUsers.length} / {users.length}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative flex-1 sm:w-64 sm:flex-none">
            <FiSearch className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="名前・Emailで検索..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input pl-9"
            />
          </div>
          <button className="btn btn-primary">
            <FiUserPlus className="h-4 w-4" />
            <span className="hidden sm:inline">新規追加</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="p-5 pb-0">
          <p role="alert" className="alert-error">
            <FiAlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            {error}
          </p>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="min-w-full text-left text-sm text-slate-500">
          <thead className="bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
            <tr>
              <th scope="col" className="px-5 py-3">
                ユーザー
              </th>
              <th scope="col" className="px-5 py-3">
                ロール
              </th>
              <th scope="col" className="whitespace-nowrap px-5 py-3">
                Google連携
              </th>
              <th scope="col" className="px-5 py-3">
                登録日時
              </th>
              <th scope="col" className="px-5 py-3 text-right">
                アクション
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredUsers.map((user) => (
              <tr
                key={user.id}
                className="transition-colors hover:bg-indigo-50/40"
              >
                <td className="px-5 py-3.5">
                  <div className="flex max-w-xs items-center gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-indigo-500 to-violet-600 text-xs font-bold text-white">
                      {initialOf(user.name, user.email)}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-medium text-slate-900">
                        {user.name ?? user.email}
                      </p>
                      {user.name && (
                        <p className="truncate text-xs">{user.email}</p>
                      )}
                    </div>
                  </div>
                </td>
                <td className="whitespace-nowrap px-5 py-3.5">
                  {user.isFixedAdmin || user.role === "ADMIN" ? (
                    <span className="badge bg-indigo-50 text-indigo-600 dark:text-indigo-400">
                      <FiShield className="h-3 w-3" />
                      管理者{user.isFixedAdmin && "（固定）"}
                    </span>
                  ) : (
                    <span className="badge bg-slate-100 text-slate-600">
                      一般
                    </span>
                  )}
                </td>
                <td className="whitespace-nowrap px-5 py-3.5">
                  {user.isGoogleLinked ? (
                    <>
                      <span className="badge bg-emerald-50 text-emerald-700">
                        <FcGoogle className="h-3.5 w-3.5" />
                        連携済み
                      </span>
                      {/* 登録メールと異なる Google アカウントのときだけ表示 */}
                      {user.googleEmail && user.googleEmail !== user.email && (
                        <p className="mt-1 max-w-48 truncate text-xs">
                          {user.googleEmail}
                        </p>
                      )}
                    </>
                  ) : (
                    <span className="text-xs text-slate-400">
                      {user.isGoogleLinked === null ? "取得できません" : "未連携"}
                    </span>
                  )}
                </td>
                <td className="whitespace-nowrap px-5 py-3.5 tabular-nums">
                  {new Date(user.createdDate).toLocaleString("ja-JP")}
                </td>
                <td className="whitespace-nowrap px-5 py-3.5 text-right">
                  {/* 固定管理者と自分自身は、ロールの変更と削除ができない */}
                  {!user.isFixedAdmin && !user.isSelf && (
                    <button
                      type="button"
                      onClick={() => handleToggleRole(user)}
                      disabled={isPending}
                      className="btn btn-ghost btn-sm"
                    >
                      {isPending && pendingId === user.id
                        ? "変更中..."
                        : user.role === "ADMIN"
                          ? "管理者を解除"
                          : "管理者にする"}
                    </button>
                  )}
                  <button
                    type="button"
                    aria-label="編集"
                    onClick={() => setDialog({ mode: "edit", user })}
                    className="btn btn-ghost btn-icon hover:bg-indigo-50 hover:text-indigo-600 dark:hover:text-indigo-400"
                  >
                    <FiEdit2 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="削除"
                    onClick={() => setDialog({ mode: "delete", user })}
                    disabled={user.isFixedAdmin || user.isSelf}
                    title={
                      user.isFixedAdmin
                        ? "固定管理者は削除できません"
                        : user.isSelf
                          ? "自分自身は削除できません"
                          : undefined
                    }
                    className="btn btn-ghost btn-icon hover:bg-rose-50 hover:text-rose-600"
                  >
                    <FiTrash2 className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filteredUsers.length === 0 && (
          <div className="py-14 text-center text-sm text-slate-500">
            <p>該当するユーザーが見つかりません。</p>
          </div>
        )}
      </div>
      {dialog && (
        <UserDialog
          key={`${dialog.mode}-${dialog.user.id}`}
          mode={dialog.mode}
          user={dialog.user}
          onClose={() => setDialog(null)}
        />
      )}
    </div>
  );
};

export default UserManagement;
