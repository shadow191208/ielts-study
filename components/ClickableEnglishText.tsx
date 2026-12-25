"use client";

import React, { useState } from "react";
import { Volume2, PlusCircle, X } from "lucide-react";
import {
  lookupEnglishWord,
  speakEnglishText,
  type DictEntry,
} from "@/lib/curriculum/mini-dictionary";

interface ClickableEnglishTextProps {
  text: string;
  className?: string;
  onSaveWordToSrs?: (word: string, entry: DictEntry, contextSentence: string) => void;
  onSaveWordToNote?: (word: string, entry: DictEntry) => void;
}

export function ClickableEnglishText({
  text,
  className = "",
  onSaveWordToSrs,
  onSaveWordToNote,
}: ClickableEnglishTextProps) {
  const [selected, setSelected] = useState<{
    word: string;
    entry: DictEntry;
  } | null>(null);

  const tokens = text.split(/(\s+)/);

  return (
    <span className={`relative inline ${className}`}>
      {tokens.map((tok, i) => {
        if (/^\s+$/.test(tok) || !/[a-zA-Z]/.test(tok)) {
          return <React.Fragment key={i}>{tok}</React.Fragment>;
        }
        const cleanWord = tok.replace(/[^a-zA-Z']/g, "");
        return (
          <button
            key={i}
            type="button"
            onClick={() => {
              const entry = lookupEnglishWord(cleanWord);
              setSelected({ word: cleanWord, entry });
              speakEnglishText(cleanWord, 0.95);
            }}
            className=" rounded px-0.5 transition hover:bg-amber-100 hover:text-stone-900 dark:hover:bg-amber-900/40 dark:hover:text-amber-200 underline decoration-dotted decoration-stone-400/70 underline-offset-4 cursor-pointer"
            title="Chạm để xem IPA, nghĩa tiếng Việt & nghe phát âm"
          >
            {tok}
          </button>
        );
      })}

      {selected && (
        <span className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-stone-900 shadow-sm dark:border-amber-700 dark:bg-stone-900 dark:text-stone-100">
          <span className="flex flex-wrap items-center gap-2">
            <strong className="text-sm font-bold">{selected.word}</strong>
            <span className="font-ipa rounded bg-stone-900 px-1.5 py-0.5 text-xs text-amber-300">
              {selected.entry.ipa}
            </span>
            <span>{selected.entry.meaningVi}</span>
          </span>
          <span className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => speakEnglishText(selected.word, 1.0)}
              className="inline-flex items-center gap-1 rounded-lg bg-white px-2 py-1 font-semibold text-stone-800 border border-stone-200 hover:bg-stone-100 dark:bg-stone-800 dark:text-stone-100 dark:border-stone-700"
            >
              <Volume2 className="h-3.5 w-3.5" /> 1×
            </button>
            <button
              type="button"
              onClick={() => speakEnglishText(selected.word, 0.75)}
              className="inline-flex items-center gap-1 rounded-lg bg-white px-2 py-1 font-semibold text-stone-800 border border-stone-200 hover:bg-stone-100 dark:bg-stone-800 dark:text-stone-100 dark:border-stone-700"
            >
              🐢 0.75×
            </button>
            {onSaveWordToSrs && (
              <button
                type="button"
                onClick={() => {
                  onSaveWordToSrs(selected.word, selected.entry, text);
                  setSelected(null);
                }}
                className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2 py-1 font-semibold text-white hover:bg-emerald-700"
              >
                <PlusCircle className="h-3.5 w-3.5" /> +Thẻ SRS
              </button>
            )}
            {onSaveWordToNote && (
              <button
                type="button"
                onClick={() => {
                  onSaveWordToNote(selected.word, selected.entry);
                  setSelected(null);
                }}
                className="inline-flex items-center gap-1 rounded-lg bg-stone-900 px-2 py-1 font-semibold text-white hover:bg-stone-700"
              >
                📝 Ghi chú
              </button>
            )}
            <button
              type="button"
              onClick={() => setSelected(null)}
              className="p-1 text-stone-500 hover:text-stone-800"
              aria-label="Đóng"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </span>
        </span>
      )}
    </span>
  );
}
