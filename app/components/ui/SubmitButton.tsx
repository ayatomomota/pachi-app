"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";

type Props = {
  text: string;
  loadingText: string;
  className?: string;
  formAction: () => void;
};

export default function SubmitButton({
  text,
  loadingText,
  className,
  formAction,
}: Props) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className={`rounded-lg font-semibold text-white shadow active:shadow-inner transition disabled:cursor-not-allowed ${className}`}
      formAction={formAction}
    >
      {pending ? loadingText : text}
    </button>
  );
}
