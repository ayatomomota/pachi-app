type Props = {
  header: string;
};

export default function RotationTableHeader({ header }: Props) {
  return (
    <th className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-slate-500">
      {header}
    </th>
  );
}
