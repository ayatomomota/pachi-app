"use client";
import SubmitButton from "../ui/SubmitButton";

type Props = {
  text: string;
  loadingText: string;
  className?: string;
};

export default function LoginSubmitButton({
  text,
  loadingText,
  className = "",
}: Props) {
  return (
    <SubmitButton
      text={text}
      loadingText={loadingText}
      className={`btn-secondary w-full py-3 ${className}`}
    />
  );
}
