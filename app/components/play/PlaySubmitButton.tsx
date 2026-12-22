"use client";
import { useFormStatus } from "react-dom";

type PropsType = {
  text: string;
  loadingText: string;
  className?: string;
  formAction?: () => void;
};

const PlaySubmitButton = ({
  text,
  loadingText,
  className,
  formAction,
}: PropsType) => {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      formAction={formAction}
      disabled={pending}
      className={`px-4 py-1 text-white rounded shadow active:scale-99 transition disabled:cursor-not-allowed ${className}`}
    >
      {pending ? loadingText : text}
    </button>
  );
};

export default PlaySubmitButton;
