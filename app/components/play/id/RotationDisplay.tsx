"use client";
import { Record } from "@/types";
import Loading from "@/app/components/common/loading";
import { FiList, FiRotateCcw } from "react-icons/fi";
import RotationTableHeader from "./RotationTableHeader";
import RotationTableCell from "./RotationTableCell";
import SubmitButton from "../../ui/SubmitButton";

type Props = {
  isLoadingRecords: boolean;
  records: Record[];
  isSaving: boolean;
  handleDeleteLast: () => void;
};

export default function RotationDisplay({
  isLoadingRecords,
  records,
  isSaving,
  handleDeleteLast,
}: Props) {
  if (isLoadingRecords) {
    return (
      <div className="card p-5">
        <Loading />
      </div>
    );
  }

  if (records.length === 0) {
    return (
      <div className="card flex flex-col items-center gap-2 px-6 py-12 text-center">
        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
          <FiList className="h-5 w-5" />
        </span>
        <p className="text-sm font-medium text-slate-600">記録がありません</p>
        <p className="text-xs text-slate-400">
          累計回転数を入力して「追加」してください。
        </p>
      </div>
    );
  }

  return (
    <div className="card overflow-hidden">
      <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
        <h2 className="card-title">
          記録一覧
          <span className="badge ml-2 bg-slate-100 text-slate-600">
            {records.length}
          </span>
        </h2>
        <form>
          <SubmitButton
            text="最後の記録を削除"
            loadingText="削除中..."
            icon={<FiRotateCcw className="h-3.5 w-3.5" />}
            className="btn-danger btn-sm"
            formAction={handleDeleteLast}
            disabled={isSaving}
          />
        </form>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-slate-50/80">
              <RotationTableHeader header="No" />
              <RotationTableHeader header="累計回転数" />
              <RotationTableHeader header="回転数" />
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {records.map((record, index) => (
              <tr
                key={record.id}
                className="transition-colors hover:bg-indigo-50/50"
              >
                <RotationTableCell>
                  <span className="text-slate-400">{index + 1}</span>
                </RotationTableCell>
                <RotationTableCell>
                  <span className="font-medium text-slate-900">
                    {record.total.toLocaleString()}
                  </span>
                </RotationTableCell>
                <RotationTableCell>
                  <span className="badge bg-indigo-50 font-semibold text-indigo-700">
                    {record.diff.toLocaleString()}
                  </span>
                </RotationTableCell>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
