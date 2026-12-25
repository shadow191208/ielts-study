import type { CheckinStatus, Skill } from "@/lib/types/domain";

export const SKILL_THEME: Record<
  Skill,
  {
    hex: string;
    labelVi: string;
    emoji: string;
    priorityBadge?: string;
    softBg: string;
    border: string;
    textColor: string;
  }
> = {
  speaking: {
    hex: "#F97316",
    labelVi: "Speaking",
    emoji: "🗣️",
    priorityBadge: "Ưu tiên #1 (1.0 → 5.5)",
    softBg: "bg-orange-50 dark:bg-orange-950/40",
    border: "border-orange-300 dark:border-orange-800",
    textColor: "text-orange-700 dark:text-orange-300",
  },
  writing: {
    hex: "#8B5CF6",
    labelVi: "Writing",
    emoji: "✍️",
    priorityBadge: "Ưu tiên #2 (2.0 → 5.5)",
    softBg: "bg-violet-50 dark:bg-violet-950/40",
    border: "border-violet-300 dark:border-violet-800",
    textColor: "text-violet-700 dark:text-violet-300",
  },
  listening: {
    hex: "#0EA5E9",
    labelVi: "Listening",
    emoji: "🎧",
    priorityBadge: "2.5 → 6.5",
    softBg: "bg-sky-50 dark:bg-sky-950/40",
    border: "border-sky-300 dark:border-sky-800",
    textColor: "text-sky-700 dark:text-sky-300",
  },
  reading: {
    hex: "#22C55E",
    labelVi: "Reading",
    emoji: "📖",
    priorityBadge: "3.0 → 6.5",
    softBg: "bg-green-50 dark:bg-green-950/40",
    border: "border-green-300 dark:border-green-800",
    textColor: "text-green-700 dark:text-green-300",
  },
};

export const CHECKIN_STATUS_META: Record<
  CheckinStatus,
  { hex: string; labelVi: string; shortIcon: string }
> = {
  done: { hex: "#16A34A", labelVi: "Hoàn thành (60')", shortIcon: "✓" },
  partial: { hex: "#EAB308", labelVi: "Một phần (Video)", shortIcon: "◐" },
  makeup: { hex: "#3B82F6", labelVi: "Học bù (20')", shortIcon: "↺" },
  missed: { hex: "#DC2626", labelVi: "Lỡ buổi", shortIcon: "✕" },
  rest: { hex: "#9CA3AF", labelVi: "Nghỉ (CN / Phép)", shortIcon: "☾" },
};

export const WEEKDAY_LABELS_VI = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];
