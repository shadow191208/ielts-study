"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Volume2, Plus, Video } from "lucide-react";
import { DesktopShell } from "@/components/DesktopShell";
import { useStudyStore } from "@/lib/state/study-store";
import { speakEnglishText } from "@/lib/curriculum/mini-dictionary";
import { formatMmSs } from "@/lib/domain/srs";

export default function SrsPage() {
  const { srsCards, reviewSrsCard, addCustomSrsCard, profile } = useStudyStore();
  const [flipped, setFlipped] = useState(false);
  const [mode, setMode] = useState<"speak_aloud" | "type_check">("speak_aloud");
  const [typedAttempt, setTypedAttempt] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);
  const [frontVi, setFrontVi] = useState("");
  const [backEn, setBackEn] = useState("");
  const [ipa, setIpa] = useState("");
  const [exampleEn, setExampleEn] = useState("");

  const dueCards = useMemo(() => {
    const nowIso = new Date().toISOString();
    return srsCards.filter((c) => c.dueAt <= nowIso);
  }, [srsCards]);

  const currentCard = dueCards[0] ?? null;

  return (
    <DesktopShell>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold">
            🃏 Ôn thẻ SRS (Production-First · Ưu tiên Nói to cho Speaking 1.0)
          </h1>
          <p className="text-sm text-stone-500">
            Còn <b className="font-mono-num">{dueCards.length}</b> / {srsCards.length} thẻ đến hạn
            hôm nay · Tự lưu Offline trên App Android (.APK).
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMode("speak_aloud")}
            className={`rounded-xl px-3.5 py-2 text-xs font-bold ${
              mode === "speak_aloud"
                ? "bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900"
                : "border border-stone-300 bg-white dark:border-stone-700 dark:bg-stone-900"
            }`}
          >
            🎙️ Nhìn Việt → Nói to Anh
          </button>
          <button
            type="button"
            onClick={() => setMode("type_check")}
            className={`rounded-xl px-3.5 py-2 text-xs font-bold ${
              mode === "type_check"
                ? "bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900"
                : "border border-stone-300 bg-white dark:border-stone-700 dark:bg-stone-900"
            }`}
          >
            ⌨️ Gõ chính tả
          </button>
          <button
            type="button"
            onClick={() => setShowAddForm((s) => !s)}
            className="inline-flex items-center gap-1 rounded-xl bg-orange-500 px-3.5 py-2 text-xs font-extrabold text-white"
          >
            <Plus className="h-4 w-4" /> Tạo thẻ mới
          </button>
        </div>
      </div>

      {showAddForm && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!frontVi.trim() || !backEn.trim()) return;
            addCustomSrsCard({
              lessonId: `stage-1-lesson-${profile.currentLessonOrder}`,
              lessonOrderNo: profile.currentLessonOrder,
              frontVi: frontVi.trim(),
              backEn: backEn.trim(),
              ipa: ipa.trim(),
              exampleEn: exampleEn.trim(),
            });
            setFrontVi("");
            setBackEn("");
            setIpa("");
            setExampleEn("");
            setShowAddForm(false);
          }}
          className="mt-4 grid grid-cols-1 gap-3 rounded-2xl border border-stone-200 bg-white p-4 sm:grid-cols-4 dark:border-stone-800 dark:bg-stone-950"
        >
          <input
            value={frontVi}
            onChange={(e) => setFrontVi(e.target.value)}
            placeholder="Mặt trước (Nghĩa Việt / Câu sai)..."
            className="h-10 rounded-xl border border-stone-300 px-3 text-xs dark:border-stone-700 dark:bg-stone-900"
          />
          <input
            value={backEn}
            onChange={(e) => setBackEn(e.target.value)}
            placeholder="Mặt sau (Tiếng Anh đúng)..."
            className="h-10 rounded-xl border border-stone-300 px-3 text-xs dark:border-stone-700 dark:bg-stone-900"
          />
          <input
            value={ipa}
            onChange={(e) => setIpa(e.target.value)}
            placeholder="IPA (vd: /ˈrelətɪv/)..."
            className="h-10 rounded-xl border border-stone-300 px-3 text-xs dark:border-stone-700 dark:bg-stone-900"
          />
          <div className="flex gap-2">
            <input
              value={exampleEn}
              onChange={(e) => setExampleEn(e.target.value)}
              placeholder="Câu ví dụ..."
              className="h-10 flex-1 rounded-xl border border-stone-300 px-3 text-xs dark:border-stone-700 dark:bg-stone-900"
            />
            <button
              type="submit"
              className="h-10 rounded-xl bg-emerald-600 px-4 text-xs font-extrabold text-white"
            >
              Lưu
            </button>
          </div>
        </form>
      )}

      {currentCard ? (
        <div className="mx-auto mt-6 max-w-xl rounded-3xl border border-stone-200 bg-white p-8 text-center shadow-md dark:border-stone-800 dark:bg-stone-950">
          <div className="flex items-center justify-between text-xs text-stone-500">
            <span className="rounded-full bg-emerald-100 px-3 py-0.5 font-bold text-emerald-800">
              {currentCard.cardType.toUpperCase()} · Buổi {currentCard.lessonOrderNo}
            </span>
            <span>Số lần quên: {currentCard.forgetCount}</span>
          </div>

          <div className="mt-6 text-xs text-stone-500">
            {mode === "speak_aloud"
              ? "Hãy NÓI TO thành tiếng bằng tiếng Anh:"
              : "Gõ từ/câu tiếng Anh tương ứng:"}
          </div>
          <div className="mt-2 text-2xl font-extrabold">&ldquo;{currentCard.frontVi}&rdquo;</div>

          {mode === "type_check" && !flipped && (
            <input
              value={typedAttempt}
              onChange={(e) => setTypedAttempt(e.target.value)}
              placeholder="Gõ đáp án tiếng Anh rồi bấm Lật thẻ..."
              className="mt-4 h-11 w-full rounded-xl border border-stone-300 px-4 text-center text-sm dark:border-stone-700 dark:bg-stone-900"
            />
          )}

          {/* GEMINI.md §2.1 Rule: Forget >= 3 times MUST show deep-link to Cornell Note + Video Timestamp */}
          {currentCard.forgetCount >= 3 && (
            <div className="mt-4 rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-950 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
              ⚠️ Bạn đã bấm <b>Quên {currentCard.forgetCount} lần</b> ở thẻ này. Hãy mở lại bài gốc
              để xem khẩu hình/quy tắc:
              <div className="mt-2 flex justify-center gap-2">
                <Link
                  href={`/notes?focus=${currentCard.lessonId}`}
                  className="rounded-lg bg-stone-900 px-3 py-1.5 font-bold text-white"
                >
                  📝 Xem Ghi chú Buổi {currentCard.lessonOrderNo}
                </Link>
                <Link
                  href={`/lesson/${currentCard.lessonOrderNo}?t=${currentCard.videoTimestampSec}`}
                  className="inline-flex items-center gap-1 rounded-lg bg-orange-600 px-3 py-1.5 font-bold text-white"
                >
                  <Video className="h-3.5 w-3.5" /> ▶ Mở Video{" "}
                  {formatMmSs(currentCard.videoTimestampSec)}
                </Link>
              </div>
            </div>
          )}

          {flipped ? (
            <div className="mt-6 border-t border-dashed border-stone-300 pt-6 dark:border-stone-700">
              <div className="text-3xl font-extrabold text-emerald-700 dark:text-emerald-400">
                {currentCard.backEn}
              </div>
              {currentCard.ipa && (
                <div className="font-ipa mt-1 text-lg text-stone-500">{currentCard.ipa}</div>
              )}
              {currentCard.exampleEn && (
                <p className="mt-3 text-sm italic text-stone-600 dark:text-stone-400">
                  &ldquo;{currentCard.exampleEn}&rdquo;
                </p>
              )}

              <div className="mt-4 flex justify-center gap-2">
                <button
                  type="button"
                  onClick={() => speakEnglishText(currentCard.backEn, 1.0)}
                  className="inline-flex items-center gap-1 rounded-xl border border-stone-300 px-3.5 py-2 text-xs font-bold"
                >
                  <Volume2 className="h-4 w-4" /> Phát âm 1×
                </button>
                <button
                  type="button"
                  onClick={() => speakEnglishText(currentCard.backEn, 0.75)}
                  className="rounded-xl border border-stone-300 px-3.5 py-2 text-xs font-bold"
                >
                  🐢 Chậm 0.75×
                </button>
              </div>

              <div className="mt-6 grid grid-cols-4 gap-2.5">
                {(
                  [
                    ["again", "Quên", "1 phút", "bg-red-600"],
                    ["hard", "Khó", "1 ngày", "bg-orange-600"],
                    ["good", "Nhớ", "4 ngày", "bg-emerald-600"],
                    ["easy", "Dễ", "9+ ngày", "bg-blue-600"],
                  ] as const
                ).map(([r, label, sub, bg]) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => {
                      reviewSrsCard(currentCard.id, r);
                      setFlipped(false);
                      setTypedAttempt("");
                    }}
                    className={`flex h-14 flex-col items-center justify-center rounded-xl text-white ${bg}`}
                  >
                    <span className="text-sm font-extrabold">{label}</span>
                    <span className="text-[10.5px] opacity-85">{sub}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => {
                setFlipped(true);
                speakEnglishText(currentCard.backEn, 0.95);
              }}
              className="mt-7 h-12 w-full rounded-xl bg-stone-900 text-sm font-extrabold text-white dark:bg-stone-100 dark:text-stone-900"
            >
              Lật thẻ & Nghe phát âm chuẩn
            </button>
          )}
        </div>
      ) : (
        <div className="mx-auto mt-8 max-w-lg rounded-3xl border border-emerald-200 bg-emerald-50 p-8 text-center dark:border-emerald-900 dark:bg-emerald-950/30">
          <div className="text-4xl">🎉</div>
          <h2 className="mt-2 text-xl font-extrabold text-emerald-900 dark:text-emerald-200">
            Bạn đã ôn sạch toàn bộ thẻ đến hạn hôm nay!
          </h2>
          <p className="mt-1 text-xs text-emerald-800 dark:text-emerald-300">
            Bước tiếp theo: Vào Trạm học hôm nay để học buổi 60 phút hoặc xem lại Sổ ghi chú
            Cornell.
          </p>
          <Link
            href="/"
            className="mt-4 inline-flex h-10 items-center rounded-xl bg-emerald-600 px-5 text-xs font-extrabold text-white"
          >
            Về Trạm học hôm nay →
          </Link>
        </div>
      )}
    </DesktopShell>
  );
}
