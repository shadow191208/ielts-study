import { addDaysLocal } from "@/lib/domain/streak";
import type { CornellNote, LessonSeed, SRSCard } from "@/lib/types/domain";

/**
 * Mandatory spaced review schedule for Cornell Notes per GEMINI.md §2.1:
 * 1 · 3 · 7 · 14 · 30 days after lesson completion.
 */
export const CORNELL_REVIEW_INTERVALS_DAYS = [1, 3, 7, 14, 30] as const;

export function formatMmSs(totalSec: number): string {
  const safe = Math.max(0, Math.floor(totalSec));
  const mm = String(Math.floor(safe / 60)).padStart(2, "0");
  const ss = String(safe % 60).padStart(2, "0");
  return `${mm}:${ss}`;
}

export function createInitialCornellNote(
  lesson: LessonSeed,
  todayLocalDate: string,
  nowIso: string = new Date().toISOString()
): CornellNote {
  return {
    id: `note-${lesson.id}`,
    lessonId: lesson.id,
    orderNo: lesson.orderNo,
    stage: lesson.stage,
    skill: lesson.skill,
    title: lesson.title,
    cueQuestions: [...lesson.defaultCornellCueQuestions],
    keyPoints: lesson.video.segments.slice(1, 3).map((seg, idx) => ({
      id: `kp-${lesson.orderNo}-${idx + 1}`,
      timestampSec: seg.startSec,
      labelMmSs: formatMmSs(seg.startSec),
      text: seg.visualHeadline,
    })),
    personalExamples: "",
    myErrors: [],
    oneSentenceSummary: "",
    tags: [lesson.skill, `chặng-${lesson.stage}`, lesson.cefr.toLowerCase()],
    reviewStage: 0,
    nextReviewDate: addDaysLocal(todayLocalDate, CORNELL_REVIEW_INTERVALS_DAYS[0]),
    updatedAt: nowIso,
  };
}

/**
 * Advances a Cornell Note along the 1 -> 3 -> 7 -> 14 -> 30 day review ladder.
 * If the learner clicks "Chưa nhớ" during Active Recall (`🙈 Tự kiểm tra`), resets next review to +1 day.
 */
export function advanceCornellNoteReview(
  note: CornellNote,
  remembered: boolean,
  todayLocalDate: string,
  nowIso: string = new Date().toISOString()
): CornellNote {
  if (!remembered) {
    return {
      ...note,
      nextReviewDate: addDaysLocal(todayLocalDate, 1),
      updatedAt: nowIso,
    };
  }
  const nextStage = Math.min(note.reviewStage + 1, CORNELL_REVIEW_INTERVALS_DAYS.length - 1);
  const deltaDays = CORNELL_REVIEW_INTERVALS_DAYS[nextStage];
  return {
    ...note,
    reviewStage: nextStage,
    nextReviewDate: addDaysLocal(todayLocalDate, deltaDays),
    updatedAt: nowIso,
  };
}

export type SrsRating = "again" | "hard" | "good" | "easy";

/**
 * Production-first SRS card scheduler (FSRS/SM-2 hybrid).
 * Per GEMINI.md §2.1: If `forgetCount >= 3`, flags `shouldOpenLessonVideo = true`
 * so the UI displays a 1-tap deep link to the lesson's Cornell Note & `▶ mm:ss` video timestamp.
 */
export function gradeSrsCard(
  card: SRSCard,
  rating: SrsRating,
  now: Date = new Date()
): {
  card: SRSCard;
  shouldOpenLessonVideo: boolean;
} {
  let { intervalDays, easeFactor, reps, forgetCount } = card;
  let dueMs = now.getTime();

  if (rating === "again") {
    reps = 0;
    intervalDays = 0;
    forgetCount += 1;
    easeFactor = Math.max(1.3, Number((easeFactor - 0.2).toFixed(2)));
    dueMs += 60 * 1000; // review again in 1 minute
  } else if (rating === "hard") {
    reps += 1;
    intervalDays = Math.max(1, Math.round((intervalDays || 1) * 1.2));
    easeFactor = Math.max(1.3, Number((easeFactor - 0.15).toFixed(2)));
    dueMs += intervalDays * 86400000;
  } else if (rating === "good") {
    reps += 1;
    intervalDays = reps === 1 ? 1 : reps === 2 ? 4 : Math.round(intervalDays * easeFactor);
    dueMs += intervalDays * 86400000;
  } else {
    // easy
    reps += 1;
    easeFactor = Number((easeFactor + 0.15).toFixed(2));
    intervalDays = reps === 1 ? 4 : Math.round(Math.max(4, intervalDays * easeFactor * 1.3));
    dueMs += intervalDays * 86400000;
  }

  return {
    card: {
      ...card,
      intervalDays,
      easeFactor,
      reps,
      forgetCount,
      dueAt: new Date(dueMs).toISOString(),
      lastReviewedAt: now.toISOString(),
    },
    shouldOpenLessonVideo: forgetCount >= 3,
  };
}

/**
 * Conflict-guarded cross-device merge (`updatedAt` Last-Write-Wins without losing items)
 * used when syncing between Windows Web and offline Android Companion APK.
 */
export function mergeTimestampedRecords<T extends { updatedAt: string }>(
  localMap: Record<string, T>,
  remoteMap: Record<string, T>
): Record<string, T> {
  const merged: Record<string, T> = { ...localMap };
  for (const [key, remoteItem] of Object.entries(remoteMap)) {
    const localItem = merged[key];
    if (!localItem || remoteItem.updatedAt > localItem.updatedAt) {
      merged[key] = remoteItem;
    }
  }
  return merged;
}

/**
 * Compiles all 1-sentence Feynman summaries + personal errors of a Stage into a Stage Handbook ("Sổ tay Chặng").
 */
export function exportStageHandbookMarkdown(stageId: number, notes: CornellNote[]): string {
  const stageNotes = notes
    .filter((n) => n.stage === stageId)
    .sort((a, b) => a.orderNo - b.orderNo);

  const lines: string[] = [
    `# Sổ Tay Tổng Hợp Chặng ${stageId} — IELTS Daily 60`,
    `> Người học: **Nguyễn Bảo Nam** · Số bài đã ghi chú: **${stageNotes.length}**`,
    "",
    "---",
    "",
    "## 1. Tóm tắt 1 câu (Feynman Summaries) theo từng buổi",
  ];

  if (stageNotes.length === 0) {
    lines.push("- *(Chưa có ghi chú nào trong chặng này.)*");
  } else {
    for (const n of stageNotes) {
      lines.push(
        `- **Buổi ${n.orderNo} (${n.skill.toUpperCase()} — ${n.title}):** ${
          n.oneSentenceSummary || "_(Chưa viết tóm tắt 1 câu)_"
        }`
      );
    }
  }

  lines.push("", "## 2. Danh sách 'Lỗi của tôi' cần tránh tuyệt đối trước kỳ thi qua chặng");
  const allErrors = stageNotes.flatMap((n) =>
    n.myErrors.map((e) => ({ orderNo: n.orderNo, ...e }))
  );

  if (allErrors.length === 0) {
    lines.push("- *(Chưa ghi nhận lỗi cá nhân nào.)*");
  } else {
    for (const err of allErrors) {
      lines.push(
        `- **[Buổi ${err.orderNo} · ${err.category}]** ~~${err.wrong}~~ → **${err.right}** _(${err.ruleVi})_`
      );
    }
  }

  return lines.join("\n");
}
