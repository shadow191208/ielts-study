"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Eye, EyeOff, Download, Camera, Layers, Search } from "lucide-react";
import { DesktopShell } from "@/components/DesktopShell";
import { useStudyStore } from "@/lib/state/study-store";
import { SKILL_THEME } from "@/lib/ui/skill-theme";
import { exportStageHandbookMarkdown, CORNELL_REVIEW_INTERVALS_DAYS } from "@/lib/domain/srs";
import type { Skill } from "@/lib/types/domain";

function NotesContent() {
  const searchParams = useSearchParams();
  const focusId = searchParams.get("focus");
  const initialRecall = searchParams.get("recall") === "1";

  const {
    notes,
    todayLocalDate,
    updateCornellNote,
    reviewCornellNote,
    addCustomSrsCard,
  } = useStudyStore();

  const allNotes = useMemo(
    () => Object.values(notes).sort((a, b) => b.orderNo - a.orderNo),
    [notes]
  );

  const [query, setQuery] = useState("");
  const [skillFilter, setSkillFilter] = useState<Skill | "all">("all");
  const [selectedId, setSelectedId] = useState<string>(
    focusId && notes[focusId] ? focusId : allNotes[0]?.lessonId ?? ""
  );
  const [activeRecall, setActiveRecall] = useState(initialRecall);
  const [revealedCues, setRevealedCues] = useState<Record<number, boolean>>({});
  const [cardToast, setCardToast] = useState(false);

  const filteredNotes = useMemo(() => {
    return allNotes.filter((n) => {
      if (skillFilter !== "all" && n.skill !== skillFilter) return false;
      if (!query.trim()) return true;
      const q = query.toLowerCase();
      return (
        n.title.toLowerCase().includes(q) ||
        n.oneSentenceSummary.toLowerCase().includes(q) ||
        n.personalExamples.toLowerCase().includes(q) ||
        n.keyPoints.some((k) => k.text.toLowerCase().includes(q)) ||
        n.myErrors.some(
          (e) => e.wrong.toLowerCase().includes(q) || e.right.toLowerCase().includes(q)
        )
      );
    });
  }, [allNotes, skillFilter, query]);

  const activeNote = notes[selectedId] ?? filteredNotes[0];
  const dueNotes = allNotes.filter(
    (n) => n.nextReviewDate && n.nextReviewDate <= todayLocalDate
  );

  // Spacebar flips next hidden cue when in Active Recall mode
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!activeRecall || !activeNote) return;
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (e.code === "Space") {
        e.preventDefault();
        const nextUnrevealed = activeNote.cueQuestions.findIndex((_, idx) => !revealedCues[idx]);
        if (nextUnrevealed >= 0) {
          setRevealedCues((p) => ({ ...p, [nextUnrevealed]: true }));
        } else {
          setActiveRecall(false);
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeRecall, activeNote, revealedCues]);

  const handleDownloadHandbook = () => {
    const md = exportStageHandbookMarkdown(1, allNotes);
    const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `So-Tay-Chang-1-IELTS-Daily-60.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleAttachPhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !activeNote) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        updateCornellNote(activeNote.lessonId, {
          handwrittenImageDataUrl: reader.result,
        });
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <DesktopShell>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold">
            📝 Sổ ghi chú Cornell & Chu trình Nhớ lâu (1 · 3 · 7 · 14 · 30 ngày)
          </h1>
          <p className="text-sm text-stone-500">
            Gõ nhanh trên Windows · Tự đồng bộ sang App Android để xem lại, chụp vở tay và bật{" "}
            <b>🙈 Tự kiểm tra</b>.
          </p>
        </div>
        <button
          type="button"
          onClick={handleDownloadHandbook}
          className="inline-flex h-10 items-center gap-2 rounded-xl border border-stone-300 bg-white px-4 text-xs font-extrabold hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-900"
        >
          <Download className="h-4 w-4" /> Xuất Sổ tay Chặng 1 (.MD)
        </button>
      </div>

      {/* Due Today Spaced Review Banner */}
      {dueNotes.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs dark:border-amber-800 dark:bg-amber-950/30">
          <span>
            ⏰ <b>{dueNotes.length} trang ghi chú đến hạn xem lại hôm nay</b> theo lịch chống quên{" "}
            <span className="font-mono-num">1 · 3 · 7 · 14 · 30</span> ngày.
          </span>
          <button
            type="button"
            onClick={() => {
              setSelectedId(dueNotes[0].lessonId);
              setActiveRecall(true);
              setRevealedCues({});
            }}
            className="rounded-lg bg-amber-600 px-3 py-1.5 font-bold text-white"
          >
            🙈 Ôn ngay bài đến hạn →
          </button>
        </div>
      )}

      <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left 4 Cols: Search + Skill Filter + Notes List */}
        <div className="space-y-3 lg:col-span-4">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-stone-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder='Tìm "th", "to be", "relative"...'
              className="h-10 w-full rounded-xl border border-stone-300 bg-white pl-9 pr-3 text-xs dark:border-stone-700 dark:bg-stone-950"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setSkillFilter("all")}
              className={`rounded-full px-3 py-1 text-xs font-bold ${
                skillFilter === "all"
                  ? "bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900"
                  : "border border-stone-300 bg-white dark:border-stone-700 dark:bg-stone-900"
              }`}
            >
              Tất cả ({allNotes.length})
            </button>
            {(["speaking", "writing", "listening", "reading"] as const).map((sk) => (
              <button
                key={sk}
                type="button"
                onClick={() => setSkillFilter(sk)}
                className={`rounded-full px-3 py-1 text-xs font-bold ${
                  skillFilter === sk
                    ? "text-white"
                    : "border border-stone-300 bg-white dark:border-stone-700 dark:bg-stone-900"
                }`}
                style={skillFilter === sk ? { backgroundColor: SKILL_THEME[sk].hex } : undefined}
              >
                {SKILL_THEME[sk].emoji} {SKILL_THEME[sk].labelVi}
              </button>
            ))}
          </div>

          <div className="space-y-2.5">
            {filteredNotes.map((n) => {
              const sk = SKILL_THEME[n.skill];
              const isSelected = activeNote?.lessonId === n.lessonId;
              return (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(n.lessonId);
                    setRevealedCues({});
                  }}
                  className={`w-full rounded-2xl border bg-white p-3.5 text-left transition dark:bg-stone-950 ${
                    isSelected
                      ? "border-2 border-stone-900 shadow-sm dark:border-stone-200"
                      : "border-stone-200 hover:bg-stone-50 dark:border-stone-800"
                  }`}
                  style={{ borderLeftWidth: "5px", borderLeftColor: sk.hex }}
                >
                  <div className="flex items-center justify-between text-[11px] text-stone-500">
                    <span>
                      {sk.emoji} Buổi {n.orderNo}
                    </span>
                    <span>Ôn tiếp: {n.nextReviewDate}</span>
                  </div>
                  <div className="mt-1 text-sm font-extrabold">{n.title}</div>
                  <p className="mt-1 line-clamp-2 text-xs text-stone-500">
                    {n.oneSentenceSummary || n.keyPoints[0]?.text || "Chưa có tóm tắt 1 câu"}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right 8 Cols: Cornell Note Detail + Active Recall Mode */}
        <div className="lg:col-span-8">
          {activeNote ? (
            <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm dark:border-stone-800 dark:bg-stone-950">
              {/* Top Toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 bg-stone-50 px-5 py-3.5 dark:border-stone-800 dark:bg-stone-900">
                <div>
                  <span
                    className="rounded-full px-2.5 py-0.5 text-[11px] font-bold text-white"
                    style={{ backgroundColor: SKILL_THEME[activeNote.skill].hex }}
                  >
                    {SKILL_THEME[activeNote.skill].emoji} Buổi {activeNote.orderNo} · Chặng{" "}
                    {activeNote.stage}
                  </span>
                  <span className="ml-2 text-xs text-stone-500">
                    Chu kỳ nhớ: Mốc{" "}
                    <b>
                      {CORNELL_REVIEW_INTERVALS_DAYS[activeNote.reviewStage] ?? 1} ngày
                    </b>{" "}
                    · Hẹn tiếp: <b>{activeNote.nextReviewDate}</b>
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <label className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-3 text-xs font-bold hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-800">
                    <Camera className="h-3.5 w-3.5" /> Đính ảnh vở tay
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleAttachPhoto}
                      className="hidden"
                    />
                  </label>

                  <button
                    type="button"
                    onClick={() => {
                      activeNote.cueQuestions.forEach((q, idx) => {
                        const ans = activeNote.keyPoints[idx]?.text || activeNote.oneSentenceSummary;
                        if (q && ans) {
                          addCustomSrsCard({
                            lessonId: activeNote.lessonId,
                            lessonOrderNo: activeNote.orderNo,
                            cardType: "cue",
                            frontVi: q,
                            backEn: ans,
                            ipa: "",
                            exampleEn: activeNote.personalExamples || activeNote.title,
                            videoTimestampSec: activeNote.keyPoints[idx]?.timestampSec ?? 60,
                          });
                        }
                      });
                      setCardToast(true);
                      window.setTimeout(() => setCardToast(false), 2000);
                    }}
                    className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-3 text-xs font-bold hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-800"
                  >
                    <Layers className="h-3.5 w-3.5" />
                    {cardToast ? "✓ Đã tạo thẻ SRS!" : "🃏 Tạo thẻ SRS"}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setActiveRecall((r) => !r);
                      setRevealedCues({});
                    }}
                    className={`inline-flex h-9 items-center gap-1.5 rounded-xl px-3.5 text-xs font-extrabold ${
                      activeRecall
                        ? "bg-amber-400 text-stone-950"
                        : "bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900"
                    }`}
                  >
                    {activeRecall ? (
                      <>
                        <Eye className="h-3.5 w-3.5" /> Hiện toàn bộ
                      </>
                    ) : (
                      <>
                        <EyeOff className="h-3.5 w-3.5" /> 🙈 Tự kiểm tra
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="px-6 pt-4">
                <h2 className="text-xl font-extrabold">{activeNote.title}</h2>
              </div>

              {/* 2-Column Cornell Grid */}
              <div className="mt-4 grid grid-cols-1 border-t border-stone-200 md:grid-cols-12 dark:border-stone-800">
                {/* Left 4 Cols: Cue Questions */}
                <div className="border-b border-amber-200 bg-amber-50/60 p-5 md:col-span-4 md:border-b-0 md:border-r dark:border-stone-800 dark:bg-stone-900/50">
                  <div className="text-xs font-extrabold uppercase text-amber-900 dark:text-amber-300">
                    ❓ Câu hỏi gợi nhớ (Cue Questions)
                  </div>
                  <div className="mt-3 space-y-2.5">
                    {activeNote.cueQuestions.map((q, idx) => (
                      <div
                        key={idx}
                        onClick={() =>
                          activeRecall && setRevealedCues((p) => ({ ...p, [idx]: !p[idx] }))
                        }
                        className={`rounded-xl border bg-white p-3 text-xs font-bold dark:bg-stone-900 ${
                          activeRecall
                            ? "cursor-pointer border-orange-400 hover:bg-orange-50"
                            : "border-amber-200 dark:border-stone-700"
                        }`}
                      >
                        {idx + 1}. {q}
                        {activeRecall && (
                          <div className="mt-1 text-[10.5px] font-normal text-orange-600">
                            {revealedCues[idx] ? "✓ Đã mở đáp án" : "Chạm hoặc bấm Space để mở"}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Right 8 Cols: Key Points + Video Timestamps + Examples + My Errors */}
                <div className="p-5 md:col-span-8">
                  {activeRecall &&
                  Object.values(revealedCues).filter(Boolean).length <
                    activeNote.cueQuestions.length ? (
                    <div className="space-y-4">
                      {activeNote.keyPoints.map((kp, idx) =>
                        revealedCues[idx] ? (
                          <div
                            key={kp.id}
                            className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs dark:border-emerald-900 dark:bg-emerald-950/30"
                          >
                            <b>Đáp án {idx + 1}:</b> {kp.text}{" "}
                            <Link
                              href={`/lesson/${activeNote.orderNo}?t=${kp.timestampSec}`}
                              className="font-mono-num ml-1 rounded bg-stone-900 px-2 py-0.5 text-[10.5px] font-bold text-white"
                            >
                              ▶ Tua video {kp.labelMmSs}
                            </Link>
                          </div>
                        ) : null
                      )}
                      <div className="rounded-2xl border-2 border-dashed border-stone-300 bg-stone-100/70 p-8 text-center dark:border-stone-700 dark:bg-stone-900">
                        <div className="text-sm font-extrabold">
                          🙈 Đang che cột Nội dung (Active Recall)
                        </div>
                        <p className="mt-1 text-xs text-stone-500">
                          Hãy tự nói to câu trả lời cho các Câu hỏi gợi nhớ bên trái, sau đó bấm{" "}
                          <kbd className="font-mono-num rounded border bg-white px-1.5 py-0.5 text-stone-800">
                            Space
                          </kbd>{" "}
                          để lật kiểm tra từng ý!
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4 text-sm">
                      <div>
                        <div className="text-xs font-extrabold uppercase text-stone-500">
                          📌 Ý chính (chạm ▶ mm:ss để mở lại đúng giây trong video)
                        </div>
                        <div className="mt-2 space-y-2">
                          {activeNote.keyPoints.map((kp) => (
                            <div
                              key={kp.id}
                              className="flex items-start gap-2 rounded-xl bg-stone-50 p-2.5 text-xs dark:bg-stone-900"
                            >
                              <Link
                                href={`/lesson/${activeNote.orderNo}?t=${kp.timestampSec}`}
                                className="font-mono-num shrink-0 rounded-md bg-stone-900 px-2 py-0.5 text-[11px] font-bold text-amber-300 hover:bg-orange-600 hover:text-white"
                              >
                                ▶ {kp.labelMmSs}
                              </Link>
                              <span className="leading-relaxed">{kp.text}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="border-t border-dashed border-stone-200 pt-3 dark:border-stone-800">
                        <div className="text-xs font-extrabold uppercase text-stone-500">
                          💬 Ví dụ của chính tôi
                        </div>
                        <textarea
                          rows={2}
                          value={activeNote.personalExamples}
                          onChange={(e) =>
                            updateCornellNote(activeNote.lessonId, {
                              personalExamples: e.target.value,
                            })
                          }
                          placeholder="Gõ câu ví dụ gắn với đời sống cá nhân của bạn..."
                          className="mt-1.5 w-full rounded-xl border border-stone-200 bg-stone-50 p-2.5 text-xs dark:border-stone-700 dark:bg-stone-900"
                        />
                      </div>

                      <div className="border-t border-dashed border-stone-200 pt-3 dark:border-stone-800">
                        <div className="text-xs font-extrabold uppercase text-red-700 dark:text-red-400">
                          ❌→✅ Lỗi của tôi ({activeNote.myErrors.length})
                        </div>
                        {activeNote.myErrors.length === 0 ? (
                          <p className="mt-1 text-xs text-stone-400">
                            Chưa có lỗi nào được ghi nhận ở bài này.
                          </p>
                        ) : (
                          <div className="mt-1.5 space-y-1.5 text-xs">
                            {activeNote.myErrors.map((er) => (
                              <div
                                key={er.id}
                                className="rounded-lg bg-red-50/70 p-2 dark:bg-red-950/30"
                              >
                                <s className="text-red-600">{er.wrong}</s> →{" "}
                                <b className="text-emerald-700 dark:text-emerald-400">{er.right}</b>
                                <span className="ml-2 text-stone-500">({er.ruleVi})</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      {activeNote.handwrittenImageDataUrl && (
                        <div className="border-t border-dashed border-stone-200 pt-3 dark:border-stone-800">
                          <div className="text-xs font-extrabold uppercase text-stone-500">
                            📷 Ảnh chụp trang vở tay đính kèm
                          </div>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={activeNote.handwrittenImageDataUrl}
                            alt="Ảnh vở viết tay"
                            className="mt-2 max-h-56 rounded-xl border border-stone-200 object-contain"
                          />
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Bottom Feynman 1-Sentence Summary + Spaced Review Action */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-stone-200 bg-stone-50 px-6 py-4 dark:border-stone-800 dark:bg-stone-900">
                <div className="flex-1 text-xs">
                  <b>✍️ Tóm tắt 1 câu (Feynman Summary):</b>{" "}
                  <span>
                    {activeNote.oneSentenceSummary ||
                      "Chưa nhập — sẽ tự chốt khi bạn hoàn thành Bước 7 của buổi học."}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      reviewCornellNote(activeNote.lessonId, false);
                      setActiveRecall(false);
                    }}
                    className="h-9 rounded-xl border border-stone-300 bg-white px-3.5 text-xs font-bold dark:border-stone-700 dark:bg-stone-800"
                  >
                    Chưa nhớ (ôn lại mai)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      reviewCornellNote(activeNote.lessonId, true);
                      setActiveRecall(false);
                    }}
                    className="h-9 rounded-xl bg-emerald-600 px-4 text-xs font-extrabold text-white hover:bg-emerald-700"
                  >
                    ✓ Đã nhớ kỹ (tăng mốc 1·3·7·14·30 ngày)
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-stone-300 p-12 text-center text-sm text-stone-500">
              Chưa có ghi chú nào khớp bộ lọc. Hãy bắt đầu buổi học đầu tiên để tạo Sổ ghi chú
              Cornell!
            </div>
          )}
        </div>
      </div>
    </DesktopShell>
  );
}

export default function NotesPage() {
  return (
    <Suspense fallback={<DesktopShell>Đang tải Sổ ghi chú...</DesktopShell>}>
      <NotesContent />
    </Suspense>
  );
}
