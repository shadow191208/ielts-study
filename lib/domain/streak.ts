import type { DailyCheckin, DeviceSurface, StreakState } from "@/lib/types/domain";

/**
 * Calculates the learner's effective study date in their timezone (default Asia/Ho_Chi_Minh)
 * with a 03:00 AM cutoff (studying at 01:30 AM still counts for the previous calendar day).
 */
export function getEffectiveLocalDate(
  now: Date = new Date(),
  timezone: string = "Asia/Ho_Chi_Minh",
  dayCutoffHour: number = 3
): string {
  const shifted = new Date(now.getTime() - dayCutoffHour * 3600 * 1000);
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(shifted);

  const year = parts.find((p) => p.type === "year")?.value ?? "2026";
  const month = parts.find((p) => p.type === "month")?.value ?? "12";
  const day = parts.find((p) => p.type === "day")?.value ?? "28";
  return `${year}-${month}-${day}`;
}

export function getLocalHHMM(now: Date = new Date(), timezone: string = "Asia/Ho_Chi_Minh"): string {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: timezone,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(now);
  const h = parts.find((p) => p.type === "hour")?.value ?? "00";
  const m = parts.find((p) => p.type === "minute")?.value ?? "00";
  return `${h === "24" ? "00" : h}:${m}`;
}

export function addDaysLocal(yyyyMmDd: string, deltaDays: number): string {
  const [y, m, d] = yyyyMmDd.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + deltaDays));
  return dt.toISOString().slice(0, 10);
}

export function diffDaysLocal(fromYmd: string, toYmd: string): number {
  const [y1, m1, d1] = fromYmd.split("-").map(Number);
  const [y2, m2, d2] = toYmd.split("-").map(Number);
  const ms = Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1);
  return Math.round(ms / 86400000);
}

/**
 * Sunday (UTC day 0 for YYYY-MM-DD) or any declared rest date never breaks streak and never triggers reminders.
 */
export function isRestDay(yyyyMmDd: string, declaredRestDates: string[] = []): boolean {
  if (declaredRestDates.includes(yyyyMmDd)) return true;
  const [y, m, d] = yyyyMmDd.split("-").map(Number);
  const dow = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  return dow === 0; // Sunday
}

/**
 * Finds the most recent required study day strictly before `todayLocalDate` (skipping Sundays & declared rest days).
 */
export function getPreviousRequiredStudyDate(
  todayLocalDate: string,
  declaredRestDates: string[] = []
): string {
  let cursor = addDaysLocal(todayLocalDate, -1);
  for (let i = 0; i < 14; i++) {
    if (!isRestDay(cursor, declaredRestDates)) return cursor;
    cursor = addDaysLocal(cursor, -1);
  }
  return cursor;
}

export function evaluateStreakHistory(
  checkins: Record<string, DailyCheckin>,
  prevStreak: StreakState,
  todayLocalDate: string
): {
  streak: StreakState;
  missedYesterdayDate: string | null;
  consecutiveMissedStudyDays: number;
} {
  const dates = Object.keys(checkins).sort();
  if (dates.length === 0) {
    return {
      streak: prevStreak,
      missedYesterdayDate: null,
      consecutiveMissedStudyDays: 0,
    };
  }

  const startDate = dates[0] < todayLocalDate ? dates[0] : todayLocalDate;
  const totalSpan = diffDaysLocal(startDate, todayLocalDate);

  let running = 0;
  let longest = prevStreak.longestStreak;
  let lastDone: string | null = prevStreak.lastDoneDate;
  let consecutiveMissed = 0;

  for (let offset = 0; offset <= totalSpan; offset++) {
    const d = addDaysLocal(startDate, offset);
    const entry = checkins[d];

    if (isRestDay(d, prevStreak.declaredRestDates) || entry?.status === "rest") {
      continue;
    }

    if (entry?.status === "done" || entry?.status === "makeup") {
      running += 1;
      if (running > longest) longest = running;
      lastDone = d;
      consecutiveMissed = 0;
    } else if (entry?.status === "partial") {
      // Partial keeps streak intact for the day without adding +1
      consecutiveMissed = 0;
    } else {
      // No completed session on a required study day
      if (d < todayLocalDate) {
        consecutiveMissed += 1;
        running = 0;
      }
    }
  }

  // Grant 1 Streak Freeze every 14 days (up to max 2)
  let freezesLeft = prevStreak.freezesLeft;
  let lastFreezeGrantDate = prevStreak.lastFreezeGrantDate;
  if (diffDaysLocal(lastFreezeGrantDate, todayLocalDate) >= 14) {
    freezesLeft = Math.min(2, freezesLeft + 1);
    lastFreezeGrantDate = todayLocalDate;
  }

  const prevStudyDay = getPreviousRequiredStudyDate(todayLocalDate, prevStreak.declaredRestDates);
  const prevEntry = checkins[prevStudyDay];
  const hasAnyPriorStudy = Object.values(checkins).some(
    (c) => c.status === "done" || c.status === "makeup"
  );
  const missedYesterdayDate =
    hasAnyPriorStudy &&
    (!prevEntry || prevEntry.status === "missed")
      ? prevStudyDay
      : null;

  const gentleReturnRemaining =
    consecutiveMissed >= 3 ? Math.max(prevStreak.gentleReturnRemaining, 3) : prevStreak.gentleReturnRemaining;

  return {
    streak: {
      ...prevStreak,
      currentStreak: running,
      longestStreak: longest,
      freezesLeft,
      lastFreezeGrantDate,
      lastDoneDate: lastDone,
      gentleReturnRemaining,
    },
    missedYesterdayDate,
    consecutiveMissedStudyDays: consecutiveMissed,
  };
}

/**
 * Completing a 20-minute Makeup session (e.g. from the Android APK before 23:59)
 * restores the missed previous study day to `makeup` (blue) and recovers the streak
 * WITHOUT advancing `currentLessonOrder` (preserving the 60-min main lesson on Windows).
 */
export function applyMakeupCompletion(params: {
  checkins: Record<string, DailyCheckin>;
  streak: StreakState;
  todayLocalDate: string;
  sourceDevice: DeviceSurface;
  lessonId: string;
  nowIso: string;
}): {
  checkins: Record<string, DailyCheckin>;
  streak: StreakState;
  restoredDate: string;
} {
  const targetMissedDate = getPreviousRequiredStudyDate(
    params.todayLocalDate,
    params.streak.declaredRestDates
  );
  const nextCheckins: Record<string, DailyCheckin> = {
    ...params.checkins,
    [targetMissedDate]: {
      localDate: targetMissedDate,
      status: "makeup",
      minutes: 20,
      lessonId: params.lessonId,
      sourceDevice: params.sourceDevice,
      updatedAt: params.nowIso,
    },
  };
  const evaluated = evaluateStreakHistory(nextCheckins, params.streak, params.todayLocalDate);
  return {
    checkins: nextCheckins,
    streak: evaluated.streak,
    restoredDate: targetMissedDate,
  };
}

/**
 * Consumes 1 Streak Freeze to protect a single missed study day.
 */
export function applyStreakFreeze(params: {
  checkins: Record<string, DailyCheckin>;
  streak: StreakState;
  targetMissedDate: string;
  todayLocalDate: string;
  nowIso: string;
}): {
  checkins: Record<string, DailyCheckin>;
  streak: StreakState;
  applied: boolean;
} {
  if (params.streak.freezesLeft <= 0) {
    return { checkins: params.checkins, streak: params.streak, applied: false };
  }
  const nextCheckins: Record<string, DailyCheckin> = {
    ...params.checkins,
    [params.targetMissedDate]: {
      localDate: params.targetMissedDate,
      status: "rest",
      minutes: 0,
      sourceDevice: "android_apk",
      updatedAt: params.nowIso,
    },
  };
  const decremented: StreakState = {
    ...params.streak,
    freezesLeft: params.streak.freezesLeft - 1,
  };
  const evaluated = evaluateStreakHistory(nextCheckins, decremented, params.todayLocalDate);
  return {
    checkins: nextCheckins,
    streak: evaluated.streak,
    applied: true,
  };
}
