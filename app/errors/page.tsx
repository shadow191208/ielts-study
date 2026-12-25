"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { DesktopShell } from "@/components/DesktopShell";
import { useStudyStore } from "@/lib/state/study-store";
import { SKILL_THEME } from "@/lib/ui/skill-theme";
import type { ErrorCategory } from "@/lib/types/domain";

const ERROR_LABELS: { id: ErrorCategory | "all"; label: string }[] = [
  { id: "all", label: "Tất cả" },
  { id: "pronunciation", label: "pronunciation (Phát âm)" },
  { id: "grammar", label: "grammar (Ngữ pháp)" },
  { id: "vocab", label: "vocab (Từ vựng)" },
  { id: "linking", label: "linking (Nối âm / Từ nối)" },
  { id: "paraphrase_trap", label: "paraphrase_trap (Bẫy đồng nghĩa)" },
  { id: "spelling", label: "spelling (Chính tả)" },
  { id: "time", label: "time (Thời gian)" },
];

export default function ErrorLogPage() {
  const { errorLog, resolveErrorEntry } = useStudyStore();
  const [cat, setCat] = useState<ErrorCategory | "all">("all");

  const list = errorLog
    .filter((e) => (cat === "all" ? true : e.category === cat))
    .sort((a, b) => b.occurrences - a.occurrences);

  return (
    <DesktopShell>
      <div>
        <h1 className="text-2xl font-extrabold">📕 Sổ lỗi sai cá nhân (Làm ít — Chữa thật kỹ)</h1>
        <p className="text-sm text-stone-500">
          Mọi lỗi phát âm, ngữ pháp, nghe chép và bẫy paraphrase đều tự động gom về đây theo 7 nhãn
          chuẩn GEMINI.md §2.
        </p>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {ERROR_LABELS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setCat(item.id)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-bold ${
              cat === item.id
                ? "bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900"
                : "border border-stone-300 bg-white dark:border-stone-700 dark:bg-stone-900"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="mt-5 space-y-3">
        {list.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-stone-300 p-10 text-center text-sm text-stone-500">
            Chưa có lỗi nào thuộc nhóm này. Hãy tiếp tục làm bài ở Trạm học hôm nay nhé!
          </div>
        ) : (
          list.map((err) => {
            const sk = SKILL_THEME[err.skill];
            return (
              <div
                key={err.id}
                className={`flex flex-wrap items-center justify-between gap-4 rounded-2xl border bg-white p-4 dark:bg-stone-950 ${
                  err.resolved
                    ? "border-stone-200 opacity-60 dark:border-stone-800"
                    : "border-red-200 dark:border-red-900/60"
                }`}
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span
                      className="rounded-full px-2.5 py-0.5 font-bold text-white"
                      style={{ backgroundColor: sk.hex }}
                    >
                      {sk.emoji} {sk.labelVi}
                    </span>
                    <span className="rounded bg-red-100 px-2 py-0.5 font-mono-num font-bold text-red-800">
                      #{err.category} · Gặp {err.occurrences} lần
                    </span>
                    <Link
                      href={`/lesson/${err.lessonOrderNo}`}
                      className="text-stone-500 underline"
                    >
                      Buổi {err.lessonOrderNo}
                    </Link>
                  </div>
                  <div className="text-base">
                    <s className="text-red-600">{err.wrong}</s> →{" "}
                    <b className="text-emerald-700 dark:text-emerald-400">{err.corrected}</b>
                  </div>
                  <p className="text-xs text-stone-600 dark:text-stone-400">{err.explanationVi}</p>
                </div>

                <button
                  type="button"
                  onClick={() => resolveErrorEntry(err.id)}
                  className={`inline-flex h-10 items-center gap-1.5 rounded-xl px-4 text-xs font-bold ${
                    err.resolved
                      ? "border border-stone-300 bg-stone-100 text-stone-700"
                      : "bg-emerald-600 text-white hover:bg-emerald-700"
                  }`}
                >
                  <CheckCircle2 className="h-4 w-4" />
                  {err.resolved ? "Đã xử lý (Bấm mở lại)" : "Đánh dấu đã thuộc"}
                </button>
              </div>
            );
          })
        )}
      </div>
    </DesktopShell>
  );
}
