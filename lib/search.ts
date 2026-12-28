// 検索用に表記をそろえる（全角・半角、大文字・小文字、ひらがな・カタカナ、空白や記号の違いを無視する）
const normalizeForSearch = (text: string) =>
  text
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[\u3041-\u3096]/g, (c) =>
      String.fromCharCode(c.charCodeAt(0) + 0x60)
    )
    .replace(/[\s・\-‐－~〜!！?？.,、。]/g, "");

// 空白で区切ったすべての語を含むかを調べる関数を返す（空なら、すべて当てはまる）
export const createMatcher = (query: string) => {
  const words = query
    .normalize("NFKC")
    .split(/\s+/)
    .map(normalizeForSearch)
    .filter(Boolean);
  const isEmpty = !query.trim();
  return (text: string) => {
    if (words.length === 0) return isEmpty;
    const target = normalizeForSearch(text);
    return words.every((word) => target.includes(word));
  };
};

// 名前に当てはまるものを返す（空なら全件）
export const searchByName = <T extends { name: string }>(
  items: T[],
  query: string
): T[] => {
  const matches = createMatcher(query);
  return items.filter((item) => matches(item.name));
};
