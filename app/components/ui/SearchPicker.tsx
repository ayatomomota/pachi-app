"use client";
import { useEffect, useId, useRef, useState } from "react";
import { FiCheck, FiPlus, FiSearch, FiX } from "react-icons/fi";
import { searchItems } from "@/lib/search";

type Item = {
  id: string;
  name: string;
  modelName?: string | null;
  keywords?: string | null;
};

type Props<T extends Item> = {
  label: string; // 選ぶものの呼び名（例: 遊技台）
  placeholder: string;
  items: T[];
  selectedId: string; // 未設定なら空文字
  onChange: (id: string) => void;
  renderNote?: (item: T) => React.ReactNode; // 候補の右側に添える内容
  onAdd?: () => void; // 一覧にないものを追加する画面を開く。渡さなければ追加できない
};

// 登録済みの一覧から、名前（遊技台は、型式名、読み仮名、略称も）で検索して選ぶ入力欄
export default function SearchPicker<T extends Item>({
  label,
  placeholder,
  items,
  selectedId,
  onChange,
  renderNote,
  onAdd,
}: Props<T>) {
  const listId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const activeRef = useRef<HTMLLIElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(-1); // キーボードで選択中の候補

  const selected = items.find((m) => m.id === selectedId);
  const results = isOpen ? searchItems(items, query) : [];
  const optionId = (index: number) => `${listId}-${index}`;

  // キーボードで選択中の候補が見えるようにスクロールする
  useEffect(() => {
    activeRef.current?.scrollIntoView({ block: "nearest" });
  }, [activeIndex, isOpen]);

  const open = () => {
    if (isOpen) return;
    setQuery("");
    setActiveIndex(items.findIndex((m) => m.id === selectedId));
    setIsOpen(true);
  };

  const close = () => {
    setIsOpen(false);
    setQuery("");
  };

  const select = (id: string) => {
    if (id !== selectedId) onChange(id);
    close();
    inputRef.current?.blur(); // スマホのキーボードを閉じる
  };

  const add = () => {
    close();
    inputRef.current?.blur(); // 追加の画面を閉じたときに、候補が開き直さないようにする
    onAdd?.();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.nativeEvent.isComposing) return; // 日本語の変換中は何もしない
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!isOpen) return open();
      if (results.length === 0) return;
      const step = e.key === "ArrowDown" ? 1 : -1;
      const start = activeIndex < 0 && step < 0 ? 0 : activeIndex;
      setActiveIndex((start + step + results.length) % results.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (isOpen && results[activeIndex]) select(results[activeIndex].id);
    } else if (e.key === "Escape" && isOpen) {
      e.preventDefault();
      close();
    }
  };

  return (
    <div
      className="relative"
      // 「追加」のボタンへ移動したときは閉じない
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) close();
      }}
    >
      <FiSearch className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
      <input
        ref={inputRef}
        type="text"
        role="combobox"
        aria-label={`${label}を検索`}
        aria-expanded={isOpen}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={
          isOpen && results[activeIndex] ? optionId(activeIndex) : undefined
        }
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        enterKeyHint="done"
        value={isOpen ? query : selected?.name ?? ""}
        placeholder={(isOpen && selected?.name) || placeholder}
        onFocus={open}
        onClick={open}
        onChange={(e) => {
          setIsOpen(true);
          setQuery(e.target.value);
          setActiveIndex(e.target.value.trim() ? 0 : -1);
        }}
        onKeyDown={handleKeyDown}
        className="input truncate pl-10 pr-11"
      />
      {selected && !isOpen && (
        <button
          type="button"
          aria-label={`${label}を未設定に戻す`}
          onClick={() => select("")}
          className="absolute right-1 top-1/2 -translate-y-1/2 rounded-lg p-2.5 text-slate-400 transition-colors hover:text-slate-700"
        >
          <FiX className="h-4 w-4" />
        </button>
      )}

      {isOpen && (
        <div
          // 候補を押したときに入力欄のフォーカスが外れて閉じるのを防ぐ
          onMouseDown={(e) => e.preventDefault()}
          className="absolute inset-x-0 top-full z-20 mt-2 overflow-hidden rounded-xl bg-surface shadow-xl ring-1 ring-slate-200"
        >
          {onAdd && (
            // キーボードに隠れないよう、候補の上に置く
            <button
              type="button"
              onClick={add}
              className="flex w-full items-center gap-2 border-b border-slate-100 px-4 py-3 text-left text-sm font-medium text-indigo-600 hover:bg-slate-50 dark:text-indigo-400"
            >
              <FiPlus className="h-4 w-4 shrink-0" />
              一覧にない{label}を追加
            </button>
          )}
          <ul
            id={listId}
            role="listbox"
            aria-label={label}
            className="max-h-64 overflow-y-auto overscroll-contain p-1"
          >
            {results.map((item, index) => (
              <li
                key={item.id}
                id={optionId(index)}
                ref={index === activeIndex ? activeRef : undefined}
                role="option"
                aria-selected={item.id === selectedId}
                onClick={() => select(item.id)}
                className={`flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2.5 text-sm text-slate-900 ${
                  index === activeIndex ? "bg-indigo-50" : "hover:bg-slate-50"
                }`}
              >
                <span className="min-w-0 flex-1 break-words">{item.name}</span>
                {renderNote?.(item)}
                {item.id === selectedId && (
                  <FiCheck className="h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400" />
                )}
              </li>
            ))}
          </ul>
          {results.length === 0 && (
            <p role="status" className="px-4 pb-4 pt-2 text-sm text-slate-500">
              {items.length === 0
                ? `${label}が登録されていません。`
                : `一致する${label}がありません。`}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
