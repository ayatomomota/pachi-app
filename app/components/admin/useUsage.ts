import { useState } from "react";

// 使われている記録の件数。削除・統合に合わせて画面側でも更新する
export const useUsage = (initial: Record<string, number>) => {
  const [usage, setUsage] = useState(initial);
  return {
    usageOf: (id: string) => usage[id] ?? 0,
    moveUsage: (id: string, mergeInto: string | null) =>
      setUsage((prev) =>
        mergeInto
          ? { ...prev, [id]: 0, [mergeInto]: (prev[mergeInto] ?? 0) + (prev[id] ?? 0) }
          : prev
      ),
  };
};
