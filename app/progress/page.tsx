"use client";

import React, { useEffect, useState } from "react";
import { Bell, Calendar, Cloud, Smartphone, Download } from "lucide-react";
import { DesktopShell } from "@/components/DesktopShell";
import { useStudyStore } from "@/lib/state/study-store";
import { CHECKIN_STATUS_META, WEEKDAY_LABELS_VI, SKILL_THEME } from "@/lib/ui/skill-theme";
import { isRestDay } from "@/lib/domain/streak";
import { getLessonByOrder } from "@/lib/curriculum/roadmap";
import { scheduleNativeAndroidAlarms } from "@/lib/android/capacitor-bridge";

interface HealthInfo {
  connected: boolean;
  projectHost: string | null;
  bucketsReady: boolean;
  schemaMigrated: boolean;
  geminiConfigured: boolean;
}

export default function ProgressAndSettingsPage() {
  const {
    profile,
    streak,
    checkins,
    todayLocalDate,
    reminderConfig,
    syncRoomCode,
    authUserEmail,
    supabaseRealtimeStatus,
    peerDeviceConnected,
    setSyncRoomCode,
    updateReminderConfig,
    declareRestDate,
    signInWithOtpEmail,
    signOutSupabase,
  } = useStudyStore();

  const [yearMonth, setYearMonth] = useState(() => todayLocalDate.slice(0, 7));
  const [alarmMsg, setAlarmMsg] = useState("");
  const [emailInput, setEmailInput] = useState("");
  const [authMsg, setAuthMsg] = useState("");
  const [health, setHealth] = useState<HealthInfo | null>(null);

  useEffect(() => {
    fetch("/api/supabase/health")
      .then((r) => r.json())
      .then((d) => setHealth(d))
      .catch(() => null);
  }, []);

  const [year, month] = yearMonth.split("-").map(Number);
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const firstDowUtc = new Date(Date.UTC(year, month - 1, 1)).getUTCDay(); // 0=Sun
  const leadingBlanks = firstDowUtc === 0 ? 6 : firstDowUtc - 1; // Mon=0..Sun=6

  const nextLesson = getLessonByOrder(profile.currentLessonOrder);

  return (
    <DesktopShell>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold">
            📈 Điểm danh theo ngày, Nhắc lịch & Đồng bộ Đám mây
          </h1>
          <p className="text-sm text-stone-500">
            Múi giờ <b>{profile.timezone}</b> · Ranh giới cắt ngày <b>03:00 sáng</b> · Chủ nhật tự
            động nghỉ không gãy chuỗi.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="rounded-2xl border border-orange-200 bg-orange-50 px-4 py-2 text-xs dark:border-orange-900 dark:bg-orange-950/40">
            Chuỗi hiện tại: <b className="font-mono-num text-base text-orange-600">{streak.currentStreak}</b>{" "}
            ngày · Kỷ lục: <b className="font-mono-num">{streak.longestStreak}</b>
          </div>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left 7 Cols: Monthly Attendance Calendar */}
        <div className="rounded-2xl border border-stone-200 bg-white p-6 lg:col-span-7 dark:border-stone-800 dark:bg-stone-950">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold">
              <Calendar className="mr-1.5 inline h-4 w-4 text-orange-500" />
              Lịch điểm danh tháng ({yearMonth})
            </h2>
            <input
              type="month"
              value={yearMonth}
              onChange={(e) => e.target.value && setYearMonth(e.target.value)}
              className="rounded-lg border border-stone-300 px-2.5 py-1 text-xs font-bold dark:border-stone-700 dark:bg-stone-900"
            />
          </div>
          <p className="mt-1 text-xs text-stone-500">
            Chạm vào một ngày sắp tới để khai báo / hủy <b>Ngày nghỉ phép</b> (không nhắc & không
            làm gãy streak).
          </p>

          <div className="mt-4 grid grid-cols-7 gap-2 text-center text-xs font-bold text-stone-500">
            {WEEKDAY_LABELS_VI.map((w) => (
              <div key={w}>{w}</div>
            ))}
          </div>

          <div className="mt-2 grid grid-cols-7 gap-2">
            {Array.from({ length: leadingBlanks }, (_, i) => (
              <div key={`b-${i}`} />
            ))}
            {Array.from({ length: daysInMonth }, (_, i) => {
              const day = i + 1;
              const ymd = `${yearMonth}-${String(day).padStart(2, "0")}`;
              const entry = checkins[ymd];
              const rest = isRestDay(ymd, streak.declaredRestDates);
              const status = entry?.status ?? (rest ? "rest" : undefined);
              const bg = status ? CHECKIN_STATUS_META[status].hex : undefined;
              const isToday = ymd === todayLocalDate;

              return (
                <button
                  key={ymd}
                  type="button"
                  onClick={() => declareRestDate(ymd)}
                  className={`flex h-11 flex-col items-center justify-center rounded-xl font-mono-num text-xs font-bold transition ${
                    bg
                      ? "text-white"
                      : isToday
                        ? "border-2 border-stone-900 text-stone-900 dark:border-white dark:text-white"
                        : "border border-stone-200 bg-stone-50 text-stone-700 hover:bg-stone-100 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-300"
                  }`}
                  style={bg ? { backgroundColor: bg } : undefined}
                  title={`${ymd}${status ? ` — ${CHECKIN_STATUS_META[status].labelVi}` : " (Bấm để đặt ngày nghỉ phép)"}`}
                >
                  <span>{day}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-4 flex flex-wrap gap-3 text-xs">
            {Object.entries(CHECKIN_STATUS_META).map(([k, meta]) => (
              <span key={k} className="inline-flex items-center gap-1.5">
                <i
                  className="inline-block h-3 w-3 rounded"
                  style={{ backgroundColor: meta.hex }}
                />
                {meta.labelVi}
              </span>
            ))}
          </div>
        </div>

        {/* Right 5 Cols: Reminder Settings + Android Pairing + Supabase Cloud Status */}
        <div className="space-y-5 lg:col-span-5">
          {/* Reminder Schedule Settings */}
          <div className="rounded-2xl border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-950">
            <h2 className="text-base font-extrabold">
              <Bell className="mr-1.5 inline h-4 w-4 text-orange-500" />
              Cài đặt Nhắc lịch & Giờ yên lặng
            </h2>
            <div className="mt-3 grid grid-cols-2 gap-3 text-xs">
              <label className="block">
                <span className="font-semibold text-stone-500">Giờ học chính (T2–T7)</span>
                <input
                  type="time"
                  value={reminderConfig.studyTime}
                  onChange={(e) => updateReminderConfig({ studyTime: e.target.value })}
                  className="mt-1 h-10 w-full rounded-xl border border-stone-300 px-3 font-mono-num font-bold dark:border-stone-700 dark:bg-stone-900"
                />
              </label>
              <label className="block">
                <span className="font-semibold text-stone-500">Nhắc lỡ ngày hôm sau</span>
                <input
                  type="time"
                  value={reminderConfig.missedMorningTime}
                  onChange={(e) => updateReminderConfig({ missedMorningTime: e.target.value })}
                  className="mt-1 h-10 w-full rounded-xl border border-stone-300 px-3 font-mono-num font-bold dark:border-stone-700 dark:bg-stone-900"
                />
              </label>
            </div>
            <p className="mt-2 text-[11.5px] text-stone-500">
              Nhắc lần 2 lúc <b>{reminderConfig.secondNudgeTime}</b> · Giờ yên lặng{" "}
              <b>
                {reminderConfig.quietStart}–{reminderConfig.quietEnd}
              </b>{" "}
              · Tối đa 3 thông báo/ngày.
            </p>

            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={async () => {
                  const res = await scheduleNativeAndroidAlarms({
                    studyTime: reminderConfig.studyTime,
                    lessonTitle: nextLesson.title,
                    skillLabel: SKILL_THEME[nextLesson.skill].labelVi,
                    streak: streak.currentStreak,
                  });
                  setAlarmMsg(res.messageVi);
                }}
                className="h-9 rounded-xl bg-stone-900 px-3.5 text-xs font-bold text-white dark:bg-stone-100 dark:text-stone-900"
              >
                🔔 Bật thông báo / Báo thức
              </button>
              <a
                href={`/api/reminders/ics?time=${reminderConfig.studyTime}`}
                className="inline-flex h-9 items-center gap-1 rounded-xl border border-stone-300 px-3.5 text-xs font-bold hover:bg-stone-100 dark:border-stone-700"
              >
                <Download className="h-3.5 w-3.5" /> Tải lịch .ICS (Google Calendar)
              </a>
            </div>
            {alarmMsg && <p className="mt-2 text-xs text-emerald-700">{alarmMsg}</p>}
          </div>

          {/* Android Companion Sync & Supabase Cloud Status */}
          <div className="rounded-2xl border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-950">
            <h2 className="text-base font-extrabold">
              <Smartphone className="mr-1.5 inline h-4 w-4 text-orange-500" />
              Ghép đôi Windows ↔ App Android (.APK)
            </h2>
            <p className="mt-1 text-xs text-stone-500">
              Nhập cùng một <b>Mã phòng đồng bộ</b> trên Web Windows và trên App Android để đồng bộ
              ghi chú Cornell, điểm danh và Mic Speaking tức thì qua Supabase Realtime:
            </p>
            <div className="mt-2.5 flex gap-2">
              <input
                value={syncRoomCode}
                onChange={(e) => setSyncRoomCode(e.target.value)}
                className="font-mono-num h-10 flex-1 rounded-xl border border-stone-300 px-3 text-sm font-extrabold uppercase dark:border-stone-700 dark:bg-stone-900"
              />
              <span className="inline-flex h-10 items-center rounded-xl bg-emerald-100 px-3 text-xs font-bold text-emerald-800">
                {peerDeviceConnected
                  ? "● 2 máy đang nối"
                  : supabaseRealtimeStatus === "connected"
                    ? "● Realtime OK"
                    : "Offline"}
              </span>
            </div>

            <div className="mt-4 border-t border-stone-200 pt-3 text-xs dark:border-stone-800">
              <div className="flex items-center gap-1.5 font-bold">
                <Cloud className="h-4 w-4 text-sky-500" /> Trạng thái Supabase & AI Backend
              </div>
              {health && (
                <ul className="mt-1.5 space-y-1 text-[11.5px] text-stone-600 dark:text-stone-400">
                  <li>
                    • Supabase Project: <b>{health.projectHost ?? "Chưa cấu hình"}</b>{" "}
                    {health.connected ? "✅" : "⚠️"}
                  </li>
                  <li>
                    • Private Storage Buckets (ghi âm & ảnh vở):{" "}
                    <b>{health.bucketsReady ? "Đã tạo (Private) ✅" : "Chưa tạo"}</b>
                  </li>
                  <li>
                    • Gemini AI Server Grader:{" "}
                    <b>
                      {health.geminiConfigured
                        ? "Đã bật GEMINI_API_KEY ✅"
                        : "Chế độ chấm quy tắc cục bộ (thêm GEMINI_API_KEY vào .env.local để mở AI đầy đủ)"}
                    </b>
                  </li>
                </ul>
              )}

              {/* Optional Supabase Auth Magic Link */}
              {authUserEmail ? (
                <div className="mt-3 flex items-center justify-between rounded-xl bg-stone-50 p-2.5 dark:bg-stone-900">
                  <span>Đã đăng nhập: <b>{authUserEmail}</b></span>
                  <button
                    type="button"
                    onClick={() => signOutSupabase()}
                    className="text-red-600 font-bold"
                  >
                    Đăng xuất
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!emailInput.trim()) return;
                    const r = await signInWithOtpEmail(emailInput);
                    setAuthMsg(r.messageVi);
                  }}
                  className="mt-3 flex gap-2"
                >
                  <input
                    type="email"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder="Email nhận Magic Link đồng bộ Supabase Auth..."
                    className="h-9 flex-1 rounded-xl border border-stone-300 px-3 text-xs dark:border-stone-700 dark:bg-stone-900"
                  />
                  <button
                    type="submit"
                    className="h-9 rounded-xl bg-sky-600 px-3 text-xs font-bold text-white"
                  >
                    Đăng nhập
                  </button>
                </form>
              )}
              {authMsg && <p className="mt-1.5 text-[11px] text-sky-700">{authMsg}</p>}
            </div>
          </div>
        </div>
      </div>
    </DesktopShell>
  );
}
