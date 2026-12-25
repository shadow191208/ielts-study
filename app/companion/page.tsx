"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  CalendarCheck,
  Mic,
  Layers,
  FileText,
  Flame,
  Bell,
  Camera,
  EyeOff,
  Eye,
  Volume2,
  RotateCcw,
  Monitor,
  Square,
} from "lucide-react";
import { useStudyStore } from "@/lib/state/study-store";
import { SEEDED_LESSONS, getLessonByOrder } from "@/lib/curriculum/roadmap";
import { SKILL_THEME, CHECKIN_STATUS_META, WEEKDAY_LABELS_VI } from "@/lib/ui/skill-theme";
import { addDaysLocal, isRestDay } from "@/lib/domain/streak";
import { speakEnglishText } from "@/lib/curriculum/mini-dictionary";
import {
  captureHandwrittenNotebookPhoto,
  scheduleNativeAndroidAlarms,
} from "@/lib/android/capacitor-bridge";
import type { AIGradingResult } from "@/lib/types/domain";

type CompanionTab = "checkin" | "mic" | "srs" | "notes";

function getMonday(ymd: string): string {
  const [y, m, d] = ymd.split("-").map(Number);
  const dow = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  return addDaysLocal(ymd, dow === 0 ? -6 : 1 - dow);
}

export default function AndroidCompanionPage() {
  const {
    profile,
    streak,
    checkins,
    notes,
    srsCards,
    errorLog,
    todayLocalDate,
    missedYesterdayDate,
    reminderConfig,
    syncRoomCode,
    peerDeviceConnected,
    supabaseRealtimeStatus,
    setSyncRoomCode,
    reviewSrsCard,
    updateCornellNote,
    reviewCornellNote,
    broadcastLiveMicResult,
    recordErrorsAndCards,
  } = useStudyStore();

  const [tab, setTab] = useState<CompanionTab>("checkin");
  const [alarmStatus, setAlarmStatus] = useState("");

  // Speaking Wireless Mic state
  const currentLesson = getLessonByOrder(profile.currentLessonOrder);
  const speakingLesson =
    currentLesson.outputTask.type === "speaking_sentences"
      ? currentLesson
      : SEEDED_LESSONS.find((l) => l.skill === "speaking")!;
  const sentences = speakingLesson.outputTask.speakingSentences ?? [];
  const [sentIdx, setSentIdx] = useState(0);
  const [recording, setRecording] = useState(false);
  const [spokenText, setSpokenText] = useState("");
  const [micResult, setMicResult] = useState<AIGradingResult | null>(null);
  const [sendingMic, setSendingMic] = useState(false);

  // SRS state
  const [srsFlipped, setSrsFlipped] = useState(false);
  const dueSrs = useMemo(
    () => srsCards.filter((c) => c.dueAt <= new Date().toISOString()),
    [srsCards]
  );

  // Notes state
  const allNotes = useMemo(
    () => Object.values(notes).sort((a, b) => b.orderNo - a.orderNo),
    [notes]
  );
  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(null);
  const [noteRecallMode, setNoteRecallMode] = useState(false);
  const [noteSearch, setNoteSearch] = useState("");

  const monday = getMonday(todayLocalDate);
  const weekDates = Array.from({ length: 7 }, (_, i) => addDaysLocal(monday, i));
  const dueNotesCount = allNotes.filter(
    (n) => n.nextReviewDate && n.nextReviewDate <= todayLocalDate
  ).length;
  const topError = errorLog.find((e) => !e.resolved);

  const handleRecordOnPhone = () => {
    const target = sentences[sentIdx];
    if (!target) return;
    setRecording(true);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRec) {
      const rec = new SpeechRec();
      rec.lang = "en-US";
      rec.interimResults = false;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      rec.onresult = (ev: any) => {
        setSpokenText(ev.results?.[0]?.[0]?.transcript || target.sentenceEn);
        setRecording(false);
      };
      rec.onerror = () => setRecording(false);
      rec.onend = () => setRecording(false);
      rec.start();
    } else {
      window.setTimeout(() => {
        setSpokenText((prev) => prev || target.sentenceEn);
        setRecording(false);
      }, 1200);
    }
  };

  const handleGradeAndPushToWindows = async () => {
    const target = sentences[sentIdx];
    if (!target) return;
    setSendingMic(true);
    try {
      const res = await fetch("/api/ai/grade-speaking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          stage: speakingLesson.stage,
          cefr: speakingLesson.cefr,
          targetSentence: target.sentenceEn,
          targetIpa: target.ipa,
          spokenTranscript: spokenText || target.sentenceEn,
          focusPhonemes: target.focusPhonemes,
        }),
      });
      const graded = (await res.json()) as AIGradingResult;
      setMicResult(graded);

      // Push live to Windows Web Lesson Player over Supabase Realtime!
      broadcastLiveMicResult({
        lessonId: speakingLesson.id,
        sentenceIndex: sentIdx,
        targetSentence: target.sentenceEn,
        spokenTranscript: spokenText || target.sentenceEn,
        pronunciationScore: graded.pronunciation_score_100 ?? 82,
        encouragement: graded.encouragement,
        topErrors: graded.top_errors,
      });

      if (graded.top_errors.length > 0) {
        recordErrorsAndCards({
          lessonId: speakingLesson.id,
          orderNo: speakingLesson.orderNo,
          skill: "speaking",
          errors: graded.top_errors,
        });
      }
    } finally {
      setSendingMic(false);
    }
  };

  const activeNote = selectedNoteId ? notes[selectedNoteId] : null;

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col bg-[#FAFAF9] text-stone-900 shadow-xl dark:bg-[#0C0A09] dark:text-stone-100">
      {/* Compact Android Companion Header */}
      <header className="flex items-center justify-between border-b border-stone-200 bg-white px-4 py-3 dark:border-stone-800 dark:bg-stone-950">
        <div>
          <div className="text-[11px] font-semibold text-stone-500">
            Trợ lý Android gọn nhẹ (.APK) · Phòng{" "}
            <b className="font-mono-num text-stone-800 dark:text-stone-200">{syncRoomCode}</b>
          </div>
          <div className="text-lg font-extrabold">Chào Nam 👋</div>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-orange-100 px-3 py-1 text-xs font-extrabold text-orange-800">
            <Flame className="h-3.5 w-3.5 text-orange-500" />
            <span className="font-mono-num">{streak.currentStreak}</span>
          </span>
          <Link
            href="/"
            className="inline-flex items-center gap-1 rounded-lg border border-stone-200 px-2.5 py-1 text-[11px] font-bold text-stone-600 dark:border-stone-700 dark:text-stone-300"
            title="Chuyển sang giao diện Web Windows"
          >
            <Monitor className="h-3.5 w-3.5" /> PC UI
          </Link>
        </div>
      </header>

      {/* Main Mobile Content Area */}
      <main className="flex-1 space-y-3.5 overflow-y-auto p-4 pb-24">
        {/* ==================== TAB 1: ĐIỂM DANH & BÁO THỨC ==================== */}
        {tab === "checkin" && (
          <>
            {/* Missed-Day 07:30 Native Android Recovery Card */}
            {missedYesterdayDate && (
              <div className="rounded-2xl border-2 border-blue-500 bg-blue-50 p-4 dark:bg-blue-950/40">
                <div className="flex items-center justify-between text-xs font-extrabold text-blue-800 dark:text-blue-200">
                  <span>🔔 Báo thức bù ngày {missedYesterdayDate}</span>
                  <span className="rounded-full bg-blue-600 px-2 py-0.5 text-[10.5px] text-white">
                    Trước 23:59
                  </span>
                </div>
                <p className="mt-1 text-xs text-blue-900 dark:text-blue-200">
                  Hôm qua bạn chưa mở PC. Làm <b>Buổi bù 20&apos;</b> ngay trên điện thoại để cứu
                  streak (bài chính 60&apos; vẫn giữ nguyên trên PC!).
                </p>
                <Link
                  href="/makeup"
                  className="mt-3 flex h-12 w-full items-center justify-center gap-1.5 rounded-xl bg-blue-600 text-sm font-extrabold text-white"
                >
                  <RotateCcw className="h-4 w-4" /> Làm buổi bù 20&apos; cứu streak
                </Link>
              </div>
            )}

            {/* Windows PC Main 60-Min Session Sync Card */}
            <div className="rounded-2xl bg-stone-900 p-4 text-white">
              <div className="flex items-center justify-between text-[11px]">
                <span className="rounded-full bg-orange-500/25 px-2.5 py-0.5 font-bold text-orange-300">
                  💻 HỌC CHÍNH TRÊN WINDOWS · {reminderConfig.studyTime}
                </span>
                <span className="font-bold text-emerald-400">
                  ●{" "}
                  {peerDeviceConnected
                    ? "Đang nối PC"
                    : supabaseRealtimeStatus === "connected"
                      ? "Đã đồng bộ"
                      : "Offline"}
                </span>
              </div>
              <div className="mt-2 text-base font-extrabold">
                Buổi {currentLesson.orderNo}/290 · {SKILL_THEME[currentLesson.skill].labelVi}:{" "}
                {currentLesson.title}
              </div>
              <p className="mt-1 text-xs text-stone-300">
                Mở máy tính Windows lúc {reminderConfig.studyTime} để xem video 10&apos; và gõ ghi
                chú Cornell 2 cột thoải mái nhé!
              </p>
              <button
                type="button"
                onClick={() => setTab("mic")}
                className="mt-3 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#F97316] text-sm font-extrabold text-white"
              >
                <Mic className="h-4 w-4" /> Mở chế độ Mic không dây cho PC
              </button>
            </div>

            {/* Weekly Strip */}
            <div className="rounded-2xl border border-stone-200 bg-white p-4 dark:border-stone-800 dark:bg-stone-950">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold">Điểm danh tuần này</span>
                <span className="text-xs text-stone-500">Cắt ngày 03:00 · CN nghỉ</span>
              </div>
              <div className="mt-3 grid grid-cols-7 gap-1.5 text-center">
                {weekDates.map((d, idx) => {
                  const entry = checkins[d];
                  const rest = isRestDay(d, streak.declaredRestDates);
                  const status = entry?.status ?? (rest ? "rest" : undefined);
                  const bg = status ? CHECKIN_STATUS_META[status].hex : undefined;
                  const isToday = d === todayLocalDate;
                  return (
                    <div key={d}>
                      <div className="text-[11px] text-stone-500">{WEEKDAY_LABELS_VI[idx]}</div>
                      <div
                        className={`mt-1 flex h-9 items-center justify-center rounded-xl font-mono-num text-xs font-bold ${
                          bg
                            ? "text-white"
                            : isToday
                              ? "border-2 border-dashed border-orange-500 text-orange-600"
                              : "bg-stone-100 text-stone-400 dark:bg-stone-900"
                        }`}
                        style={bg ? { backgroundColor: bg } : undefined}
                      >
                        {status ? CHECKIN_STATUS_META[status].shortIcon : "•"}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Quick Offline Review Tiles */}
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setTab("srs")}
                className="rounded-2xl border border-emerald-200 bg-emerald-50 p-3.5 text-left dark:border-emerald-900 dark:bg-emerald-950/30"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xl">🃏</span>
                  <span className="rounded bg-emerald-200 px-1.5 py-0.5 text-[10px] font-bold text-emerald-900">
                    Offline
                  </span>
                </div>
                <div className="mt-1.5 font-mono-num text-lg font-extrabold">
                  {dueSrs.length} thẻ SRS
                </div>
                <div className="text-xs text-stone-600 dark:text-stone-400">Ôn nói to · 4 phút</div>
              </button>

              <button
                type="button"
                onClick={() => setTab("notes")}
                className="rounded-2xl border border-amber-300 bg-amber-50 p-3.5 text-left dark:border-amber-800 dark:bg-amber-950/30"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xl">📝</span>
                  <span className="rounded bg-amber-200 px-1.5 py-0.5 text-[10px] font-bold text-amber-900">
                    1·3·7·14·30n
                  </span>
                </div>
                <div className="mt-1.5 font-mono-num text-lg font-extrabold">
                  {dueNotesCount} ghi chú
                </div>
                <div className="text-xs text-stone-600 dark:text-stone-400">
                  Đến hạn Tự kiểm tra
                </div>
              </button>
            </div>

            {topError && (
              <div className="rounded-2xl border border-red-200 bg-red-50 p-3.5 text-xs dark:border-red-900 dark:bg-red-950/30">
                <div className="font-extrabold text-red-900 dark:text-red-200">
                  📕 Lỗi hay mắc ({topError.occurrences} lần):
                </div>
                <div className="mt-1">
                  <s className="text-red-600">{topError.wrong}</s> →{" "}
                  <b className="text-emerald-700 dark:text-emerald-400">{topError.corrected}</b>
                </div>
              </div>
            )}

            {/* Native Android Alarm & Sync Room Settings */}
            <div className="rounded-2xl border border-stone-200 bg-white p-4 text-xs dark:border-stone-800 dark:bg-stone-950">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-bold">
                    <Bell className="mr-1 inline h-3.5 w-3.5 text-orange-500" />
                    Báo thức Native Android ({reminderConfig.studyTime})
                  </div>
                  <div className="text-[11px] text-stone-500">
                    Nhắc 21:30 & 07:30 nếu lỡ ngày (kể cả khi tắt PC)
                  </div>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    const r = await scheduleNativeAndroidAlarms({
                      studyTime: reminderConfig.studyTime,
                      lessonTitle: currentLesson.title,
                      skillLabel: SKILL_THEME[currentLesson.skill].labelVi,
                      streak: streak.currentStreak,
                    });
                    setAlarmStatus(r.messageVi);
                  }}
                  className="h-10 rounded-xl bg-stone-900 px-3 font-bold text-white dark:bg-stone-100 dark:text-stone-900"
                >
                  Hẹn giờ
                </button>
              </div>
              {alarmStatus && <p className="mt-2 text-emerald-700">{alarmStatus}</p>}

              <div className="mt-3 flex items-center gap-2 border-t border-stone-100 pt-3 dark:border-stone-800">
                <span className="text-stone-500">Mã đồng bộ PC:</span>
                <input
                  value={syncRoomCode}
                  onChange={(e) => setSyncRoomCode(e.target.value)}
                  className="font-mono-num h-9 flex-1 rounded-lg border border-stone-300 px-2.5 font-bold uppercase dark:border-stone-700 dark:bg-stone-900"
                />
              </div>
            </div>
          </>
        )}

        {/* ==================== TAB 2: THU ÂM SPEAKING & MIC CHO PC ==================== */}
        {tab === "mic" && (
          <div className="space-y-3.5">
            <div className="flex items-center justify-between">
              <h1 className="text-lg font-extrabold">🎙️ Mic Speaking & IPA</h1>
              <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                💻 Truyền trực tiếp lên PC
              </span>
            </div>

            {sentences[sentIdx] && (
              <div className="rounded-2xl border-2 border-orange-400 bg-white p-4 text-center dark:bg-stone-950">
                <div className="text-[11px] font-bold uppercase text-orange-600">
                  {speakingLesson.title} · Câu {sentIdx + 1}/{sentences.length}
                </div>
                <div className="mt-2 text-xl font-extrabold leading-snug">
                  {sentences[sentIdx].sentenceEn}
                </div>
                <div className="font-ipa mt-1 text-sm text-stone-500">
                  {sentences[sentIdx].ipa}
                </div>

                <div className="mt-3 flex justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => speakEnglishText(sentences[sentIdx].sentenceEn, 1.0)}
                    className="h-10 rounded-xl border border-stone-300 px-3 text-xs font-bold"
                  >
                    🔊 Mẫu 1×
                  </button>
                  <button
                    type="button"
                    onClick={() => speakEnglishText(sentences[sentIdx].sentenceEn, 0.75)}
                    className="h-10 rounded-xl border border-stone-300 px-3 text-xs font-bold"
                  >
                    🐢 0.75×
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleRecordOnPhone}
                  className={`mt-4 flex h-13 w-full items-center justify-center gap-2 rounded-xl text-sm font-extrabold text-white ${
                    recording ? "animate-pulse bg-red-600" : "bg-[#F97316]"
                  }`}
                >
                  {recording ? (
                    <>
                      <Square className="h-4 w-4" /> Đang thu âm...
                    </>
                  ) : (
                    <>
                      <Mic className="h-5 w-5" /> Chạm để Thu âm bằng Mic điện thoại
                    </>
                  )}
                </button>

                <input
                  value={spokenText}
                  onChange={(e) => setSpokenText(e.target.value)}
                  placeholder="Câu vừa thu âm..."
                  className="mt-3 h-10 w-full rounded-xl border border-stone-300 px-3 text-xs dark:border-stone-700 dark:bg-stone-900"
                />

                <button
                  type="button"
                  disabled={sendingMic}
                  onClick={handleGradeAndPushToWindows}
                  className="mt-2.5 h-12 w-full rounded-xl bg-stone-900 text-sm font-extrabold text-white dark:bg-stone-100 dark:text-stone-900"
                >
                  {sendingMic ? "Đang chấm & đẩy lên PC..." : "Chấm IPA & Đẩy kết quả lên Windows →"}
                </button>
              </div>
            )}

            {micResult && (
              <div className="rounded-2xl border border-stone-200 bg-white p-4 text-xs dark:border-stone-800 dark:bg-stone-950">
                <div className="flex items-center justify-between">
                  <span className="font-bold">Điểm phát âm IPA</span>
                  <span className="font-mono-num text-2xl font-extrabold text-emerald-600">
                    {micResult.pronunciation_score_100 ?? 82}/100
                  </span>
                </div>
                <p className="mt-1 text-emerald-700 dark:text-emerald-400">
                  ✓ {micResult.encouragement}
                </p>
                {micResult.top_errors.map((er, i) => (
                  <div key={i} className="mt-1.5 text-red-700 dark:text-red-300">
                    ⚠️ <s>{er.wrong}</s> → <b>{er.corrected}</b> ({er.explanation_vi})
                  </div>
                ))}
              </div>
            )}

            <div className="flex justify-center gap-2">
              {sentences.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    setSentIdx(idx);
                    setMicResult(null);
                    setSpokenText("");
                  }}
                  className={`h-11 w-11 rounded-xl font-mono-num text-xs font-extrabold ${
                    sentIdx === idx
                      ? "bg-[#F97316] text-white"
                      : "border border-stone-300 bg-white dark:border-stone-700 dark:bg-stone-900"
                  }`}
                >
                  {idx + 1}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* ==================== TAB 3: ÔN THẺ SRS OFFLINE ==================== */}
        {tab === "srs" && (
          <div className="space-y-3.5">
            <div className="flex items-center justify-between">
              <h1 className="text-lg font-extrabold">🃏 Ôn thẻ SRS (Offline)</h1>
              <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
                Còn {dueSrs.length} thẻ
              </span>
            </div>

            {dueSrs[0] ? (
              <div className="rounded-3xl border border-stone-200 bg-white p-6 text-center shadow-sm dark:border-stone-800 dark:bg-stone-950">
                <div className="text-xs text-stone-500">Nói to bằng tiếng Anh trước khi lật:</div>
                <div className="mt-2 text-2xl font-extrabold">&ldquo;{dueSrs[0].frontVi}&rdquo;</div>

                {srsFlipped ? (
                  <div className="mt-5 border-t border-dashed border-stone-300 pt-5 dark:border-stone-700">
                    <div className="text-3xl font-extrabold text-emerald-700 dark:text-emerald-400">
                      {dueSrs[0].backEn}
                    </div>
                    {dueSrs[0].ipa && (
                      <div className="font-ipa mt-1 text-base text-stone-500">{dueSrs[0].ipa}</div>
                    )}
                    <p className="mt-2 text-xs italic text-stone-500">{dueSrs[0].exampleEn}</p>
                    <button
                      type="button"
                      onClick={() => speakEnglishText(dueSrs[0].backEn, 0.9)}
                      className="mt-3 inline-flex h-10 items-center gap-1 rounded-xl border border-stone-300 px-4 text-xs font-bold"
                    >
                      <Volume2 className="h-4 w-4" /> Nghe lại
                    </button>

                    <div className="mt-5 grid grid-cols-4 gap-2">
                      {(
                        [
                          ["again", "Quên", "bg-red-600"],
                          ["hard", "Khó", "bg-orange-600"],
                          ["good", "Nhớ", "bg-emerald-600"],
                          ["easy", "Dễ", "bg-blue-600"],
                        ] as const
                      ).map(([r, label, bg]) => (
                        <button
                          key={r}
                          type="button"
                          onClick={() => {
                            reviewSrsCard(dueSrs[0].id, r);
                            setSrsFlipped(false);
                          }}
                          className={`h-13 rounded-xl text-xs font-extrabold text-white ${bg}`}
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
                      setSrsFlipped(true);
                      speakEnglishText(dueSrs[0].backEn, 0.95);
                    }}
                    className="mt-6 h-13 w-full rounded-xl bg-stone-900 text-sm font-extrabold text-white dark:bg-stone-100 dark:text-stone-900"
                  >
                    Lật thẻ
                  </button>
                )}
              </div>
            ) : (
              <div className="rounded-2xl bg-emerald-50 p-6 text-center text-sm font-bold text-emerald-900">
                🎉 Bạn đã ôn hết thẻ SRS hôm nay!
              </div>
            )}
          </div>
        )}

        {/* ==================== TAB 4: XEM GHI CHÚ CORNELL & CHỤP VỞ TAY ==================== */}
        {tab === "notes" && (
          <div className="space-y-3">
            {!activeNote ? (
              <>
                <div className="flex items-center justify-between">
                  <h1 className="text-lg font-extrabold">📝 Sổ ghi chú Cornell</h1>
                  <span className="text-xs text-stone-500">{allNotes.length} bài</span>
                </div>
                <input
                  value={noteSearch}
                  onChange={(e) => setNoteSearch(e.target.value)}
                  placeholder="🔍 Tìm nhanh ghi chú..."
                  className="h-11 w-full rounded-xl border border-stone-300 bg-white px-3 text-xs dark:border-stone-700 dark:bg-stone-950"
                />
                {allNotes
                  .filter(
                    (n) =>
                      !noteSearch.trim() ||
                      n.title.toLowerCase().includes(noteSearch.toLowerCase()) ||
                      n.oneSentenceSummary.toLowerCase().includes(noteSearch.toLowerCase())
                  )
                  .map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => {
                        setSelectedNoteId(n.lessonId);
                        setNoteRecallMode(false);
                      }}
                      className="w-full rounded-2xl border border-stone-200 bg-white p-3.5 text-left dark:border-stone-800 dark:bg-stone-950"
                      style={{
                        borderLeftWidth: "5px",
                        borderLeftColor: SKILL_THEME[n.skill].hex,
                      }}
                    >
                      <div className="flex items-center justify-between text-[11px] text-stone-500">
                        <span>
                          {SKILL_THEME[n.skill].emoji} Buổi {n.orderNo}
                        </span>
                        <span>Ôn: {n.nextReviewDate}</span>
                      </div>
                      <div className="mt-1 text-sm font-extrabold">{n.title}</div>
                      <p className="mt-1 line-clamp-2 text-xs text-stone-500">
                        {n.oneSentenceSummary || n.keyPoints[0]?.text}
                      </p>
                    </button>
                  ))}
              </>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setSelectedNoteId(null)}
                    className="text-xs font-extrabold"
                  >
                    ← Danh sách ghi chú
                  </button>
                  <button
                    type="button"
                    onClick={() => setNoteRecallMode((m) => !m)}
                    className="inline-flex h-10 items-center gap-1 rounded-xl bg-stone-900 px-3 text-xs font-bold text-white dark:bg-stone-100 dark:text-stone-900"
                  >
                    {noteRecallMode ? (
                      <>
                        <Eye className="h-3.5 w-3.5" /> Hiện đáp án
                      </>
                    ) : (
                      <>
                        <EyeOff className="h-3.5 w-3.5" /> 🙈 Tự kiểm tra
                      </>
                    )}
                  </button>
                </div>

                <h2 className="text-lg font-extrabold">{activeNote.title}</h2>

                <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-950">
                  <div className="grid grid-cols-12">
                    <div className="col-span-5 border-r border-amber-200 bg-amber-50 p-3 text-xs font-bold text-amber-950 dark:border-stone-800 dark:bg-stone-900 dark:text-amber-300">
                      ❓ Câu hỏi gợi nhớ
                      <div className="mt-2 space-y-2 font-semibold">
                        {activeNote.cueQuestions.map((q, i) => (
                          <div key={i}>
                            {i + 1}. {q}
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="col-span-7 p-3 text-xs">
                      {noteRecallMode ? (
                        <div className="rounded-xl border border-dashed border-stone-300 p-4 text-center text-stone-500">
                          🙈 Tự trả lời to rồi bấm <b>Hiện đáp án</b>!
                        </div>
                      ) : (
                        <div className="space-y-2">
                          {activeNote.keyPoints.map((kp) => (
                            <div key={kp.id}>
                              <Link
                                href={`/lesson/${activeNote.orderNo}?t=${kp.timestampSec}`}
                                className="font-mono-num mr-1 rounded bg-stone-900 px-1.5 py-0.5 text-[10px] font-bold text-amber-300"
                              >
                                ▶ {kp.labelMmSs}
                              </Link>
                              {kp.text}
                            </div>
                          ))}
                          {activeNote.myErrors.map((er) => (
                            <div key={er.id} className="text-red-700">
                              <s>{er.wrong}</s> → <b className="text-emerald-700">{er.right}</b>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="border-t border-stone-200 bg-stone-50 p-3 text-xs dark:border-stone-800 dark:bg-stone-900">
                    <b>✍️ Tóm tắt 1 câu:</b> {activeNote.oneSentenceSummary || "Chưa nhập"}
                  </div>
                </div>

                {activeNote.handwrittenImageDataUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={activeNote.handwrittenImageDataUrl}
                    alt="Ảnh vở tay"
                    className="max-h-52 w-full rounded-2xl border object-contain"
                  />
                )}

                {/* Native Android Camera / File Capture Button */}
                <div className="grid grid-cols-2 gap-2">
                  <label className="flex h-12 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-stone-300 bg-white text-xs font-extrabold dark:border-stone-700 dark:bg-stone-900">
                    <Camera className="h-4 w-4" /> 📷 Chụp vở tay
                    <input
                      type="file"
                      accept="image/*"
                      capture="environment"
                      onChange={async (e) => {
                        const nativeUrl = await captureHandwrittenNotebookPhoto();
                        if (nativeUrl) {
                          updateCornellNote(activeNote.lessonId, {
                            handwrittenImageDataUrl: nativeUrl,
                          });
                          return;
                        }
                        const f = e.target.files?.[0];
                        if (!f) return;
                        const r = new FileReader();
                        r.onload = () => {
                          if (typeof r.result === "string") {
                            updateCornellNote(activeNote.lessonId, {
                              handwrittenImageDataUrl: r.result,
                            });
                          }
                        };
                        r.readAsDataURL(f);
                      }}
                      className="hidden"
                    />
                  </label>

                  <button
                    type="button"
                    onClick={() => {
                      reviewCornellNote(activeNote.lessonId, true);
                      setSelectedNoteId(null);
                    }}
                    className="h-12 rounded-xl bg-emerald-600 text-xs font-extrabold text-white"
                  >
                    ✓ Đã ôn xong bài này
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* STRICTLY 4 BOTTOM TABS (>= 48px Touch Targets per GEMINI.md §6) */}
      <nav className="fixed bottom-0 left-1/2 z-40 grid h-18 w-full max-w-md -translate-x-1/2 grid-cols-4 border-t border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-950">
        {(
          [
            ["checkin", "Điểm danh", CalendarCheck],
            ["mic", "Thu âm", Mic],
            ["srs", "Ôn thẻ", Layers],
            ["notes", "Ghi chú", FileText],
          ] as const
        ).map(([id, label, Icon]) => {
          const active = tab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`flex min-h-[48px] flex-col items-center justify-center gap-1 text-xs transition ${
                active
                  ? "font-extrabold text-stone-900 dark:text-white"
                  : "font-medium text-stone-500"
              }`}
            >
              <Icon className={`h-5 w-5 ${active ? "text-[#F97316]" : ""}`} />
              <span>{label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
