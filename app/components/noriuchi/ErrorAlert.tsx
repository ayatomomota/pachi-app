import { FiAlertCircle } from "react-icons/fi";

export default function ErrorAlert({ message }: { message: string | null }) {
  return (
    message && (
      <p role="alert" className="alert-error">
        <FiAlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
        {message}
      </p>
    )
  );
}
