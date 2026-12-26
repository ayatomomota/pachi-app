import React from "react";

type Props = {
  children: React.ReactNode;
};

export default function RotationTableCell({ children }: Props) {
  return (
    <td className="px-1.5 py-1 text-center sm:px-4 sm:py-2.5 text-sm tabular-nums">{children}</td>
  );
}
