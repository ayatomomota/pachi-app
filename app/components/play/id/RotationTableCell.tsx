import React from "react";

type Props = {
  children: React.ReactNode;
};

export default function RotationTableCell({ children }: Props) {
  return (
    <td className="px-4 py-3 text-center text-sm tabular-nums">{children}</td>
  );
}
