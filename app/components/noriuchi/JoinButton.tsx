"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import ErrorAlert from "./ErrorAlert";
import { send } from "./send";

export default function JoinButton({ code }: { code: string }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isJoining, setIsJoining] = useState(false);

  const join = async () => {
    setError(null);
    setIsJoining(true);
    const { data, error } = await send<{ id: string }>(
      "/api/noriuchi/join",
      "POST",
      { code }
    );
    if (data) return router.replace(`/noriuchi/${data.id}`);
    setError(error);
    setIsJoining(false);
  };

  return (
    <div className="space-y-3">
      <ErrorAlert message={error} />
      <button
        type="button"
        className="btn btn-primary w-full py-3"
        disabled={isJoining}
        onClick={join}
      >
        {isJoining ? "参加中..." : "参加する"}
      </button>
    </div>
  );
}
