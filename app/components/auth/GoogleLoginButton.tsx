"use client";

import { useState } from "react";
import { FcGoogle } from "react-icons/fc";
import { FiAlertCircle } from "react-icons/fi";
import { startGoogleAuth } from "@/lib/googleAuth";

// ログイン・新規登録画面の「Google で続ける」ボタン（未登録なら自動で登録される）
export default function GoogleLoginButton() {
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleClick = async () => {
    setError(null);
    setIsLoading(true);
    const message = await startGoogleAuth("login");
    // 移動後に「戻る」で復元されても押せるよう、成功時も必ず解除する
    setError(message);
    setIsLoading(false);
  };

  return (
    <div className="space-y-4">
      {error && (
        <p role="alert" className="alert-error">
          <FiAlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          {error}
        </p>
      )}
      <button
        type="button"
        onClick={handleClick}
        disabled={isLoading}
        className="btn btn-primary w-full py-3"
      >
        <span className="rounded-full bg-[#fff] p-0.5">
          <FcGoogle className="h-5 w-5" />
        </span>
        {isLoading ? "移動中..." : "Google で続ける"}
      </button>
    </div>
  );
}
