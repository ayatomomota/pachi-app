"use client";

import Image from "next/image";
import { useIcon } from "@/app/hooks/useIcon";
import { iconUrl, ICON_SIZE } from "@/lib/icon";
import { initialOf } from "@/lib/playerName";

export type AvatarUser = {
  id: string;
  name?: string | null;
  email?: string | null;
  iconUpdatedAt?: Date | null; // アイコン画像を設定した日時（未設定なら null）
};

type Props = {
  user: AvatarUser;
  className: string; // 大きさ、角の丸み、文字の大きさ
};

// ユーザーのアイコン。画像がなければ頭文字を表示する
export default function Avatar({ user, className }: Props) {
  const version = useIcon(user.id, user.iconUpdatedAt);

  return (
    <span
      className={`flex shrink-0 items-center justify-center overflow-hidden bg-linear-to-br from-indigo-500 to-violet-600 font-bold text-white ${className}`}
    >
      {version ? (
        <Image
          src={iconUrl(user.id, version)}
          alt=""
          width={ICON_SIZE}
          height={ICON_SIZE}
          unoptimized // 保存時に縮小済み。本人の Cookie が必要なので最適化も通せない
          className="h-full w-full object-cover"
        />
      ) : (
        initialOf(user.name, user.email)
      )}
    </span>
  );
}
