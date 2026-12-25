import { isRestDay } from "@/lib/domain/streak";
import type { Skill } from "@/lib/types/domain";

export type NotificationKind =
  | "study_time_primary"
  | "study_time_second_nudge"
  | "missed_1_day_morning"
  | "missed_2_days_reschedule"
  | "missed_3_days_gentle_return";

export interface ReminderConfig {
  studyTime: string; // "20:00"
  secondNudgeTime: string; // "21:30"
  missedMorningTime: string; // "07:30"
  quietStart: string; // "22:30"
  quietEnd: string; // "07:00"
  timezone: string; // "Asia/Ho_Chi_Minh"
  androidAlarm: boolean;
  webPush: boolean;
  emailEnabled: boolean;
}

export const DEFAULT_REMINDER_CONFIG: ReminderConfig = {
  studyTime: "20:00",
  secondNudgeTime: "21:30",
  missedMorningTime: "07:30",
  quietStart: "22:30",
  quietEnd: "07:00",
  timezone: "Asia/Ho_Chi_Minh",
  androidAlarm: true,
  webPush: true,
  emailEnabled: true,
};

function hhmmToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return (h || 0) * 60 + (m || 0);
}

/**
 * Checks if `currentHHMM` falls inside quiet hours (default 22:30 -> 07:00 overnight).
 */
export function isWithinQuietHours(
  currentHHMM: string,
  quietStart: string = "22:30",
  quietEnd: string = "07:00"
): boolean {
  const cur = hhmmToMinutes(currentHHMM);
  const start = hhmmToMinutes(quietStart);
  const end = hhmmToMinutes(quietEnd);
  if (start <= end) {
    return cur >= start && cur < end;
  }
  // Wraps across midnight (e.g. 22:30..24:00 or 00:00..07:00)
  return cur >= start || cur < end;
}

/**
 * Unified idempotent deduplication key shared between Android Local Alarms, Push, and Cron
 * so the learner NEVER receives duplicate alerts for the same event on the same day.
 */
export function buildNotificationDedupKey(
  userId: string,
  localDate: string,
  kind: NotificationKind
): string {
  return `${userId}:${localDate}:${kind}`;
}

const SKILL_VI_LABEL: Record<Skill, string> = {
  speaking: "Speaking",
  writing: "Writing",
  listening: "Listening",
  reading: "Reading",
};

export interface PlannedNotification {
  kind: NotificationKind;
  dedupKey: string;
  channels: ("android_local" | "web_push" | "email")[];
  titleVi: string;
  bodyVi: string;
  ctaLabelVi: string;
  ctaHref: string;
}

/**
 * Evaluates whether a reminder should fire right now according to GEMINI.md §5:
 * - Never on Sunday or declared rest days
 * - Never during quiet hours (22:30-07:00)
 * - Max 3 notifications/day
 * - Idempotent against `sentDedupKeys`
 * - Friendly, encouraging Vietnamese copy naming lesson title + skill + current streak
 */
export function evaluateReminderDecision(params: {
  userId: string;
  localDate: string;
  currentHHMM: string;
  todayCompletedOrPartial: boolean;
  consecutiveMissedDays: number;
  currentStreak: number;
  nextLessonTitle: string;
  nextLessonSkill: Skill;
  declaredRestDates?: string[];
  sentTodayCount: number;
  sentDedupKeys: Set<string>;
  config?: ReminderConfig;
}): PlannedNotification | null {
  const cfg = params.config ?? DEFAULT_REMINDER_CONFIG;

  if (isRestDay(params.localDate, params.declaredRestDates ?? [])) {
    return null;
  }
  if (isWithinQuietHours(params.currentHHMM, cfg.quietStart, cfg.quietEnd)) {
    return null;
  }
  if (params.sentTodayCount >= 3) {
    return null;
  }

  const skillName = SKILL_VI_LABEL[params.nextLessonSkill];
  const curMin = hhmmToMinutes(params.currentHHMM);

  // 1. Morning recovery alert at 07:30+ when learner missed yesterday
  if (curMin >= hhmmToMinutes(cfg.missedMorningTime) && curMin < hhmmToMinutes(cfg.studyTime)) {
    if (params.consecutiveMissedDays >= 3) {
      const dedupKey = buildNotificationDedupKey(
        params.userId,
        params.localDate,
        "missed_3_days_gentle_return"
      );
      if (!params.sentDedupKeys.has(dedupKey)) {
        return {
          kind: "missed_3_days_gentle_return",
          dedupKey,
          channels: ["android_local", "email"],
          titleVi: "Chào mừng Bảo Nam quay lại nhẹ nhàng 👋",
          bodyVi: `Mình khởi động lại bằng 3 buổi ngắn 30 phút cho bài ${skillName}: "${params.nextLessonTitle}" nhé — không sao cả, đi tiếp từng bước nhỏ!`,
          ctaLabelVi: "Khởi động lại 30 phút",
          ctaHref: "/",
        };
      }
    } else if (params.consecutiveMissedDays === 2) {
      const dedupKey = buildNotificationDedupKey(
        params.userId,
        params.localDate,
        "missed_2_days_reschedule"
      );
      if (!params.sentDedupKeys.has(dedupKey)) {
        return {
          kind: "missed_2_days_reschedule",
          dedupKey,
          channels: ["email", "android_local"],
          titleVi: `Bài ${skillName} vẫn đang chờ bạn — muốn điều chỉnh giờ học không?`,
          bodyVi: `Hai hôm vừa rồi chắc bạn bận. Bài "${params.nextLessonTitle}" không bị nhảy qua đâu (chuỗi gần nhất: ${params.currentStreak} ngày).`,
          ctaLabelVi: "Giữ lịch hoặc dời nhẹ",
          ctaHref: "/progress",
        };
      }
    } else if (params.consecutiveMissedDays === 1) {
      const dedupKey = buildNotificationDedupKey(
        params.userId,
        params.localDate,
        "missed_1_day_morning"
      );
      if (!params.sentDedupKeys.has(dedupKey)) {
        return {
          kind: "missed_1_day_morning",
          dedupKey,
          channels: ["android_local", "web_push", "email"],
          titleVi: `Hôm qua bạn chưa kịp học buổi ${skillName} 😌`,
          bodyVi: `Làm Buổi bù 20' cho "${params.nextLessonTitle}" ngay trên điện thoại Android trước 23:59 hôm nay để cứu chuỗi 🔥 ${params.currentStreak} ngày nhé!`,
          ctaLabelVi: "Làm buổi bù 20' cứu streak",
          ctaHref: "/makeup",
        };
      }
    }
  }

  // 2. Same-day reminders if today's main lesson isn't started/done yet
  if (!params.todayCompletedOrPartial) {
    if (curMin >= hhmmToMinutes(cfg.secondNudgeTime)) {
      const dedupKey = buildNotificationDedupKey(
        params.userId,
        params.localDate,
        "study_time_second_nudge"
      );
      if (!params.sentDedupKeys.has(dedupKey)) {
        return {
          kind: "study_time_second_nudge",
          dedupKey,
          channels: ["android_local", "web_push"],
          titleVi: `Còn kịp giữ ngày hôm nay nè Nam ơi 🔥 Streak ${params.currentStreak}`,
          bodyVi: `Chỉ cần mở video 10 phút của bài ${skillName} "${params.nextLessonTitle}" là giữ được nhịp học hôm nay!`,
          ctaLabelVi: "Xem video 10' ngay",
          ctaHref: "/",
        };
      }
    } else if (curMin >= hhmmToMinutes(cfg.studyTime)) {
      const dedupKey = buildNotificationDedupKey(
        params.userId,
        params.localDate,
        "study_time_primary"
      );
      if (!params.sentDedupKeys.has(dedupKey)) {
        return {
          kind: "study_time_primary",
          dedupKey,
          channels: ["android_local", "web_push"],
          titleVi: `Đến giờ học ${skillName} rồi! (🔥 Streak: ${params.currentStreak} ngày)`,
          bodyVi: `Buổi 60 phút "${params.nextLessonTitle}" cùng video dạy trước 10' đã sẵn sàng trên Web Windows.`,
          ctaLabelVi: "Bắt đầu buổi học",
          ctaHref: "/",
        };
      }
    }
  }

  return null;
}

/**
 * Generates an RFC 5545 .ics calendar file repeating Mon-Sat (excluding Sunday!) at `studyTime`.
 */
export function generateStudyCalendarIcs(studyTime: string = "20:00"): string {
  const [hh, mm] = studyTime.split(":");
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//IELTS Daily 60//Bao Nam Study Schedule//VI",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    "UID:ielts-daily-60-study-slot@ieltsdaily60.local",
    "SUMMARY:IELTS Daily 60 — Buổi học 1 kỹ năng (60 phút)",
    "DESCRIPTION:Mở Web Windows học buổi chính 60 phút (Video 10p + Ghi chú Cornell + Sản phẩm đầu ra).",
    `DTSTART;TZID=Asia/Ho_Chi_Minh:20261228T${hh}${mm}00`,
    "DURATION:PT60M",
    "RRULE:FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR,SA",
    "BEGIN:VALARM",
    "TRIGGER:-PT5M",
    "ACTION:DISPLAY",
    "DESCRIPTION:Còn 5 phút nữa tới giờ học IELTS Daily 60!",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}
