"use client";

import React, { use, useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Play,
  Pause,
  Volume2,
  Mic,
  Square,
  CheckCircle2,
  Smartphone,
  BookmarkPlus,
  ArrowRight,
  RotateCcw,
} from "lucide-react";
import { getLessonByOrder } from "@/lib/curriculum/roadmap";
import { useStudyStore } from "@/lib/state/study-store";
import { SKILL_THEME } from "@/lib/ui/skill-theme";
import { formatMmSs } from "@/lib/domain/srs";
import { speakEnglishText } from "@/lib/curriculum/mini-dictionary";
import { ClickableEnglishText } from "@/components/ClickableEnglishText";
import type { AIGradingResult } from "@/lib/types/domain";

export default function LessonPlayerPage({
  params,
}: {
  params: Promise<{ orderNo: string }>;
}) {
  const resolved = use(params);
  const orderNo = Math.max(1, Math.min(290, Number(resolved.orderNo) || 1));
  const lesson = useMemo(() => getLessonByOrder(orderNo), [orderNo]);
  const skillMeta = SKILL_THEME[lesson.skill];

  const router = useRouter();
  const searchParams = useSearchParams();
  const initialJumpSec = Number(searchParams.get("t") || 0);

  const {
    streak,
    srsCards,
    notes,
    latestLiveMicEvent,
    peerDeviceConnected,
    syncRoomCode,
    ensureCornellNote,
    addVideoTimestampNote,
    updateCornellNote,
    markVideoPartialCheckin,
    recordErrorsAndCards,
    addCustomSrsCard,
    reviewSrsCard,
    completeMainLesson,
  } = useStudyStore();

  const totalBudgetSec = (streak.gentleReturnRemaining > 0 ? 30 : lesson.estimatedMinutes) * 60;
  const [remainingSec, setRemainingSec] = useState(totalBudgetSec);
  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5 | 6 | 7>(initialJumpSec > 0 ? 2 : 1);

  // Ensure Cornell Note exists for this lesson
  useEffect(() => {
    ensureCornellNote(orderNo);
  }, [ensureCornellNote, orderNo]);
  const currentNote = notes[lesson.id];

  // 60-minute session countdown
  useEffect(() => {
    const id = window.setInterval(() => {
      setRemainingSec((s) => Math.max(0, s - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  // ---------------- STEP 1: WARM-UP 5 SRS CARDS ----------------
  const warmupDeck = useMemo(() => srsCards.slice(0, 5), [srsCards]);
  const [warmupIdx, setWarmupIdx] = useState(0);
  const [warmupFlipped, setWarmupFlipped] = useState(false);

  // ---------------- STEP 2: 10-MIN PRE-LESSON VIDEO + CORNELL ----------------
  const [videoSec, setVideoSec] = useState(initialJumpSec);
  const [videoPlaying, setVideoPlaying] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<0.75 | 1 | 1.25>(1);
  const [captionMode, setCaptionMode] = useState<"vi_en" | "en" | "off">("vi_en");
  const [useYoutubeEmbed, setUseYoutubeEmbed] = useState(false);
  const [activeCheckpointId, setActiveCheckpointId] = useState<string | null>(null);
  const [answeredCheckpoints, setAnsweredCheckpoints] = useState<Record<string, number>>({});
  const [quickNoteInput, setQuickNoteInput] = useState("");
  const noteInputRef = useRef<HTMLInputElement | null>(null);

  const activeSegment = useMemo(() => {
    return (
      lesson.video.segments.find(
        (seg) => videoSec >= seg.startSec && videoSec < seg.endSec
      ) ?? lesson.video.segments[lesson.video.segments.length - 1]
    );
  }, [lesson.video.segments, videoSec]);

  // Advance simulated/interactive 10-min pre-lesson video clock & trigger checkpoints
  useEffect(() => {
    if (!videoPlaying || step !== 2) return;
    const id = window.setInterval(() => {
      setVideoSec((prev) => {
        const next = Math.min(lesson.video.durationSec, prev + playbackSpeed);
        for (const cp of lesson.video.checkpoints) {
          if (
            prev < cp.timestampSec &&
            next >= cp.timestampSec &&
            answeredCheckpoints[cp.id] === undefined
          ) {
            setVideoPlaying(false);
            setActiveCheckpointId(cp.id);
            return cp.timestampSec;
          }
        }
        if (next >= lesson.video.durationSec * 0.8) {
          markVideoPartialCheckin(lesson.id, "windows_web");
        }
        if (next >= lesson.video.durationSec) {
          setVideoPlaying(false);
        }
        return next;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [
    videoPlaying,
    step,
    playbackSpeed,
    lesson.video.durationSec,
    lesson.video.checkpoints,
    lesson.id,
    answeredCheckpoints,
    markVideoPartialCheckin,
  ]);

  // Windows Keyboard Shortcuts: Space (play/pause), N (insert timestamp note), Left/Right (seek 5s), C (captions)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (step !== 2) return;
      const tag = (e.target as HTMLElement)?.tagName;
      const isTyping = tag === "INPUT" || tag === "TEXTAREA";
      if (!isTyping && e.code === "Space") {
        e.preventDefault();
        setVideoPlaying((p) => !p);
      } else if (!isTyping && (e.key === "n" || e.key === "N")) {
        e.preventDefault();
        setVideoPlaying(false);
        noteInputRef.current?.focus();
      } else if (!isTyping && e.key === "ArrowRight") {
        e.preventDefault();
        setVideoSec((s) => Math.min(lesson.video.durationSec, s + 5));
      } else if (!isTyping && e.key === "ArrowLeft") {
        e.preventDefault();
        setVideoSec((s) => Math.max(0, s - 5));
      } else if (!isTyping && (e.key === "c" || e.key === "C")) {
        e.preventDefault();
        setCaptionMode((m) => (m === "vi_en" ? "en" : m === "en" ? "off" : "vi_en"));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [step, lesson.video.durationSec]);

  const handleSaveQuickVideoNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickNoteInput.trim()) return;
    addVideoTimestampNote(orderNo, videoSec, quickNoteInput);
    setQuickNoteInput("");
  };

  // ---------------- STEP 3: COMPREHENSION QUIZ ----------------
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});

  // ---------------- STEP 4: GUIDED PRACTICE ----------------
  const [guidedAnswers, setGuidedAnswers] = useState<Record<string, string>>({});

  // ---------------- STEP 5 & 6: OUTPUT PRODUCT + AI FEEDBACK ----------------
  // Speaking state
  const [spIdx, setSpIdx] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [spokenInput, setSpokenInput] = useState("");
  const [speakingGrades, setSpeakingGrades] = useState<Record<number, AIGradingResult>>({});
  const [gradingLoading, setGradingLoading] = useState(false);
  const [savedErrorsToast, setSavedErrorsToast] = useState(false);

  // Receive live Wireless Mic broadcasts from Android Companion APK!
  useEffect(() => {
    if (!latestLiveMicEvent || latestLiveMicEvent.lessonId !== lesson.id) return;
    const idx = latestLiveMicEvent.sentenceIndex;
    setSpIdx(idx);
    setSpokenInput(latestLiveMicEvent.spokenTranscript);
    setSpeakingGrades((prev) => ({
      ...prev,
      [idx]: {
        prompt_version: "android-live-mic-v1",
        is_official_score: false,
        disclaimer_vi: "Đồng bộ tức thì từ Mic App Android (.APK)",
        scores: { FC: 3.0, LR: 3.0, GRA: 3.0, PR: 3.0 },
        band_estimate: 3.0,
        pronunciation_score_100: latestLiveMicEvent.pronunciationScore,
        top_errors: latestLiveMicEvent.topErrors,
        corrected_version: latestLiveMicEvent.targetSentence,
        encouragement: latestLiveMicEvent.encouragement,
      },
    }));
  }, [latestLiveMicEvent, lesson.id]);

  // Writing state
  const [writingDraft, setWritingDraft] = useState("");
  const [writingGrade, setWritingGrade] = useState<AIGradingResult | null>(null);
  const [rewriteDraft, setRewriteDraft] = useState("");
  const [rewriteSubmitted, setRewriteSubmitted] = useState(false);

  // Dictation state
  const [dictationInputs, setDictationInputs] = useState<Record<string, string>>({});
  const [dictationChecked, setDictationChecked] = useState(false);

  // Reading state
  const [readingAnswers, setReadingAnswers] = useState<Record<string, number>>({});
  const [paraphraseInputs, setParaphraseInputs] = useState<Record<string, string>>({});
  const [readingSubmitted, setReadingSubmitted] = useState(false);

  // ---------------- STEP 7: EXIT TICKET & FEYNMAN SUMMARY ----------------
  const [feynmanSummary, setFeynmanSummary] = useState(
    currentNote?.oneSentenceSummary || ""
  );
  const [confidence, setConfidence] = useState(4);

  const startBrowserSpeechCapture = useCallback((fallbackSentence: string) => {
    setIsRecording(true);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRec) {
      const rec = new SpeechRec();
      rec.lang = "en-US";
      rec.interimResults = false;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      rec.onresult = (ev: any) => {
        const transcript = ev.results?.[0]?.[0]?.transcript || "";
        setSpokenInput(transcript);
        setIsRecording(false);
      };
      rec.onerror = () => {
        setIsRecording(false);
      };
      rec.onend = () => {
        setIsRecording(false);
      };
      rec.start();
    } else {
      // Graceful fallback when browser lacks SpeechRecognition API
      window.setTimeout(() => {
        setSpokenInput((cur) => cur || fallbackSentence);
        setIsRecording(false);
      }, 1400);
    }
  }, []);

  const submitSpeakingSentence = async (sentenceIdx: number) => {
    const item = lesson.outputTask.speakingSentences?.[sentenceIdx];
    if (!item) return;
    setGradingLoading(true);
    try {
      const res = await fetch("/api/ai/grade-speaking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          stage: lesson.stage,
          cefr: lesson.cefr,
          targetSentence: item.sentenceEn,
          targetIpa: item.ipa,
          spokenTranscript: spokenInput || item.sentenceEn,
          focusPhonemes: item.focusPhonemes,
        }),
      });
      const data = (await res.json()) as AIGradingResult;
      setSpeakingGrades((prev) => ({ ...prev, [sentenceIdx]: data }));
    } finally {
      setGradingLoading(false);
    }
  };

  const submitWritingParagraph = async () => {
    setGradingLoading(true);
    try {
      const res = await fetch("/api/ai/grade-writing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          stage: lesson.stage,
          cefr: lesson.cefr,
          taskPromptVi: lesson.outputTask.writingPromptVi,
          submissionText: writingDraft,
          targetStructures: lesson.outputTask.targetStructures,
        }),
      });
      const data = (await res.json()) as AIGradingResult;
      setWritingGrade(data);
      setRewriteDraft(writingDraft);
      setStep(6);
    } finally {
      setGradingLoading(false);
    }
  };

  const activeCheckpoint = lesson.video.checkpoints.find((c) => c.id === activeCheckpointId);
  const wordCount = writingDraft.trim() ? writingDraft.trim().split(/\s+/).length : 0;

  return (
    <div className="flex min-h-screen flex-col bg-[#F5F5F4] text-stone-900 dark:bg-[#0C0A09] dark:text-stone-100">
      {/* FOCUS MODE TOP BAR (No sidebar distraction per GEMINI.md §6) */}
      <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 bg-white px-5 py-3 dark:border-stone-800 dark:bg-stone-950">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="rounded-xl border border-stone-200 px-3 py-1.5 text-xs font-bold hover:bg-stone-100 dark:border-stone-800 dark:hover:bg-stone-900"
          >
            ✕ Tạm dừng & Lưu
          </Link>
          <span
            className="rounded-full px-3 py-1 text-xs font-extrabold text-white"
            style={{ backgroundColor: skillMeta.hex }}
          >
            {skillMeta.emoji} Buổi {lesson.orderNo} · Bước {step}/7
          </span>
          <span className="hidden md:inline text-sm font-bold truncate max-w-md">
            {lesson.title}
          </span>
        </div>

        {/* 7-Step Progress Segments */}
        <div className="flex w-64 items-center gap-1.5 sm:w-80">
          {([1, 2, 3, 4, 5, 6, 7] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStep(s)}
              className="h-2 flex-1 rounded-full transition cursor-pointer"
              style={{
                backgroundColor: s <= step ? skillMeta.hex : "#E7E5E4",
                opacity: s === step ? 1 : s < step ? 0.75 : 0.45,
              }}
              title={`Chuyển tới Bước ${s}/7`}
            />
          ))}
        </div>

        <div className="flex items-center gap-3">
          {step === 2 && (
            <div className="hidden xl:flex items-center gap-2 text-[11.5px] text-stone-500">
              <span>
                <kbd className="font-mono-num rounded border bg-stone-100 px-1.5 py-0.5 text-stone-800">
                  Space
                </kbd>{" "}
                Phát
              </span>
              <span>
                <kbd className="font-mono-num rounded border bg-stone-100 px-1.5 py-0.5 text-stone-800">
                  N
                </kbd>{" "}
                Mốc giờ
              </span>
              <span>
                <kbd className="font-mono-num rounded border bg-stone-100 px-1.5 py-0.5 text-stone-800">
                  C
                </kbd>{" "}
                Phụ đề
              </span>
            </div>
          )}
          <span className="font-mono-num rounded-full bg-orange-100 px-3.5 py-1 text-sm font-extrabold text-orange-800 dark:bg-orange-950 dark:text-orange-300">
            ⏱ {formatMmSs(remainingSec)}
          </span>
        </div>
      </header>

      {/* MAIN FOCUS WORKSPACE */}
      <div className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col p-4 md:p-6">
        {/* ==================== STEP 1: WARM-UP (3 MIN) ==================== */}
        {step === 1 && (
          <div className="mx-auto w-full max-w-2xl rounded-2xl border border-stone-200 bg-white p-6 shadow-sm dark:border-stone-800 dark:bg-stone-950">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase text-stone-500">
                Bước 1/7 · Warm-up ({lesson.stepDurations.warmup} phút)
              </span>
              <span className="font-mono-num text-xs font-bold">
                Thẻ {Math.min(warmupIdx + 1, warmupDeck.length)}/{warmupDeck.length}
              </span>
            </div>
            <h2 className="mt-1 text-xl font-extrabold">
              Khởi động não: Nhìn nghĩa Việt → Nói to tiếng Anh trước khi lật thẻ
            </h2>

            {warmupDeck[warmupIdx] ? (
              <div className="mt-5 rounded-2xl border border-stone-200 bg-stone-50 p-6 text-center dark:border-stone-800 dark:bg-stone-900">
                <div className="text-xs font-semibold text-stone-500">Hãy nói thành tiếng:</div>
                <div className="mt-2 text-2xl font-extrabold">
                  &ldquo;{warmupDeck[warmupIdx].frontVi}&rdquo;
                </div>

                {warmupFlipped ? (
                  <div className="mt-5 border-t border-dashed border-stone-300 pt-5 dark:border-stone-700">
                    <div className="text-2xl font-extrabold text-emerald-700 dark:text-emerald-400">
                      {warmupDeck[warmupIdx].backEn}
                    </div>
                    {warmupDeck[warmupIdx].ipa && (
                      <div className="font-ipa mt-1 text-base text-stone-500">
                        {warmupDeck[warmupIdx].ipa}
                      </div>
                    )}
                    <p className="mt-2 text-sm italic text-stone-600 dark:text-stone-400">
                      {warmupDeck[warmupIdx].exampleEn}
                    </p>
                    <div className="mt-3 flex justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => speakEnglishText(warmupDeck[warmupIdx].backEn, 1.0)}
                        className="rounded-xl border border-stone-300 bg-white px-3 py-1.5 text-xs font-bold dark:border-stone-700 dark:bg-stone-800"
                      >
                        🔊 Nghe 1×
                      </button>
                      <button
                        type="button"
                        onClick={() => speakEnglishText(warmupDeck[warmupIdx].backEn, 0.75)}
                        className="rounded-xl border border-stone-300 bg-white px-3 py-1.5 text-xs font-bold dark:border-stone-700 dark:bg-stone-800"
                      >
                        🐢 Chậm 0.75×
                      </button>
                    </div>
                    <div className="mt-5 grid grid-cols-4 gap-2">
                      {(
                        [
                          ["again", "Quên (1p)", "bg-red-600"],
                          ["hard", "Khó (1n)", "bg-orange-600"],
                          ["good", "Nhớ (4n)", "bg-emerald-600"],
                          ["easy", "Dễ (9n)", "bg-blue-600"],
                        ] as const
                      ).map(([rating, label, color]) => (
                        <button
                          key={rating}
                          type="button"
                          onClick={() => {
                            reviewSrsCard(warmupDeck[warmupIdx].id, rating);
                            setWarmupFlipped(false);
                            if (warmupIdx + 1 < warmupDeck.length) {
                              setWarmupIdx(warmupIdx + 1);
                            } else {
                              setStep(2);
                            }
                          }}
                          className={`h-11 rounded-xl text-xs font-bold text-white ${color}`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setWarmupFlipped(true);
                      speakEnglishText(warmupDeck[warmupIdx].backEn, 0.95);
                    }}
                    className="mt-6 h-11 rounded-xl bg-stone-900 px-6 text-sm font-bold text-white dark:bg-stone-100 dark:text-stone-900"
                  >
                    Lật thẻ kiểm tra
                  </button>
                )}
              </div>
            ) : null}

            <div className="mt-5 flex items-center justify-between border-t border-stone-200 pt-4 dark:border-stone-800">
              <div className="text-xs text-stone-500">
                Mục tiêu hôm nay: <b>{lesson.objectives[0]}</b>
              </div>
              <button
                type="button"
                onClick={() => setStep(2)}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl px-4 text-sm font-bold text-white"
                style={{ backgroundColor: skillMeta.hex }}
              >
                Qua Bước 2: Video dạy trước →
              </button>
            </div>
          </div>
        )}

        {/* ==================== STEP 2: 60/40 SPLIT VIDEO + CORNELL NOTES ==================== */}
        {step === 2 && (
          <div className="grid flex-1 grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Left 60% (7 cols): 10-Min Pre-Lesson Video + Interactive Checkpoints */}
            <div className="flex flex-col gap-4 lg:col-span-7">
              <div className="flex flex-1 flex-col justify-between rounded-2xl bg-gradient-to-br from-stone-900 to-stone-800 p-6 text-white shadow-md">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="rounded-full bg-white/15 px-3 py-1 font-semibold">
                    📺 {lesson.video.channel} · Tier {lesson.video.tier}
                  </span>
                  <div className="flex items-center gap-2">
                    {lesson.video.youtubeId && (
                      <button
                        type="button"
                        onClick={() => setUseYoutubeEmbed((v) => !v)}
                        className="rounded-lg bg-white/15 px-2.5 py-1 font-bold hover:bg-white/25"
                      >
                        {useYoutubeEmbed ? "Khung bài giảng song ngữ" : "Mở YouTube gốc"}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        setPlaybackSpeed((s) => (s === 0.75 ? 1 : s === 1 ? 1.25 : 0.75))
                      }
                      className="font-mono-num rounded-lg bg-white/15 px-2.5 py-1 font-bold"
                    >
                      {playbackSpeed}×
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setCaptionMode((m) =>
                          m === "vi_en" ? "en" : m === "en" ? "off" : "vi_en"
                        )
                      }
                      className="rounded-lg bg-white/15 px-2.5 py-1 font-bold"
                    >
                      CC: {captionMode === "vi_en" ? "VI + EN" : captionMode.toUpperCase()}
                    </button>
                  </div>
                </div>

                {useYoutubeEmbed && lesson.video.youtubeId ? (
                  <div className="my-4 aspect-video w-full overflow-hidden rounded-xl bg-black">
                    <iframe
                      className="h-full w-full"
                      src={`https://www.youtube.com/embed/${lesson.video.youtubeId}?cc_load_policy=1`}
                      title={lesson.title}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                ) : (
                  <div className="my-6 space-y-4">
                    <div className="text-xs font-bold uppercase tracking-wider text-amber-300">
                      {activeSegment.partLabel}
                    </div>
                    <h2 className="text-2xl font-extrabold leading-snug md:text-3xl">
                      {activeSegment.visualHeadline}
                    </h2>
                    {activeSegment.ipaHighlight && (
                      <div className="font-ipa inline-block rounded-2xl border border-orange-400/50 bg-orange-500/15 px-4 py-2.5 text-2xl font-bold text-amber-200">
                        {activeSegment.ipaHighlight}
                      </div>
                    )}
                    {activeSegment.vietnameseMistakeTip && (
                      <div className="rounded-xl border border-amber-400/30 bg-amber-400/10 p-3 text-xs text-amber-100">
                        ⚠️ <b>Mẹo sửa lỗi người Việt:</b> {activeSegment.vietnameseMistakeTip}
                      </div>
                    )}
                  </div>
                )}

                {/* Bilingual Subtitle Box & Timeline with Yellow Note Markers */}
                <div>
                  {captionMode !== "off" && (
                    <div className="mb-4 rounded-xl bg-black/60 px-4 py-3 text-center">
                      <div className="text-base font-semibold text-amber-300">
                        &ldquo;{activeSegment.subtitleEn}&rdquo;
                      </div>
                      {captionMode === "vi_en" && (
                        <div className="mt-1 text-sm text-stone-200">
                          {activeSegment.subtitleVi}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Interactive Scrub Bar */}
                  <div
                    className="relative h-2.5 w-full cursor-pointer rounded-full bg-white/25"
                    onClick={(e) => {
                      const rect = e.currentTarget.getBoundingClientRect();
                      const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
                      setVideoSec(Math.round(ratio * lesson.video.durationSec));
                    }}
                  >
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${(videoSec / lesson.video.durationSec) * 100}%`,
                        backgroundColor: skillMeta.hex,
                      }}
                    />
                    {/* Yellow Dots = User's Cornell Timestamp Notes */}
                    {(currentNote?.keyPoints ?? []).map((kp) => (
                      <button
                        key={kp.id}
                        type="button"
                        onClick={(ev) => {
                          ev.stopPropagation();
                          setVideoSec(kp.timestampSec);
                        }}
                        className="absolute -top-1 h-4 w-4 -translate-x-1/2 rounded-full border-2 border-stone-900 bg-yellow-300"
                        style={{
                          left: `${Math.min(100, (kp.timestampSec / lesson.video.durationSec) * 100)}%`,
                        }}
                        title={`Mốc ghi chú ${kp.labelMmSs}: ${kp.text}`}
                      />
                    ))}
                    {/* Blue Squares = Mandatory Checkpoints */}
                    {lesson.video.checkpoints.map((cp) => (
                      <button
                        key={cp.id}
                        type="button"
                        onClick={(ev) => {
                          ev.stopPropagation();
                          setVideoSec(cp.timestampSec);
                          setActiveCheckpointId(cp.id);
                          setVideoPlaying(false);
                        }}
                        className="absolute -top-1 h-4 w-4 -translate-x-1/2 rounded border-2 border-stone-900 bg-sky-400"
                        style={{
                          left: `${(cp.timestampSec / lesson.video.durationSec) * 100}%`,
                        }}
                        title={`Checkpoint tại ${formatMmSs(cp.timestampSec)}`}
                      />
                    ))}
                  </div>

                  {/* Playback Controls */}
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-stone-300">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setVideoPlaying((p) => !p)}
                        className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-white px-3.5 font-bold text-stone-900"
                      >
                        {videoPlaying ? (
                          <>
                            <Pause className="h-4 w-4" /> Tạm dừng
                          </>
                        ) : (
                          <>
                            <Play className="h-4 w-4 fill-current" /> Phát bài giảng
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => speakEnglishText(activeSegment.subtitleEn, playbackSpeed)}
                        className="inline-flex h-9 items-center gap-1 rounded-xl bg-white/15 px-3 font-semibold text-white hover:bg-white/25"
                      >
                        <Volume2 className="h-3.5 w-3.5" /> Nghe câu mẫu
                      </button>
                      <span className="font-mono-num">
                        {formatMmSs(videoSec)} / {formatMmSs(lesson.video.durationSec)}
                      </span>
                    </div>
                    <span>🟡 Mốc ghi chú · 🟦 Checkpoint dừng hỏi</span>
                  </div>
                </div>
              </div>

              {/* Active Checkpoint Modal Card */}
              {activeCheckpoint ? (
                <div className="animate-pop rounded-2xl border-2 border-sky-400 bg-sky-50 p-4 dark:bg-sky-950/50">
                  <div className="text-xs font-extrabold uppercase text-sky-700 dark:text-sky-300">
                    🟦 Câu hỏi Checkpoint tại {formatMmSs(activeCheckpoint.timestampSec)}
                  </div>
                  <div className="mt-1 text-sm font-bold">{activeCheckpoint.questionVi}</div>
                  <div className="mt-2.5 space-y-1.5">
                    {activeCheckpoint.options.map((opt, idx) => {
                      const picked = answeredCheckpoints[activeCheckpoint.id];
                      const isCorrect = idx === activeCheckpoint.correctIndex;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => {
                            setAnsweredCheckpoints((p) => ({
                              ...p,
                              [activeCheckpoint.id]: idx,
                            }));
                          }}
                          className={`w-full rounded-xl border px-3 py-2 text-left text-xs font-semibold transition ${
                            picked === undefined
                              ? "border-sky-200 bg-white hover:bg-sky-100 dark:border-stone-700 dark:bg-stone-900"
                              : isCorrect
                                ? "border-emerald-500 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200"
                                : picked === idx
                                  ? "border-red-400 bg-red-50 text-red-900"
                                  : "opacity-60"
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {answeredCheckpoints[activeCheckpoint.id] !== undefined && (
                    <div className="mt-3 flex items-center justify-between border-t border-sky-200 pt-2.5 text-xs">
                      <span className="text-sky-900 dark:text-sky-200">
                        💡 {activeCheckpoint.explanationVi}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveCheckpointId(null);
                          setVideoPlaying(true);
                        }}
                        className="ml-3 shrink-0 rounded-lg bg-sky-600 px-3 py-1.5 font-bold text-white"
                      >
                        Phát tiếp ▶
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex items-center justify-between rounded-2xl border border-stone-200 bg-white px-4 py-3 text-xs dark:border-stone-800 dark:bg-stone-950">
                  <span>
                    Nguồn tài liệu chính:{" "}
                    <a
                      href={lesson.primaryResource.url}
                      target="_blank"
                      rel="noreferrer"
                      className="font-bold underline"
                    >
                      {lesson.primaryResource.title}
                    </a>{" "}
                    (Tier {lesson.primaryResource.tier})
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      markVideoPartialCheckin(lesson.id, "windows_web");
                      setStep(3);
                    }}
                    className="inline-flex h-9 items-center gap-1 rounded-xl px-4 font-bold text-white"
                    style={{ backgroundColor: skillMeta.hex }}
                  >
                    Qua Bước 3: Quiz hiểu bài →
                  </button>
                </div>
              )}
            </div>

            {/* Right 40% (5 cols): Persistent Live Cornell Note Editor (No Scrolling Away!) */}
            <div className="flex flex-col overflow-hidden rounded-2xl border-2 border-yellow-300 bg-white shadow-sm lg:col-span-5 dark:border-yellow-700 dark:bg-stone-950">
              <div className="flex items-center justify-between border-b border-yellow-200 bg-yellow-50 px-4 py-3 dark:border-yellow-900 dark:bg-yellow-950/30">
                <div>
                  <h3 className="text-sm font-extrabold">
                    📝 Sổ ghi chú Cornell · Buổi {lesson.orderNo}
                  </h3>
                  <p className="text-[11px] text-stone-500">
                    Tự lưu & đồng bộ tức thì sang App Android (.APK)
                  </p>
                </div>
                <span className="rounded-md bg-yellow-200 px-2 py-0.5 text-[11px] font-bold text-yellow-900">
                  Phím N = Chèn mốc
                </span>
              </div>

              {/* Timestamp Quick Capture Form */}
              <form
                onSubmit={handleSaveQuickVideoNote}
                className="flex gap-2 border-b border-stone-200 p-3 dark:border-stone-800"
              >
                <span className="font-mono-num inline-flex h-9 shrink-0 items-center rounded-lg bg-stone-900 px-2.5 text-xs font-bold text-amber-300">
                  ▶ {formatMmSs(videoSec)}
                </span>
                <input
                  ref={noteInputRef}
                  value={quickNoteInput}
                  onChange={(e) => setQuickNoteInput(e.target.value)}
                  placeholder="Gõ ý chính tại mốc giờ này rồi Enter..."
                  className="h-9 flex-1 rounded-lg border border-stone-300 px-3 text-xs focus:border-orange-500 focus:outline-none dark:border-stone-700 dark:bg-stone-900"
                />
                <button
                  type="submit"
                  className="h-9 rounded-lg bg-stone-900 px-3 text-xs font-bold text-white dark:bg-stone-100 dark:text-stone-900"
                >
                  + Lưu
                </button>
              </form>

              {/* 2-Column Cornell Layout Inside Right Panel */}
              <div className="grid flex-1 grid-cols-12 divide-x divide-stone-200 dark:divide-stone-800">
                {/* Left Cue Column */}
                <div className="col-span-4 bg-amber-50/50 p-3 text-xs dark:bg-stone-900/50">
                  <div className="font-extrabold text-amber-900 dark:text-amber-300">
                    ❓ CÂU HỎI GỢI NHỚ
                  </div>
                  <div className="mt-2 space-y-2">
                    {(currentNote?.cueQuestions ?? lesson.defaultCornellCueQuestions).map(
                      (q, idx) => (
                        <textarea
                          key={idx}
                          rows={3}
                          value={q}
                          onChange={(e) => {
                            const next = [...(currentNote?.cueQuestions ?? [])];
                            next[idx] = e.target.value;
                            updateCornellNote(lesson.id, { cueQuestions: next });
                          }}
                          className="w-full rounded-lg border border-amber-200 bg-white p-2 text-[11.5px] font-semibold dark:border-stone-700 dark:bg-stone-900"
                        />
                      )
                    )}
                  </div>
                </div>

                {/* Right Key Points + Personal Examples + My Errors */}
                <div className="col-span-8 space-y-3 p-3 text-xs">
                  <div>
                    <div className="font-extrabold">📌 Ý CHÍNH (chạm ▶ mm:ss để tua lại)</div>
                    <div className="mt-1.5 space-y-1.5">
                      {(currentNote?.keyPoints ?? []).map((kp) => (
                        <div
                          key={kp.id}
                          className="flex items-start gap-1.5 rounded-lg bg-stone-50 p-1.5 dark:bg-stone-900"
                        >
                          <button
                            type="button"
                            onClick={() => setVideoSec(kp.timestampSec)}
                            className="font-mono-num shrink-0 rounded bg-stone-900 px-1.5 py-0.5 text-[10.5px] font-bold text-white hover:bg-orange-600"
                          >
                            ▶ {kp.labelMmSs}
                          </button>
                          <span className="leading-snug">{kp.text}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="border-t border-dashed border-stone-200 pt-2.5 dark:border-stone-800">
                    <div className="font-extrabold">💬 VÍ DỤ CỦA CHÍNH TÔI (gắn đời sống)</div>
                    <textarea
                      rows={2}
                      value={currentNote?.personalExamples ?? ""}
                      onChange={(e) =>
                        updateCornellNote(lesson.id, { personalExamples: e.target.value })
                      }
                      placeholder="Đặt 1–2 câu về chính gia đình/công việc của bạn..."
                      className="mt-1 w-full rounded-lg border border-stone-200 bg-stone-50 p-2 text-xs dark:border-stone-700 dark:bg-stone-900"
                    />
                  </div>

                  <div className="border-t border-dashed border-stone-200 pt-2.5 dark:border-stone-800">
                    <div className="font-extrabold text-red-700 dark:text-red-400">
                      ❌→✅ LỖI CỦA TÔI ({currentNote?.myErrors.length ?? 0})
                    </div>
                    {(currentNote?.myErrors ?? []).length === 0 ? (
                      <p className="mt-1 text-[11px] text-stone-400">
                        Các lỗi AI phát hiện ở Bước 5–6 sẽ đồng bộ 1 chạm vào đây.
                      </p>
                    ) : (
                      <div className="mt-1 space-y-1">
                        {currentNote?.myErrors.map((er) => (
                          <div key={er.id} className="text-[11.5px]">
                            <s className="text-red-600">{er.wrong}</s> →{" "}
                            <b className="text-emerald-700 dark:text-emerald-400">{er.right}</b>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==================== STEP 3: QUIZ (2 MIN) ==================== */}
        {step === 3 && (
          <div className="mx-auto w-full max-w-2xl rounded-2xl border border-stone-200 bg-white p-6 dark:border-stone-800 dark:bg-stone-950">
            <div className="text-xs font-bold uppercase text-stone-500">
              Bước 3/7 · Quiz kiểm tra hiểu bài ({lesson.stepDurations.quiz} phút)
            </div>
            <h2 className="mt-1 text-xl font-extrabold">
              3 câu kiểm tra nhanh kiến thức từ Video dạy trước
            </h2>
            <div className="mt-4 space-y-4">
              {lesson.quiz.map((q, qIdx) => {
                const picked = quizAnswers[q.id];
                return (
                  <div
                    key={q.id}
                    className="rounded-xl border border-stone-200 p-4 dark:border-stone-800"
                  >
                    <div className="text-sm font-bold">
                      Câu {qIdx + 1}: {q.questionVi}
                    </div>
                    <div className="mt-2.5 space-y-1.5">
                      {q.options.map((opt, oIdx) => {
                        const isRight = oIdx === q.correctIndex;
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => setQuizAnswers((p) => ({ ...p, [q.id]: oIdx }))}
                            className={`w-full rounded-xl border px-3.5 py-2 text-left text-xs font-semibold transition ${
                              picked === undefined
                                ? "border-stone-200 hover:bg-stone-50 dark:border-stone-700 dark:hover:bg-stone-900"
                                : isRight
                                  ? "border-emerald-500 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200"
                                  : picked === oIdx
                                    ? "border-red-400 bg-red-50 text-red-900"
                                    : "opacity-60"
                            }`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                    {picked !== undefined && (
                      <div className="mt-2 text-xs text-stone-600 dark:text-stone-400">
                        💡 {q.explanationVi}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setStep(4)}
                className="inline-flex h-11 items-center gap-1.5 rounded-xl px-5 text-sm font-bold text-white"
                style={{ backgroundColor: skillMeta.hex }}
              >
                Qua Bước 4: Luyện có hướng dẫn (20&apos;) →
              </button>
            </div>
          </div>
        )}

        {/* ==================== STEP 4: GUIDED PRACTICE (20 MIN) ==================== */}
        {step === 4 && (
          <div className="mx-auto w-full max-w-3xl rounded-2xl border border-stone-200 bg-white p-6 dark:border-stone-800 dark:bg-stone-950">
            <div className="text-xs font-bold uppercase text-stone-500">
              Bước 4/7 · Luyện tập có hướng dẫn ({lesson.stepDurations.guided} phút)
            </div>
            <h2 className="mt-1 text-xl font-extrabold">
              Thực hành từng bước trước khi tạo sản phẩm đầu ra
            </h2>
            <div className="mt-4 space-y-4">
              {lesson.guidedPractice.map((gp, idx) => {
                const ans = guidedAnswers[gp.id];
                const isCorrect = ans === gp.correctOption;
                return (
                  <div
                    key={gp.id}
                    className="rounded-xl border border-stone-200 p-4 dark:border-stone-800"
                  >
                    <div className="text-sm font-bold">
                      Bài {idx + 1}: {gp.promptVi}
                    </div>
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {(gp.options ?? []).map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => {
                            setGuidedAnswers((p) => ({ ...p, [gp.id]: opt }));
                            if (opt !== gp.correctOption && gp.correctOption) {
                              recordErrorsAndCards({
                                lessonId: lesson.id,
                                orderNo: lesson.orderNo,
                                skill: lesson.skill,
                                errors: [
                                  {
                                    category: gp.errorCategory,
                                    wrong: opt,
                                    corrected: gp.correctOption,
                                    explanation_vi: gp.hintVi,
                                  },
                                ],
                              });
                            }
                          }}
                          className={`rounded-xl border px-4 py-2 text-xs font-bold transition ${
                            ans === undefined
                              ? "border-stone-300 bg-stone-50 hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-900"
                              : opt === gp.correctOption
                                ? "border-emerald-500 bg-emerald-600 text-white"
                                : ans === opt
                                  ? "border-red-500 bg-red-600 text-white"
                                  : "opacity-50"
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                    {ans !== undefined && (
                      <div
                        className={`mt-2.5 text-xs ${
                          isCorrect ? "text-emerald-700 dark:text-emerald-400" : "text-amber-700 dark:text-amber-300"
                        }`}
                      >
                        {isCorrect ? "✅ Chính xác! " : "⚠️ Gợi ý sửa (đã lưu vào Sổ lỗi): "}
                        {gp.hintVi}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setStep(5)}
                className="inline-flex h-11 items-center gap-1.5 rounded-xl px-6 text-sm font-bold text-white"
                style={{ backgroundColor: skillMeta.hex }}
              >
                Qua Bước 5: Sản phẩm đầu ra ({lesson.stepDurations.output}&apos;) →
              </button>
            </div>
          </div>
        )}

        {/* ==================== STEP 5 & 6: SKILL-SPECIFIC WORKSTATIONS ==================== */}
        {(step === 5 || step === 6) && (
          <div className="flex-1">
            {/* 1. SPEAKING STUDIO (with Wireless Android Mic Bridge!) */}
            {lesson.outputTask.type === "speaking_sentences" &&
              lesson.outputTask.speakingSentences && (
                <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                  <div className="rounded-2xl border border-stone-200 bg-white p-6 lg:col-span-7 dark:border-stone-800 dark:bg-stone-950">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold uppercase text-orange-600">
                        🗣️ Speaking Studio · Câu {spIdx + 1}/
                        {lesson.outputTask.speakingSentences.length}
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-stone-100 px-3 py-1 text-xs font-semibold dark:bg-stone-900">
                        <Smartphone className="h-3.5 w-3.5 text-orange-500" />
                        {peerDeviceConnected
                          ? `Đã nối Mic Android (${syncRoomCode})`
                          : `Mở tab Thu âm trên APK (mã ${syncRoomCode}) để dùng Mic điện thoại`}
                      </span>
                    </div>

                    {(() => {
                      const item = lesson.outputTask.speakingSentences![spIdx];
                      const grade = speakingGrades[spIdx];
                      return (
                        <div className="mt-4">
                          <div className="rounded-2xl border border-orange-200 bg-orange-50/50 p-5 text-center dark:border-orange-900/60 dark:bg-orange-950/20">
                            <div className="text-2xl font-extrabold leading-relaxed">
                              <ClickableEnglishText
                                text={item.sentenceEn}
                                onSaveWordToSrs={(word, entry, ctx) =>
                                  addCustomSrsCard({
                                    lessonId: lesson.id,
                                    lessonOrderNo: lesson.orderNo,
                                    frontVi: entry.meaningVi,
                                    backEn: word,
                                    ipa: entry.ipa,
                                    exampleEn: ctx,
                                  })
                                }
                              />
                            </div>
                            <div className="font-ipa mt-2 text-base text-stone-600 dark:text-stone-400">
                              {item.ipa}
                            </div>
                            <div className="mt-1 text-xs text-stone-500">{item.meaningVi}</div>

                            <div className="mt-4 flex flex-wrap justify-center gap-2">
                              <button
                                type="button"
                                onClick={() => speakEnglishText(item.sentenceEn, 1.0)}
                                className="rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-xs font-bold dark:border-stone-700 dark:bg-stone-800"
                              >
                                🔊 Nghe mẫu 1×
                              </button>
                              <button
                                type="button"
                                onClick={() => speakEnglishText(item.sentenceEn, 0.75)}
                                className="rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-xs font-bold dark:border-stone-700 dark:bg-stone-800"
                              >
                                🐢 Chậm 0.75×
                              </button>
                            </div>
                          </div>

                          <div className="mt-4 rounded-xl border border-stone-200 p-4 dark:border-stone-800">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <button
                                type="button"
                                onClick={() => startBrowserSpeechCapture(item.sentenceEn)}
                                className={`inline-flex h-11 items-center gap-2 rounded-xl px-5 text-sm font-extrabold text-white ${
                                  isRecording ? "animate-pulse bg-red-600" : "bg-orange-500 hover:bg-orange-600"
                                }`}
                              >
                                {isRecording ? (
                                  <>
                                    <Square className="h-4 w-4" /> Đang nghe giọng bạn...
                                  </>
                                ) : (
                                  <>
                                    <Mic className="h-4 w-4" /> Bấm Thu âm trên PC
                                  </>
                                )}
                              </button>

                              <button
                                type="button"
                                disabled={gradingLoading}
                                onClick={() => submitSpeakingSentence(spIdx)}
                                className="h-11 rounded-xl bg-stone-900 px-5 text-sm font-bold text-white dark:bg-stone-100 dark:text-stone-900"
                              >
                                {gradingLoading ? "Đang chấm IPA..." : "Chấm phát âm IPA →"}
                              </button>
                            </div>

                            <input
                              value={spokenInput}
                              onChange={(e) => setSpokenInput(e.target.value)}
                              placeholder="Giọng nhận diện từ Mic (hoặc gõ thử câu bạn vừa đọc để kiểm thử lỗi nuốt âm)..."
                              className="mt-3 h-10 w-full rounded-xl border border-stone-300 px-3 text-xs dark:border-stone-700 dark:bg-stone-900"
                            />
                            <div className="mt-1.5 text-[11px] text-stone-500">
                              ⚠️ Lỗi người Việt cần tránh ở câu này: <b>{item.commonVietMistake}</b>
                            </div>
                          </div>

                          {/* Sentence Navigation */}
                          <div className="mt-4 flex items-center justify-between">
                            <div className="flex gap-1.5">
                              {lesson.outputTask.speakingSentences!.map((s, idx) => (
                                <button
                                  key={s.id}
                                  type="button"
                                  onClick={() => {
                                    setSpIdx(idx);
                                    setSpokenInput("");
                                  }}
                                  className={`h-9 w-9 rounded-xl font-mono-num text-xs font-bold ${
                                    idx === spIdx
                                      ? "bg-orange-500 text-white"
                                      : speakingGrades[idx]
                                        ? "bg-emerald-100 text-emerald-800"
                                        : "bg-stone-100 text-stone-600 dark:bg-stone-900"
                                  }`}
                                >
                                  {idx + 1}
                                </button>
                              ))}
                            </div>

                            <button
                              type="button"
                              onClick={() => setStep(7)}
                              disabled={Object.keys(speakingGrades).length === 0}
                              className="inline-flex h-11 items-center gap-1.5 rounded-xl bg-emerald-600 px-5 text-sm font-extrabold text-white disabled:opacity-40"
                            >
                              Qua Bước 7: Tóm tắt 1 câu & Điểm danh →
                            </button>
                          </div>
                        </div>
                      );
                    })()}
                  </div>

                  {/* Right 5 Cols: Pronunciation Feedback + Save to Cornell */}
                  <div className="rounded-2xl border border-stone-200 bg-white p-6 lg:col-span-5 dark:border-stone-800 dark:bg-stone-950">
                    <h3 className="text-base font-extrabold">
                      Kết quả chấm phát âm & IELTS Speaking Descriptors
                    </h3>
                    {speakingGrades[spIdx] ? (
                      <div className="mt-4 space-y-4">
                        <div className="flex items-center justify-between rounded-2xl bg-stone-50 p-4 dark:bg-stone-900">
                          <div>
                            <div className="text-xs text-stone-500">Điểm rõ âm IPA</div>
                            <div className="font-mono-num text-3xl font-extrabold text-emerald-600">
                              {speakingGrades[spIdx].pronunciation_score_100 ?? 80}
                              <span className="text-sm text-stone-400">/100</span>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-xs text-stone-500">Band ước tính</div>
                            <div className="font-mono-num text-2xl font-extrabold text-orange-600">
                              {speakingGrades[spIdx].band_estimate.toFixed(1)}
                            </div>
                          </div>
                        </div>

                        <div className="rounded-xl bg-emerald-50 p-3 text-xs text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200">
                          👏 {speakingGrades[spIdx].encouragement}
                        </div>

                        {speakingGrades[spIdx].top_errors.length > 0 && (
                          <div className="space-y-2">
                            <div className="text-xs font-extrabold uppercase text-stone-500">
                              Tối đa 3 điểm cần chỉnh:
                            </div>
                            {speakingGrades[spIdx].top_errors.map((err, i) => (
                              <div
                                key={i}
                                className="rounded-xl border border-red-200 bg-red-50/70 p-3 text-xs dark:border-red-900 dark:bg-red-950/30"
                              >
                                <div>
                                  <s className="text-red-600">{err.wrong}</s> →{" "}
                                  <b className="text-emerald-700 dark:text-emerald-400">
                                    {err.corrected}
                                  </b>
                                </div>
                                <div className="mt-1 text-stone-600 dark:text-stone-300">
                                  {err.explanation_vi}
                                </div>
                              </div>
                            ))}
                            <button
                              type="button"
                              onClick={() => {
                                recordErrorsAndCards({
                                  lessonId: lesson.id,
                                  orderNo: lesson.orderNo,
                                  skill: "speaking",
                                  errors: speakingGrades[spIdx].top_errors,
                                });
                                setSavedErrorsToast(true);
                                window.setTimeout(() => setSavedErrorsToast(false), 2000);
                              }}
                              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-3.5 text-xs font-bold hover:bg-stone-50 dark:border-stone-700 dark:bg-stone-900"
                            >
                              <BookmarkPlus className="h-3.5 w-3.5" />
                              {savedErrorsToast
                                ? "✓ Đã lưu vào Ghi chú Cornell & Sổ lỗi!"
                                : "📝 Lưu lỗi vào Ghi chú Cornell & Sổ lỗi"}
                            </button>
                          </div>
                        )}
                        <p className="text-[11px] text-stone-400">
                          *{speakingGrades[spIdx].disclaimer_vi}
                        </p>
                      </div>
                    ) : (
                      <p className="mt-4 text-sm text-stone-500">
                        Hãy bấm <b>Thu âm trên PC</b> (hoặc gửi bản thu từ <b>App Android</b>) rồi bấm{" "}
                        <b>Chấm phát âm IPA</b> để xem phân tích từng âm.
                      </p>
                    )}
                  </div>
                </div>
              )}

            {/* 2. WRITING LAB — 2-COLUMN COMPUTER-DELIVERED IELTS LAYOUT */}
            {lesson.outputTask.type === "writing_paragraph" && (
              <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                {/* Left Column: Prompt + Editor + Mandatory 1x Clean Rewrite */}
                <div className="space-y-4 lg:col-span-6">
                  <div className="rounded-2xl border border-violet-200 bg-violet-50/70 p-4 dark:border-violet-900 dark:bg-violet-950/30">
                    <div className="text-xs font-extrabold uppercase text-violet-700 dark:text-violet-300">
                      ✍️ Đề bài Writing ({lesson.cefr} · Không dùng đề IELTS thật ở Chặng 1)
                    </div>
                    <p className="mt-1 text-sm font-semibold">
                      {lesson.outputTask.writingPromptVi}
                    </p>
                    <ul className="mt-2 list-disc pl-5 text-xs text-stone-600 dark:text-stone-300">
                      {(lesson.outputTask.writingChecklistVi ?? []).map((ck) => (
                        <li key={ck}>{ck}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-2xl border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-950">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-extrabold">Bản viết lần 1 của bạn</span>
                      <span className="font-mono-num rounded-md bg-stone-100 px-2.5 py-0.5 text-xs font-bold dark:bg-stone-800">
                        {wordCount} / {lesson.outputTask.minWords ?? 60}–
                        {lesson.outputTask.maxWords ?? 110} từ
                      </span>
                    </div>
                    <textarea
                      rows={6}
                      value={writingDraft}
                      onChange={(e) => setWritingDraft(e.target.value)}
                      placeholder="Gõ bài viết bằng bàn phím máy tính... (Ví dụ thử: My family have four people. My father work in a bank. My mother is teacher. I very like my sister because she is kind.)"
                      className="mt-2.5 w-full rounded-xl border border-stone-300 p-3.5 text-sm leading-relaxed focus:border-violet-500 focus:outline-none dark:border-stone-700 dark:bg-stone-900"
                    />
                    <div className="mt-3 flex justify-end">
                      <button
                        type="button"
                        disabled={gradingLoading || writingDraft.trim().length < 12}
                        onClick={submitWritingParagraph}
                        className="h-11 rounded-xl bg-[#8B5CF6] px-5 text-sm font-extrabold text-white disabled:opacity-40"
                      >
                        {gradingLoading ? "AI đang chấm 4 tiêu chí..." : "Chấm bài theo 4 tiêu chí IELTS →"}
                      </button>
                    </div>
                  </div>

                  {/* Mandatory 1x Clean Rewrite Box */}
                  {writingGrade && (
                    <div className="animate-pop rounded-2xl border-2 border-[#8B5CF6] bg-white p-5 dark:bg-stone-950">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-extrabold text-violet-700 dark:text-violet-300">
                          ✍️ Gõ lại bản hoàn chỉnh sạch lỗi (Bắt buộc 1 lần để nhớ lâu)
                        </span>
                        {rewriteSubmitted && (
                          <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
                            ✓ Đã hoàn thành sửa bài
                          </span>
                        )}
                      </div>
                      <textarea
                        rows={5}
                        value={rewriteDraft}
                        onChange={(e) => setRewriteDraft(e.target.value)}
                        className="mt-2.5 w-full rounded-xl border border-stone-300 bg-stone-50 p-3 text-sm leading-relaxed dark:border-stone-700 dark:bg-stone-900"
                      />
                      <div className="mt-3 flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setRewriteDraft(writingGrade.corrected_version);
                          }}
                          className="h-10 rounded-xl border border-stone-300 px-3.5 text-xs font-bold"
                        >
                          Đối chiếu bản gợi ý
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setRewriteSubmitted(true);
                            setStep(7);
                          }}
                          className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-emerald-600 px-5 text-sm font-extrabold text-white"
                        >
                          Nộp bản sửa & Qua Bước 7 <ArrowRight className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Right Column: IELTS Band Descriptors Evaluation */}
                <div className="rounded-2xl border border-stone-200 bg-white p-6 lg:col-span-6 dark:border-stone-800 dark:bg-stone-950">
                  <h3 className="text-base font-extrabold">
                    Bảng chấm IELTS Public Band Descriptors (4 tiêu chí)
                  </h3>
                  {writingGrade ? (
                    <div className="mt-4 space-y-4">
                      <div className="flex items-center justify-between rounded-2xl bg-violet-50 p-4 dark:bg-violet-950/30">
                        <div className="grid grid-cols-4 gap-3">
                          {Object.entries(writingGrade.scores).map(([k, v]) => (
                            <div
                              key={k}
                              className="rounded-xl bg-white px-3 py-2 text-center shadow-xs dark:bg-stone-900"
                            >
                              <div className="text-[11px] font-bold text-stone-500">{k}</div>
                              <div className="font-mono-num text-base font-extrabold">
                                {Number(v).toFixed(1)}
                              </div>
                            </div>
                          ))}
                        </div>
                        <div className="text-right">
                          <div className="text-xs text-stone-500">Band ước tính</div>
                          <div className="font-mono-num text-3xl font-extrabold text-[#8B5CF6]">
                            {writingGrade.band_estimate.toFixed(1)}
                          </div>
                        </div>
                      </div>

                      <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-200">
                        👏 <b>Điểm tốt:</b> {writingGrade.encouragement}
                      </div>

                      <div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-extrabold">
                            Tối đa 3 lỗi quan trọng nhất ({writingGrade.top_errors.length})
                          </span>
                          {writingGrade.top_errors.length > 0 && (
                            <button
                              type="button"
                              onClick={() => {
                                recordErrorsAndCards({
                                  lessonId: lesson.id,
                                  orderNo: lesson.orderNo,
                                  skill: "writing",
                                  errors: writingGrade.top_errors,
                                });
                                setSavedErrorsToast(true);
                                window.setTimeout(() => setSavedErrorsToast(false), 2000);
                              }}
                              className="rounded-lg border border-stone-300 px-3 py-1 text-xs font-bold hover:bg-stone-100 dark:border-stone-700"
                            >
                              {savedErrorsToast
                                ? "✓ Đã đồng bộ sang Ghi chú & Thẻ SRS!"
                                : "📝 Lưu vào Ghi chú Cornell & Sổ lỗi"}
                            </button>
                          )}
                        </div>

                        <div className="mt-2.5 space-y-2.5">
                          {writingGrade.top_errors.length === 0 ? (
                            <div className="rounded-xl bg-stone-50 p-3 text-xs text-emerald-700">
                              ✅ Không phát hiện lỗi ngữ pháp cơ bản nào trong đoạn viết!
                            </div>
                          ) : (
                            writingGrade.top_errors.map((err, i) => (
                              <div
                                key={i}
                                className="rounded-xl border border-red-200 bg-red-50/70 p-3 text-xs dark:border-red-900 dark:bg-red-950/30"
                              >
                                <div className="font-bold">
                                  {i + 1}. [{err.category}]{" "}
                                  <s className="text-red-600">{err.wrong}</s> →{" "}
                                  <span className="text-emerald-700 dark:text-emerald-400">
                                    {err.corrected}
                                  </span>
                                </div>
                                <div className="mt-1 text-stone-600 dark:text-stone-300">
                                  {err.explanation_vi}
                                </div>
                              </div>
                            ))
                          )}
                        </div>
                      </div>

                      <div className="rounded-xl bg-stone-50 p-3.5 text-xs dark:bg-stone-900">
                        <div className="font-bold text-stone-500">Bản tham chiếu sạch lỗi:</div>
                        <p className="mt-1 leading-relaxed">{writingGrade.corrected_version}</p>
                      </div>
                      <p className="text-[11px] text-stone-400">*{writingGrade.disclaimer_vi}</p>
                    </div>
                  ) : (
                    <div className="mt-8 rounded-2xl border border-dashed border-stone-300 p-8 text-center text-sm text-stone-500 dark:border-stone-800">
                      Gõ đoạn văn bên cột trái và bấm <b>Chấm bài theo 4 tiêu chí IELTS</b> để nhận
                      điểm ước tính, lời khen cụ thể và tối đa 3 lỗi cần sửa ngay.
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* 3. LISTENING DICTATION — 2-COLUMN WORKSTATION */}
            {lesson.outputTask.type === "listening_dictation" &&
              lesson.outputTask.dictationSentences && (
                <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                  <div className="rounded-2xl border border-stone-200 bg-white p-6 lg:col-span-5 dark:border-stone-800 dark:bg-stone-950">
                    <div className="text-xs font-extrabold uppercase text-sky-600">
                      🎧 Listening Dictation · Nghe từng câu
                    </div>
                    <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">
                      {lesson.outputTask.instructionsVi}
                    </p>
                    <div className="mt-4 space-y-3">
                      {lesson.outputTask.dictationSentences.map((ds, idx) => (
                        <div
                          key={ds.id}
                          className="flex items-center justify-between rounded-xl border border-stone-200 p-3 dark:border-stone-800"
                        >
                          <span className="text-xs font-bold">Câu {idx + 1}</span>
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => speakEnglishText(ds.audioTextEn, 1.0)}
                              className="rounded-lg bg-sky-500 px-3 py-1.5 text-xs font-bold text-white"
                            >
                              ▶ Phát 1×
                            </button>
                            <button
                              type="button"
                              onClick={() => speakEnglishText(ds.audioTextEn, 0.75)}
                              className="rounded-lg border border-stone-300 px-2.5 py-1.5 text-xs font-bold"
                            >
                              🐢 0.75×
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-2xl border border-stone-200 bg-white p-6 lg:col-span-7 dark:border-stone-800 dark:bg-stone-950">
                    <h3 className="text-base font-extrabold">Gõ chính tả & So sánh từng từ (Diff)</h3>
                    <div className="mt-4 space-y-4">
                      {lesson.outputTask.dictationSentences.map((ds, idx) => {
                        const typed = dictationInputs[ds.id] || "";
                        const targetWords = ds.audioTextEn.split(" ");
                        const typedWords = typed.trim().split(/\s+/);
                        return (
                          <div
                            key={ds.id}
                            className="rounded-xl border border-stone-200 p-3.5 dark:border-stone-800"
                          >
                            <input
                              value={typed}
                              onChange={(e) =>
                                setDictationInputs((p) => ({ ...p, [ds.id]: e.target.value }))
                              }
                              placeholder={`Gõ câu ${idx + 1} bạn nghe được...`}
                              className="h-10 w-full rounded-lg border border-stone-300 px-3 text-sm dark:border-stone-700 dark:bg-stone-900"
                            />
                            {dictationChecked && (
                              <div className="mt-2.5 text-xs">
                                <div className="flex flex-wrap gap-1.5">
                                  {targetWords.map((tw, wIdx) => {
                                    const cleanTarget = tw.toLowerCase().replace(/[^a-z0-9]/g, "");
                                    const cleanTyped = (typedWords[wIdx] || "")
                                      .toLowerCase()
                                      .replace(/[^a-z0-9]/g, "");
                                    const ok = cleanTarget === cleanTyped;
                                    return (
                                      <span
                                        key={wIdx}
                                        className={`rounded px-1.5 py-0.5 font-bold ${
                                          ok
                                            ? "bg-emerald-100 text-emerald-800"
                                            : "bg-red-100 text-red-800 underline"
                                        }`}
                                      >
                                        {tw}
                                      </span>
                                    );
                                  })}
                                </div>
                                <div className="mt-1 text-stone-500">
                                  <span className="font-ipa">{ds.ipaHint}</span> — {ds.trapNoteVi}
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    <div className="mt-5 flex justify-end gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          setDictationChecked(true);
                          const missed = lesson.outputTask.dictationSentences!.filter(
                            (ds) =>
                              (dictationInputs[ds.id] || "").trim().toLowerCase() !==
                              ds.audioTextEn.toLowerCase()
                          );
                          if (missed.length > 0) {
                            recordErrorsAndCards({
                              lessonId: lesson.id,
                              orderNo: lesson.orderNo,
                              skill: "listening",
                              errors: missed.slice(0, 3).map((m) => ({
                                category: m.trapCategory,
                                wrong: dictationInputs[m.id] || "(chưa nghe kịp)",
                                corrected: m.audioTextEn,
                                explanation_vi: m.trapNoteVi,
                              })),
                            });
                          }
                        }}
                        className="h-11 rounded-xl bg-sky-500 px-5 text-sm font-bold text-white"
                      >
                        Chấm đối chiếu từng từ
                      </button>
                      {dictationChecked && (
                        <button
                          type="button"
                          onClick={() => setStep(7)}
                          className="h-11 rounded-xl bg-emerald-600 px-5 text-sm font-extrabold text-white"
                        >
                          Qua Bước 7: Tóm tắt & Điểm danh →
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}

            {/* 4. READING ROOM — 2-COLUMN COMPUTER-DELIVERED LAYOUT */}
            {lesson.outputTask.type === "reading_passage" &&
              lesson.outputTask.readingPassage && (
                <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                  {/* Left Pane: Clickable Passage */}
                  <div className="rounded-2xl border border-stone-200 bg-white p-6 lg:col-span-6 dark:border-stone-800 dark:bg-stone-950">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold uppercase text-emerald-600">
                        📖 Bài đọc CEFR {lesson.cefr} (Chạm từ bất kỳ để tra IPA & Lưu thẻ)
                      </span>
                    </div>
                    <h3 className="mt-2 text-xl font-extrabold">
                      {lesson.outputTask.readingPassage.title}
                    </h3>
                    <div className="mt-4 space-y-3.5 text-[15px] leading-relaxed">
                      {lesson.outputTask.readingPassage.paragraphs.map((para, pIdx) => (
                        <p key={pIdx}>
                          <ClickableEnglishText
                            text={para}
                            onSaveWordToSrs={(word, entry, ctx) =>
                              addCustomSrsCard({
                                lessonId: lesson.id,
                                lessonOrderNo: lesson.orderNo,
                                frontVi: entry.meaningVi,
                                backEn: word,
                                ipa: entry.ipa,
                                exampleEn: ctx,
                              })
                            }
                            onSaveWordToNote={(word, entry) =>
                              addVideoTimestampNote(
                                orderNo,
                                120,
                                `${word} ${entry.ipa}: ${entry.meaningVi}`
                              )
                            }
                          />
                        </p>
                      ))}
                    </div>
                  </div>

                  {/* Right Pane: Questions + Mandatory Paraphrase Table */}
                  <div className="space-y-4 rounded-2xl border border-stone-200 bg-white p-6 lg:col-span-6 dark:border-stone-800 dark:bg-stone-950">
                    <h3 className="text-base font-extrabold">Câu hỏi đọc hiểu & Bảng Paraphrase</h3>
                    <div className="space-y-3">
                      {lesson.outputTask.readingPassage.questions.map((rq, idx) => {
                        const picked = readingAnswers[rq.id];
                        return (
                          <div
                            key={rq.id}
                            className="rounded-xl border border-stone-200 p-3.5 dark:border-stone-800"
                          >
                            <div className="text-xs font-bold">
                              {idx + 1}. {rq.questionVi}
                            </div>
                            <div className="mt-2 space-y-1">
                              {rq.options.map((opt, oIdx) => (
                                <button
                                  key={opt}
                                  type="button"
                                  onClick={() =>
                                    setReadingAnswers((p) => ({ ...p, [rq.id]: oIdx }))
                                  }
                                  className={`w-full rounded-lg border px-3 py-1.5 text-left text-xs font-semibold ${
                                    picked === oIdx
                                      ? "border-emerald-600 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200"
                                      : "border-stone-200 dark:border-stone-700"
                                  }`}
                                >
                                  {opt}
                                </button>
                              ))}
                            </div>
                            {readingSubmitted && (
                              <div className="mt-1.5 text-[11.5px] text-emerald-700 dark:text-emerald-400">
                                💡 {rq.explanationVi}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {/* Mandatory Paraphrase Table */}
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 dark:border-emerald-900 dark:bg-emerald-950/20">
                      <div className="text-xs font-extrabold text-emerald-900 dark:text-emerald-200">
                        🔁 Bảng Paraphrase bắt buộc (đối chiếu từ trong câu hỏi ↔ từ trong bài đọc)
                      </div>
                      <div className="mt-2.5 space-y-2 text-xs">
                        {lesson.outputTask.readingPassage.paraphrasePairs.map((pp) => (
                          <div
                            key={pp.id}
                            className="grid grid-cols-12 items-center gap-2 rounded-lg bg-white p-2 dark:bg-stone-900"
                          >
                            <span className="col-span-5 font-semibold">{pp.questionPhrase}</span>
                            <span className="col-span-1 text-center">↔</span>
                            <input
                              value={
                                readingSubmitted
                                  ? pp.passagePhrase
                                  : paraphraseInputs[pp.id] ?? ""
                              }
                              onChange={(e) =>
                                setParaphraseInputs((p) => ({ ...p, [pp.id]: e.target.value }))
                              }
                              placeholder={`Gợi ý: ${pp.meaningVi}`}
                              className="col-span-6 rounded border border-stone-300 px-2 py-1 text-xs font-bold dark:border-stone-700 dark:bg-stone-800"
                            />
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setReadingSubmitted(true)}
                        className="h-10 rounded-xl bg-emerald-600 px-4 text-xs font-bold text-white"
                      >
                        Kiểm tra đáp án & Điền Paraphrase
                      </button>
                      {readingSubmitted && (
                        <button
                          type="button"
                          onClick={() => setStep(7)}
                          className="h-10 rounded-xl bg-stone-900 px-5 text-xs font-extrabold text-white dark:bg-stone-100 dark:text-stone-900"
                        >
                          Qua Bước 7: Điểm danh →
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}
          </div>
        )}

        {/* ==================== STEP 7: EXIT TICKET & MANDATORY FEYNMAN SUMMARY ==================== */}
        {step === 7 && (
          <div className="mx-auto w-full max-w-2xl rounded-2xl border-2 border-emerald-500 bg-white p-6 shadow-md dark:bg-stone-950">
            <div className="text-xs font-extrabold uppercase text-emerald-700 dark:text-emerald-400">
              Bước 7/7 · Exit Ticket & Chốt sổ Cornell ({lesson.stepDurations.exit} phút)
            </div>
            <h2 className="mt-1 text-2xl font-extrabold">
              Viết &ldquo;Tóm tắt 1 câu&rdquo; bằng lời của chính bạn để điểm danh 🟢
            </h2>
            <p className="mt-1 text-xs text-stone-500">
              Quy tắc Feynman (GEMINI.md §2.1): Tự diễn đạt lại điều quan trọng nhất hôm nay bằng 1
              câu dễ hiểu của riêng bạn. Câu này sẽ tự lưu vào Sổ tay Chặng {lesson.stage} và đồng
              bộ sang App Android.
            </p>

            <textarea
              rows={3}
              value={feynmanSummary}
              onChange={(e) => setFeynmanSummary(e.target.value)}
              placeholder="Ví dụ: Muốn phát âm chữ 'th' chuẩn thì phải đưa nhẹ đầu lưỡi ra giữa 2 hàm răng, thổi hơi là /θ/, rung cổ là /ð/."
              className="mt-4 w-full rounded-xl border-2 border-stone-300 p-3.5 text-sm font-medium focus:border-emerald-500 focus:outline-none dark:border-stone-700 dark:bg-stone-900"
            />

            <div className="mt-4">
              <div className="text-xs font-bold text-stone-600 dark:text-stone-300">
                Mức độ tự tin của bạn sau buổi hôm nay:
              </div>
              <div className="mt-2 flex gap-2">
                {[1, 2, 3, 4, 5].map((lv) => (
                  <button
                    key={lv}
                    type="button"
                    onClick={() => setConfidence(lv)}
                    className={`h-10 flex-1 rounded-xl font-mono-num text-sm font-bold ${
                      confidence === lv
                        ? "bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900"
                        : "border border-stone-200 bg-stone-50 dark:border-stone-800 dark:bg-stone-900"
                    }`}
                  >
                    {lv} ⭐
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              disabled={feynmanSummary.trim().length < 10}
              onClick={() => {
                const spentMinutes = Math.max(
                  15,
                  Math.round((totalBudgetSec - remainingSec) / 60) || 60
                );
                completeMainLesson({
                  lessonId: lesson.id,
                  orderNo: lesson.orderNo,
                  oneSentenceSummary: feynmanSummary,
                  minutesSpent: spentMinutes,
                  device: "windows_web",
                });
                router.push("/");
              }}
              className="mt-6 flex h-13 w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 text-base font-extrabold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-40"
            >
              <CheckCircle2 className="h-5 w-5" />
              Hoàn thành Buổi {lesson.orderNo} · Điểm danh Xanh & Cộng +1 Streak!
            </button>
            {feynmanSummary.trim().length < 10 && (
              <p className="mt-2 text-center text-xs text-amber-700">
                *Hãy nhập tối thiểu 1 câu tóm tắt (≥ 10 ký tự) để mở khóa điểm danh hoàn thành buổi.
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
