// 文章を、スマホの共有の画面（使えなければコピー）で送る。画面に表示する結果を返す
export const shareText = async (
  text: string,
  { copied, failed }: { copied: string; failed: string }
): Promise<string | null> => {
  try {
    if (navigator.share) {
      await navigator.share({ text });
      return null;
    }
    await navigator.clipboard.writeText(text);
    return copied;
  } catch (err) {
    // 共有の画面を閉じただけなら、何も表示しない
    return (err as Error)?.name === "AbortError" ? null : failed;
  }
};
