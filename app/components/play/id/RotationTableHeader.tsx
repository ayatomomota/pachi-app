type Props = {
  header: string;
};

export default function RotationTableHeader({ header }: Props) {
  return (
    <th className="px-1.5 py-2.5 text-center sm:px-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
      {header}
    </th>
  );
}
