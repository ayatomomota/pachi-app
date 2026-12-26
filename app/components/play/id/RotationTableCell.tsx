import React from "react";

type Props = {
  children: React.ReactNode;
};

export default function RotationTableCell({ children }: Props) {
  return (
    <td className="px-1.5 py-2.5 text-center sm:px-4 text-sm tabular-nums">{children}</td>
  );
}
