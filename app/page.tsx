"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Play, Flame, Snowflake, RotateCcw, EyeOff, Smartphone } from "lucide-react";
import { DesktopShell } from "@/components/DesktopShell";
import { useStudyStore } from "@/lib/state/study-store";
import { STAGES, getLessonByOrder } from "@/lib/curriculum/roadmap";
import { SKILL_THEME, CHECKIN_STATUS_META, WEEKDAY_LABELS_VI } from "@/lib/ui/skill-theme";
import { addDaysLocal, isRestDay } from "@/lib/domain/streak";
import { isNativeAndroidApp } from "@/lib/android/capacitor-bridge";

function getMondayOfWeek(yyyyMmDd: string): string {
  const [y, m, d] = yyyyMmDd.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  const dow = dt.getUTCDay(); // 0=Sun, 1=Mon..6=Sat
  const diffToMon = dow === 0 ? -6 : 1 - dow;
  return addDaysLocal(yyyyMmDd, diffToMon);
}

export default function HomePage() {
  const router = useRouter();
  const {
    hydrated,
    profile,
    streak,
    checkins,
    notes,
    srsCards,
    errorLog,
    todayLocalDate,
    missedYesterdayDate,
    useFreezeForMissedYesterday,
    simulateMissedYesterdayForDemo,
  } = useStudyStore();

  // Auto-route to 4-tab lightweight Android Companion when running inside Capacitor Android APK
  useEffect(() => {
    if (isNativeAndroidApp()) {
      router.replace("/companion");
    }
  }, [router]);

  const currentLesson = getLessonByOrder(profile.currentLessonOrder);
  const skillMeta = SKILL_THEME[currentLesson.skill];

  // Windows keyboard shortcut: Enter starts today's 60-minute main session
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.key === "Enter") {
        e.preventDefault();
        router.push(`/lesson/${currentLesson.orderNo}`);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [router, currentLesson.orderNo]);

  const monday = getMondayOfWeek(todayLocalDate);
  const weekDates = Array.from({ length: 7 }, (_, i) => addDaysLocal(monday, i));

  const dueNotes = Object.values(notes)
    .filter((n) => n.nextReviewDate && n.nextReviewDate <= todayLocalDate)
    .slice(0, 3);
  const dueSrsCount = srsCards.filter((c) => c.dueAt <= new Date().toISOString()).length;
  const topErrors = errorLog.filter((e) => !e.resolved).slice(0, 3);
  const sessionMinutes = streak.gentleReturnRemaining > 0 ? 30 : currentLesson.estimatedMinutes;

  if (!hydrated) {
    return (
      <DesktopShell>
        <div className="animate-pulse space-y-4">
          <div className="h-10 w-96 rounded-xl bg-stone-200 dark:bg-stone-800" />
          <div className="h-64 rounded-2xl bg-stone-200 dark:bg-stone-800" />
        </div>
      </DesktopShell>
    );
  }

  return (
    <DesktopShell>
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-sm text-stone-500 dark:text-stone-400">
            Ngày học hiệu lực ({profile.timezone} · cắt ngày 03:00):{" "}
            <b className="font-mono-num text-stone-700 dark:text-stone-200">{todayLocalDate}</b> ·
            Chặng {profile.currentStage}/5 · Buổi {currentLesson.orderNo}/290
          </div>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight">
            Chào {profile.fullName}! Sẵn sàng cho {sessionMinutes} phút {skillMeta.labelVi} hôm nay
            chưa?
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-100 px-3.5 py-1.5 text-sm font-bold text-orange-800 dark:bg-orange-950 dark:text-orange-300">
            <Flame className="h-4 w-4 text-orange-500" />
            Streak: <span className="font-mono-num">{streak.currentStreak}</span> ngày
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-100 px-3.5 py-1.5 text-sm font-bold text-sky-800 dark:bg-sky-950 dark:text-sky-300">
            <Snowflake className="h-4 w-4 text-sky-500" />
            <span className="font-mono-num">{streak.freezesLeft}</span> Streak Freeze
          </span>
        </div>
      </div>

      {/* Gentle Return Banner if >= 3 consecutive missed days */}
      {streak.gentleReturnRemaining > 0 && (
        <div className="mt-4 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
          <b>👋 Chế độ Quay lại nhẹ nhàng:</b> Bạn còn{" "}
          <b>{streak.gentleReturnRemaining} buổi ngắn 30 phút</b> để lấy lại nhịp học thoải mái mà
          không bị ngợp.
        </div>
      )}

      {/* 07:30 Missed 1 Day Recovery Banner */}
      {missedYesterdayDate && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-2xl border-2 border-blue-500 bg-blue-50 p-4 dark:bg-blue-950/40">
          <div>
            <div className="text-sm font-extrabold text-blue-900 dark:text-blue-200">
              🔔 Nhắc lịch bù ngày {missedYesterdayDate}: Hôm trước bạn chưa hoàn thành buổi học
            </div>
            <p className="mt-0.5 text-xs text-blue-800 dark:text-blue-300">
              Làm <b>Buổi bù 20 phút</b> trước 23:59 hôm nay (trên Android hoặc ngay tại đây) để khôi
              phục chuỗi streak mà <b>không làm nhảy cóc</b> bài học chính 60 phút!
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/makeup"
              className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-blue-600 px-4 text-sm font-bold text-white hover:bg-blue-700"
            >
              <RotateCcw className="h-4 w-4" /> Học bù 20&apos; ngay
            </Link>
            {streak.freezesLeft > 0 && (
              <button
                type="button"
                onClick={() => useFreezeForMissedYesterday()}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-blue-300 bg-white px-3.5 text-xs font-bold text-blue-800 hover:bg-blue-100"
              >
                ❄️ Dùng Freeze
              </button>
            )}
          </div>
        </div>
      )}

      {/* 2-Column Widescreen Grid */}
      <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Left 8 Cols: Hero Lesson Card + 5-Stage Roadmap */}
        <div className="space-y-5 xl:col-span-8">
          {/* Single Primary CTA Hero Card (GEMINI.md §6) */}
          <div
            className="overflow-hidden rounded-2xl text-white shadow-md"
            style={{
              background: `linear-gradient(132deg, ${skillMeta.hex} 0%, ${skillMeta.hex}dd 100%)`,
            }}
          >
            <div className="p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-bold">
                  {skillMeta.emoji} BUỔI {currentLesson.orderNo}/290 · 1 KỸ NĂNG DUY NHẤT:{" "}
                  {skillMeta.labelVi.toUpperCase()} · CEFR {currentLesson.cefr}
                </span>
                <span className="text-xs opacity-90">
                  Nguồn chuẩn Tier {currentLesson.primaryResource.tier}:{" "}
                  <b>{currentLesson.primaryResource.publisher}</b>
                </span>
              </div>

              <h2 className="mt-3 text-2xl font-extrabold leading-snug md:text-3xl">
                {currentLesson.title}
              </h2>
              <p className="mt-1.5 text-sm opacity-95">{currentLesson.subtitle}</p>

              {/* 7-Step 60-Minute Visual Strip */}
              <div className="mt-5 grid grid-cols-2 gap-2 text-xs sm:grid-cols-4 md:grid-cols-7">
                {[
                  ["1. Warm-up", `${currentLesson.stepDurations.warmup}' · 5 thẻ`],
                  ["2. Video dạy", `${currentLesson.stepDurations.video}' + Cornell`],
                  ["3. Quiz", `${currentLesson.stepDurations.quiz}' · 3 câu`],
                  ["4. Có hướng dẫn", `${currentLesson.stepDurations.guided}' · luyện`],
                  ["5. Đầu ra", `${currentLesson.stepDurations.output}' · nộp bài`],
                  ["6. Chữa lỗi", `${currentLesson.stepDurations.feedback}' · AI ≤3 lỗi`],
                  ["7. Tóm tắt", `${currentLesson.stepDurations.exit}' · Điểm danh`],
                ].map(([label, sub], idx) => (
                  <div
                    key={label}
                    className={`rounded-xl p-2.5 ${
                      idx === 1 ? "bg-white/25 ring-1 ring-white/60" : "bg-black/15"
                    }`}
                  >
                    <div className="font-bold">{label}</div>
                    <div className="mt-0.5 opacity-90">{sub}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 bg-black/15 px-6 py-4">
              <div className="text-xs opacity-95">
                💡 Trên Windows: vừa xem video 10&apos; vừa bấm phím{" "}
                <kbd className="font-mono-num rounded bg-white/20 px-1.5 py-0.5 font-bold">N</kbd>{" "}
                để lưu mốc giờ <span className="font-mono-num">▶ mm:ss</span> vào Ghi chú Cornell.
              </div>
              <Link
                href={`/lesson/${currentLesson.orderNo}`}
                className="inline-flex h-12 items-center gap-2 rounded-xl bg-white px-6 text-base font-extrabold text-stone-900 shadow-sm transition hover:scale-[1.01]"
              >
                <Play className="h-4 w-4 fill-current" />
                Bắt đầu buổi học ({sessionMinutes}&apos;)
                <kbd className="font-mono-num ml-1 rounded border border-stone-300 bg-stone-100 px-2 py-0.5 text-xs text-stone-700">
                  Enter
                </kbd>
              </Link>
            </div>
          </div>

          {/* 5-Stage Roadmap & Entry-to-Target Scores */}
          <div className="rounded-2xl border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-950">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-base font-bold">
                🗺️ Lộ trình 5 chặng TIW (290 buổi · 1 giờ/ngày · ~12 tháng)
              </h3>
              <Link
                href="/roadmap"
                className="text-xs font-bold text-orange-600 hover:underline dark:text-orange-400"
              >
                Xem bản đồ 290 buổi →
              </Link>
            </div>

            <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-5">
              {STAGES.map((st) => {
                const isCurrent = st.id === profile.currentStage;
                const completedInStage = Math.max(
                  0,
                  Math.min(st.totalLessons, profile.currentLessonOrder - st.startOrder)
                );
                const pct = Math.round((completedInStage / st.totalLessons) * 100);
                return (
                  <div
                    key={st.id}
                    className={`rounded-xl border p-3 ${
                      isCurrent
                        ? "border-2 border-orange-500 bg-orange-50/70 dark:bg-orange-950/25"
                        : "border-stone-200 opacity-80 dark:border-stone-800"
                    }`}
                  >
                    <div className="text-[11px] font-bold uppercase text-stone-500">
                      {isCurrent ? `Đang học · ${pct}%` : st.id < profile.currentStage ? "Hoàn thành" : "Khóa"}
                    </div>
                    <div className="mt-0.5 text-sm font-extrabold">{st.name.replace("Chặng ", "")}</div>
                    <div className="mt-0.5 text-xs text-stone-500">
                      {st.bandRange} · {st.totalLessons}b
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Learner Diagnostic Baseline (Test 25/12/2026 -> Target 6.0) */}
            <div className="mt-4 grid grid-cols-2 gap-3 border-t border-stone-200 pt-4 sm:grid-cols-4 dark:border-stone-800">
              {(["speaking", "writing", "listening", "reading"] as const).map((sk) => {
                const th = SKILL_THEME[sk];
                const cur = profile.scores[sk];
                const target = sk === "speaking" || sk === "writing" ? 5.5 : 6.5;
                return (
                  <div key={sk} className="rounded-xl bg-stone-50 p-3 dark:bg-stone-900">
                    <div className="text-xs text-stone-500">
                      {th.emoji} {th.labelVi}
                    </div>
                    <div className="mt-1 font-mono-num text-base font-extrabold" style={{ color: th.hex }}>
                      {cur.toFixed(1)} → {target.toFixed(1)}
                    </div>
                    <div className="text-[11px] text-stone-500">{th.priorityBadge}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right 4 Cols: Weekly Attendance + Due SRS/Cornell Notes + Repeated Errors */}
        <div className="space-y-5 xl:col-span-4">
          {/* Weekly Check-in Strip */}
          <div className="rounded-2xl border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-950">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold">📅 Điểm danh tuần này</h3>
              <Link href="/progress" className="text-xs font-semibold text-stone-500 hover:underline">
                Lịch tháng →
              </Link>
            </div>
            <div className="mt-3 grid grid-cols-7 gap-1.5 text-center">
              {weekDates.map((d, idx) => {
                const entry = checkins[d];
                const rest = isRestDay(d, streak.declaredRestDates);
                const isToday = d === todayLocalDate;
                const status = entry?.status ?? (rest ? "rest" : undefined);
                const bg = status ? CHECKIN_STATUS_META[status].hex : undefined;

                return (
                  <div key={d}>
                    <div className="text-[11px] font-semibold text-stone-500">
                      {WEEKDAY_LABELS_VI[idx]}
                    </div>
                    <div
                      className={`mt-1 flex h-10 items-center justify-center rounded-xl font-mono-num text-xs font-bold ${
                        !bg
                          ? isToday
                            ? "border-2 border-dashed border-orange-500 text-orange-600"
                            : "border border-stone-200 bg-stone-50 text-stone-400 dark:border-stone-800 dark:bg-stone-900"
                          : "text-white"
                      }`}
                      style={bg ? { backgroundColor: bg } : undefined}
                      title={`${d}${status ? ` — ${CHECKIN_STATUS_META[status].labelVi}` : ""}`}
                    >
                      {status ? CHECKIN_STATUS_META[status].shortIcon : d.slice(8)}
                    </div>
                  </div>
                );
              })}
            </div>
            {!missedYesterdayDate && (
              <button
                type="button"
                onClick={simulateMissedYesterdayForDemo}
                className="mt-3 w-full rounded-xl border border-dashed border-stone-300 py-1.5 text-[11.5px] font-semibold text-stone-500 hover:bg-stone-50 dark:border-stone-700 dark:hover:bg-stone-900"
              >
                🧪 Thử nghiệm kịch bản &ldquo;Lỡ 1 ngày → Nhắc Học bù 20&apos;&rdquo;
              </button>
            )}
          </div>

          {/* Quick Review Counters (SRS + Cornell 1-3-7-14-30d) */}
          <div className="grid grid-cols-2 gap-3">
            <Link
              href="/srs"
              className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 transition hover:shadow-sm dark:border-emerald-900 dark:bg-emerald-950/30"
            >
              <div className="text-xl">🃏</div>
              <div className="mt-1 font-mono-num text-xl font-extrabold text-emerald-900 dark:text-emerald-200">
                {dueSrsCount} thẻ
              </div>
              <div className="text-xs text-emerald-800 dark:text-emerald-300">
                cần ôn nói to hôm nay
              </div>
            </Link>
            <Link
              href="/notes"
              className="rounded-2xl border border-amber-300 bg-amber-50/80 p-4 transition hover:shadow-sm dark:border-amber-800 dark:bg-amber-950/30"
            >
              <div className="text-xl">📝</div>
              <div className="mt-1 font-mono-num text-xl font-extrabold text-amber-900 dark:text-amber-200">
                {dueNotes.length} ghi chú
              </div>
              <div className="text-xs text-amber-800 dark:text-amber-300">
                chu kỳ 1·3·7·14·30 ngày
              </div>
            </Link>
          </div>

          {/* Due Cornell Notes Quick Active Recall */}
          {dueNotes.length > 0 && (
            <div className="rounded-2xl border border-amber-300 bg-amber-50/60 p-4 dark:border-amber-800 dark:bg-amber-950/20">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-amber-950 dark:text-amber-200">
                  ⏰ Ghi chú Cornell cần Tự kiểm tra
                </h4>
                <span className="rounded bg-amber-200/80 px-2 py-0.5 text-[10.5px] font-bold text-amber-900">
                  Đồng bộ APK
                </span>
              </div>
              <div className="mt-2.5 space-y-2">
                {dueNotes.map((n) => (
                  <Link
                    key={n.id}
                    href={`/notes?focus=${n.lessonId}&recall=1`}
                    className="flex items-center justify-between rounded-xl border border-amber-200 bg-white px-3 py-2 text-xs hover:bg-amber-50 dark:border-stone-800 dark:bg-stone-900"
                  >
                    <span className="truncate font-semibold">
                      Buổi {n.orderNo}: {n.title}
                    </span>
                    <span className="ml-2 inline-flex shrink-0 items-center gap-1 font-bold text-amber-700 dark:text-amber-300">
                      <EyeOff className="h-3.5 w-3.5" /> Tự kiểm tra
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Top Repeated Personal Errors */}
          <div className="rounded-2xl border border-red-200 bg-red-50/70 p-4 dark:border-red-900/70 dark:bg-red-950/25">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-bold text-red-900 dark:text-red-200">
                📕 Lỗi lặp lại cần xóa tuần này
              </h4>
              <Link href="/errors" className="text-xs font-bold text-red-700 hover:underline dark:text-red-300">
                Sổ lỗi →
              </Link>
            </div>
            <div className="mt-2.5 space-y-2 text-xs">
              {topErrors.length === 0 ? (
                <p className="text-stone-600">Tuyệt vời! Bạn chưa có lỗi tồn đọng nào.</p>
              ) : (
                topErrors.map((err) => (
                  <div
                    key={err.id}
                    className="rounded-xl bg-white/90 p-2.5 dark:bg-stone-900/90"
                  >
                    <div className="flex items-center justify-between">
                      <span className="rounded bg-red-100 px-1.5 py-0.5 text-[10.5px] font-bold text-red-800">
                        {err.category} · {err.occurrences} lần
                      </span>
                      <span className="text-[11px] text-stone-400">Buổi {err.lessonOrderNo}</span>
                    </div>
                    <div className="mt-1">
                      <s className="text-red-600">{err.wrong}</s> →{" "}
                      <b className="text-emerald-700 dark:text-emerald-400">{err.corrected}</b>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Mobile APK Shortcut Hint */}
          <div className="flex items-center justify-between rounded-2xl border border-stone-200 bg-white p-4 text-xs dark:border-stone-800 dark:bg-stone-950">
            <div className="flex items-center gap-2.5">
              <Smartphone className="h-5 w-5 text-orange-500 shrink-0" />
              <div>
                <div className="font-bold">Dùng điện thoại Android làm Mic hoặc Ôn thẻ?</div>
                <div className="text-stone-500">Giao diện 4 tab gọn nhẹ đồng bộ tức thì</div>
              </div>
            </div>
            <Link
              href="/companion"
              className="shrink-0 rounded-lg bg-stone-900 px-3 py-1.5 font-bold text-white dark:bg-stone-100 dark:text-stone-900"
            >
              Mở APK UI
            </Link>
          </div>
        </div>
      </div>
    </DesktopShell>
  );
}
