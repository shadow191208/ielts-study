import type { CEFRLevel, LessonSeed } from "@/lib/types/domain";

export const WHITELISTED_DOMAINS = [
  // Tier 1
  "ielts.org",
  "www.ielts.org",
  "takeielts.britishcouncil.org",
  "ielts.idp.com",
  "idp.com",
  "www.idp.com",
  "cambridgeenglish.org",
  "www.cambridgeenglish.org",
  // Tier 2
  "bbc.co.uk",
  "www.bbc.co.uk",
  "learnenglish.britishcouncil.org",
  "dictionary.cambridge.org",
  "oxfordlearnersdictionaries.com",
  "www.oxfordlearnersdictionaries.com",
  "test-english.com",
  "www.test-english.com",
  "dailydictation.com",
  "www.dailydictation.com",
  "edx.org",
  "www.edx.org",
  "youglish.com",
  // Tier 3
  "ieltsliz.com",
  "ielts-simon.com",
  "theieltsworkshop.com",
  "onthiielts.com.vn",
  // Tier 4
  "study4.com",
  "mini-ielts.com",
  "ieltsonlinetests.com",
];

const ALLOWED_CEFR_BY_STAGE: Record<1 | 2 | 3 | 4 | 5, CEFRLevel[]> = {
  1: ["A1", "A2"],
  2: ["A2", "B1"],
  3: ["B1"],
  4: ["B1", "B2"],
  5: ["B2"],
};

export interface ValidationIssue {
  lessonId: string;
  field: string;
  message: string;
}

export function validateLessonSeed(lesson: LessonSeed): ValidationIssue[] {
  const issues: ValidationIssue[] = [];

  // 1. Total duration <= 60 minutes (GEMINI.md §1 & §7)
  const sumSteps =
    lesson.stepDurations.warmup +
    lesson.stepDurations.video +
    lesson.stepDurations.quiz +
    lesson.stepDurations.guided +
    lesson.stepDurations.output +
    lesson.stepDurations.feedback +
    lesson.stepDurations.exit;

  if (lesson.estimatedMinutes > 60 || sumSteps > 60) {
    issues.push({
      lessonId: lesson.id,
      field: "estimatedMinutes",
      message: `Tổng thời lượng vượt 60 phút (estimated=${lesson.estimatedMinutes}, sum=${sumSteps}).`,
    });
  }

  // 2. Video strictly 8-12 minutes (480..720 sec), approvedAt present, >= 2 checkpoints
  if (lesson.video.durationSec < 480 || lesson.video.durationSec > 720) {
    issues.push({
      lessonId: lesson.id,
      field: "video.durationSec",
      message: `Video phải dài 8:00–12:00 (480–720s), hiện tại: ${lesson.video.durationSec}s.`,
    });
  }
  if (!lesson.video.approvedAt) {
    issues.push({
      lessonId: lesson.id,
      field: "video.approvedAt",
      message: "Video chưa có approvedAt nên chưa được phép mở khóa.",
    });
  }
  if (lesson.video.checkpoints.length < 2) {
    issues.push({
      lessonId: lesson.id,
      field: "video.checkpoints",
      message: "Video phải có ít nhất 2 câu hỏi checkpoint theo timestamp.",
    });
  }
  if (lesson.stage <= 2 && (!lesson.video.captionsLang.includes("vi") || !lesson.video.captionsLang.includes("en"))) {
    issues.push({
      lessonId: lesson.id,
      field: "video.captionsLang",
      message: "Video Chặng 1–2 bắt buộc có phụ đề song ngữ Việt + Anh.",
    });
  }

  // 3. CEFR matches stage (never put B2 into Stage 1!)
  if (!ALLOWED_CEFR_BY_STAGE[lesson.stage].includes(lesson.cefr)) {
    issues.push({
      lessonId: lesson.id,
      field: "cefr",
      message: `CEFR ${lesson.cefr} không khớp Chặng ${lesson.stage}.`,
    });
  }

  // 4. Must have >= 1 concrete output product
  const out = lesson.outputTask;
  const hasOutput =
    (out.type === "speaking_sentences" && (out.speakingSentences?.length ?? 0) >= 3) ||
    (out.type === "writing_paragraph" && Boolean(out.writingPromptVi)) ||
    (out.type === "listening_dictation" && (out.dictationSentences?.length ?? 0) >= 3) ||
    (out.type === "reading_passage" && (out.readingPassage?.questions.length ?? 0) >= 2);
  if (!hasOutput) {
    issues.push({
      lessonId: lesson.id,
      field: "outputTask",
      message: "Mỗi buổi học bắt buộc có ít nhất 1 sản phẩm đầu ra cụ thể.",
    });
  }

  // 5. Whitelisted primary resource with URL + tier 1..4
  try {
    const parsed = new URL(lesson.primaryResource.url);
    if (!WHITELISTED_DOMAINS.includes(parsed.hostname)) {
      issues.push({
        lessonId: lesson.id,
        field: "primaryResource.url",
        message: `Tên miền ${parsed.hostname} chưa nằm trong whitelist GEMINI.md §3.1.`,
      });
    }
  } catch {
    issues.push({
      lessonId: lesson.id,
      field: "primaryResource.url",
      message: "URL nguồn tài liệu không hợp lệ.",
    });
  }

  return issues;
}
