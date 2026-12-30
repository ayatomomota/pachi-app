// 検索用に表記をそろえる（全角・半角、大文字・小文字、ひらがな・カタカナ、空白や記号の違いを無視する）
const normalizeForSearch = (text: string) =>
  text
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[\u3041-\u3096]/g, (c) =>
      String.fromCharCode(c.charCodeAt(0) + 0x60)
    )
    // 「エヴァ」と「エバ」を区別しない
    .replace(/ヴ([ァィェォ])/g, (_, c) => "バビベボ"["ァィェォ".indexOf(c)])
    .replace(/ヴ/g, "ブ")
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

// 2 文字以上の 2 つの部分に分けると、どちらも順に含まれるか（例: シャンフロ → シャングリラ・フロンティア）。
// 後ろの部分は、数字なら 1 文字でもよい（例: リゼロ2）
const isAbbreviation = (word: string, target: string) => {
  for (let i = 2; i < word.length; i++) {
    const at = target.indexOf(word.slice(0, i));
    if (at < 0) return false;
    const rest = word.slice(i);
    if ((rest.length > 1 || /\d/.test(rest)) && target.includes(rest, at + i)) {
      return true;
    }
  }
  return false;
};

type Searchable = {
  name: string;
  modelName?: string | null;
  keywords?: string | null;
};

// 名前（遊技台は、型式名、読み仮名、略称も）に当てはまるものを返す（空なら全件）。
// 1 つもなければ、縮めた呼び方とみなして探す
export const searchItems = <T extends Searchable>(
  items: T[],
  query: string
): T[] => {
  const textOf = ({ name, modelName, keywords }: T) =>
    `${name} ${modelName ?? ""} ${keywords ?? ""}`;
  const matches = createMatcher(query);
  const found = items.filter((item) => matches(textOf(item)));
  if (found.length > 0) return found;

  const word = normalizeForSearch(query);
  return items.filter((item) =>
    isAbbreviation(word, normalizeForSearch(textOf(item)))
  );
};
