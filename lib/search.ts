// 検索用に表記をそろえる（全角・半角、大文字・小文字、ひらがな・カタカナ、空白や記号の違いを無視する）
const normalizeForSearch = (text: string) =>
  text
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[\u3041-\u3096]/g, (c) =>
      String.fromCharCode(c.charCodeAt(0) + 0x60)
    )
    .replace(/[\s・\-‐－~〜!！?？.,、。]/g, "");

// 空白で区切ったすべての語を名前に含むものを返す（空なら全件）
export const searchByName = <T extends { name: string }>(
  items: T[],
  query: string
): T[] => {
  const words = query
    .normalize("NFKC")
    .split(/\s+/)
    .map(normalizeForSearch)
    .filter(Boolean);
  if (words.length === 0) return query.trim() ? [] : items;
  return items.filter((item) => {
    const name = normalizeForSearch(item.name);
    return words.every((word) => name.includes(word));
  });
};
