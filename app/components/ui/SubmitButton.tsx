"use client";

import { useFormStatus } from "react-dom";

type Props = {
  text: string;
  loadingText: string;
  className?: string;
  icon?: React.ReactNode;
  ariaLabel?: string;
  formAction?: () => void;
  disabled?: boolean;
  loading?: boolean; // formAction を使わないフォームで、送信中かどうかを渡す
};

export default function SubmitButton({
  text,
  loadingText,
  className = "btn-primary",
  icon,
  ariaLabel,
  formAction,
  disabled = false,
  loading = false,
}: Props) {
  const status = useFormStatus();
  const pending = status.pending || loading;

  return (
    <button
      type="submit"
      disabled={pending || disabled}
      className={`btn ${className}`}
      formAction={formAction}
      aria-label={ariaLabel}
      title={ariaLabel}
    >
      {pending ? (
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
      ) : (
        icon
      )}
      {pending ? loadingText : text}
    </button>
  );
}
