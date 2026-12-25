import { describe, expect, it } from "vitest";
import { SEEDED_LESSONS, buildFull290Roadmap } from "@/lib/curriculum/roadmap";
import { validateLessonSeed } from "@/lib/curriculum/validator";
import {
  applyMakeupCompletion,
  applyStreakFreeze,
  evaluateStreakHistory,
  getEffectiveLocalDate,
  isRestDay,
} from "@/lib/domain/streak";
import {
  buildNotificationDedupKey,
  evaluateReminderDecision,
  generateStudyCalendarIcs,
  isWithinQuietHours,
} from "@/lib/domain/reminders";
import {
  advanceCornellNoteReview,
  createInitialCornellNote,
  exportStageHandbookMarkdown,
  gradeSrsCard,
  mergeTimestampedRecords,
} from "@/lib/domain/srs";
import type { CornellNote, DailyCheckin, SRSCard, StreakState } from "@/lib/types/domain";

describe("1. Curriculum Seed Validator & 290-Lesson TIW Roadmap", () => {
  it("validates all Stage 1 JSON lesson seeds with zero rule violations", () => {
    expect(SEEDED_LESSONS.length).toBeGreaterThanOrEqual(7);
    for (const lesson of SEEDED_LESSONS) {
      const issues = validateLessonSeed(lesson);
      expect(issues, `Issues in ${lesson.id}: ${JSON.stringify(issues)}`).toEqual([]);
    }
  });

  it("rejects non-compliant lessons (>60m, >12m video, wrong CEFR, unapproved domain)", () => {
    const broken = {
      ...SEEDED_LESSONS[0],
      cefr: "B2" as const,
      estimatedMinutes: 75,
      video: { ...SEEDED_LESSONS[0].video, durationSec: 900 },
      primaryResource: {
        ...SEEDED_LESSONS[0].primaryResource,
        url: "https://random-unverified-blog.example.com/ielts",
      },
    };
    const issues = validateLessonSeed(broken);
    expect(issues.map((i) => i.field)).toEqual(
      expect.arrayContaining([
        "estimatedMinutes",
        "video.durationSec",
        "cefr",
        "primaryResource.url",
      ])
    );
  });

  it("builds exact 290 sequential lessons with Speaking #1 and Writing #2 priority in Stages 1-2", () => {
    const slots = buildFull290Roadmap();
    expect(slots).toHaveLength(290);
    expect(slots[0].orderNo).toBe(1);
    expect(slots[289].orderNo).toBe(290);

    const week1 = slots.slice(0, 6);
    expect(week1.filter((s) => s.skill === "speaking")).toHaveLength(2);
    expect(week1.filter((s) => s.skill === "writing")).toHaveLength(2);
    expect(week1.filter((s) => s.skill === "listening")).toHaveLength(1);
    expect(week1.filter((s) => s.skill === "reading")).toHaveLength(1);
  });
});

describe("2. Attendance & Streak Engine (03:00 cutoff, Sunday rest, Freeze, Android Makeup)", () => {
  const baseStreak: StreakState = {
    currentStreak: 0,
    longestStreak: 0,
    freezesLeft: 1,
    lastFreezeGrantDate: "2027-01-01",
    lastDoneDate: null,
    declaredRestDates: [],
    gentleReturnRemaining: 0,
  };

  it("applies 03:00 AM Asia/Ho_Chi_Minh day boundary accurately", () => {
    // 01:45 AM on 2027-01-12 (+07:00) = 2027-01-11T18:45:00Z -> still counts for 2027-01-11!
    const lateNight = new Date("2027-01-12T01:45:00+07:00");
    expect(getEffectiveLocalDate(lateNight, "Asia/Ho_Chi_Minh")).toBe("2027-01-11");

    // 03:10 AM on 2027-01-12 (+07:00) -> counts for 2027-01-12
    const afterCutoff = new Date("2027-01-12T03:10:00+07:00");
    expect(getEffectiveLocalDate(afterCutoff, "Asia/Ho_Chi_Minh")).toBe("2027-01-12");
  });

  it("preserves streak across Sundays and declared rest dates without breaking", () => {
    // 2027-01-02 is Saturday, 2027-01-03 is Sunday, 2027-01-04 is Monday
    expect(isRestDay("2027-01-03")).toBe(true);
    const checkins: Record<string, DailyCheckin> = {
      "2027-01-02": {
        localDate: "2027-01-02",
        status: "done",
        minutes: 60,
        sourceDevice: "windows_web",
        updatedAt: "2027-01-02T14:00:00Z",
      },
      "2027-01-04": {
        localDate: "2027-01-04",
        status: "done",
        minutes: 60,
        sourceDevice: "windows_web",
        updatedAt: "2027-01-04T14:00:00Z",
      },
    };
    const res = evaluateStreakHistory(checkins, baseStreak, "2027-01-04");
    expect(res.streak.currentStreak).toBe(2);
    expect(res.missedYesterdayDate).toBeNull();
  });

  it("recovers broken streak when completing a 20-minute Makeup session on Android APK", () => {
    // Mon Jan 4 & Tue Jan 5 done; Wed Jan 6 missed; Thu Jan 7 morning user completes Android 20' makeup
    const checkins: Record<string, DailyCheckin> = {
      "2027-01-04": {
        localDate: "2027-01-04",
        status: "done",
        minutes: 60,
        sourceDevice: "windows_web",
        updatedAt: "2027-01-04T14:00:00Z",
      },
      "2027-01-05": {
        localDate: "2027-01-05",
        status: "done",
        minutes: 60,
        sourceDevice: "windows_web",
        updatedAt: "2027-01-05T14:00:00Z",
      },
    };

    const beforeMakeup = evaluateStreakHistory(checkins, baseStreak, "2027-01-07");
    expect(beforeMakeup.streak.currentStreak).toBe(0);
    expect(beforeMakeup.missedYesterdayDate).toBe("2027-01-06");

    const afterMakeup = applyMakeupCompletion({
      checkins,
      streak: beforeMakeup.streak,
      todayLocalDate: "2027-01-07",
      sourceDevice: "android_apk",
      lessonId: "stage-1-lesson-3",
      nowIso: "2027-01-07T01:00:00Z",
    });

    expect(afterMakeup.restoredDate).toBe("2027-01-06");
    expect(afterMakeup.checkins["2027-01-06"].status).toBe("makeup");
    expect(afterMakeup.streak.currentStreak).toBe(3);
  });

  it("protects streak using 1 Streak Freeze and activates Gentle Return after >= 3 missed study days", () => {
    const checkins: Record<string, DailyCheckin> = {
      "2027-01-04": {
        localDate: "2027-01-04",
        status: "done",
        minutes: 60,
        sourceDevice: "windows_web",
        updatedAt: "2027-01-04T14:00:00Z",
      },
    };
    const frozen = applyStreakFreeze({
      checkins,
      streak: baseStreak,
      targetMissedDate: "2027-01-05",
      todayLocalDate: "2027-01-06",
      nowIso: "2027-01-06T01:00:00Z",
    });
    expect(frozen.applied).toBe(true);
    expect(frozen.streak.freezesLeft).toBe(0);
    expect(frozen.streak.currentStreak).toBe(1);

    // 3+ missed study days (Tue Jan 5, Wed Jan 6, Thu Jan 7 missed -> evaluated on Fri Jan 8)
    const threeMissed = evaluateStreakHistory(checkins, baseStreak, "2027-01-08");
    expect(threeMissed.consecutiveMissedStudyDays).toBe(3);
    expect(threeMissed.streak.gentleReturnRemaining).toBe(3);
  });
});

describe("3. Reminder & Notification Engine (Timezone, Quiet Hours, Anti-Duplicate Dedup)", () => {
  it("enforces overnight quiet hours 22:30-07:00", () => {
    expect(isWithinQuietHours("23:10")).toBe(true);
    expect(isWithinQuietHours("02:45")).toBe(true);
    expect(isWithinQuietHours("06:59")).toBe(true);
    expect(isWithinQuietHours("07:30")).toBe(false);
    expect(isWithinQuietHours("20:00")).toBe(false);
  });

  it("fires 07:30 missed-1-day reminder once and prevents duplicate between Android Alarm & Push", () => {
    const sent = new Set<string>();
    const first = evaluateReminderDecision({
      userId: "u1",
      localDate: "2027-01-07", // Thursday
      currentHHMM: "07:30",
      todayCompletedOrPartial: false,
      consecutiveMissedDays: 1,
      currentStreak: 12,
      nextLessonTitle: "Viết đoạn 80 từ About Me",
      nextLessonSkill: "writing",
      sentTodayCount: 0,
      sentDedupKeys: sent,
    });

    expect(first).not.toBeNull();
    expect(first?.kind).toBe("missed_1_day_morning");
    expect(first?.ctaHref).toBe("/makeup");
    expect(first?.bodyVi).toContain("12");

    // Record dedup key (e.g. fired by Android Local Notification)
    sent.add(buildNotificationDedupKey("u1", "2027-01-07", "missed_1_day_morning"));

    const duplicate = evaluateReminderDecision({
      userId: "u1",
      localDate: "2027-01-07",
      currentHHMM: "07:35",
      todayCompletedOrPartial: false,
      consecutiveMissedDays: 1,
      currentStreak: 12,
      nextLessonTitle: "Viết đoạn 80 từ About Me",
      nextLessonSkill: "writing",
      sentTodayCount: 1,
      sentDedupKeys: sent,
    });
    expect(duplicate).toBeNull();

    // Never fires on Sunday (2027-01-10)
    const sunday = evaluateReminderDecision({
      userId: "u1",
      localDate: "2027-01-10",
      currentHHMM: "20:00",
      todayCompletedOrPartial: false,
      consecutiveMissedDays: 0,
      currentStreak: 12,
      nextLessonTitle: "Speaking IPA",
      nextLessonSkill: "speaking",
      sentTodayCount: 0,
      sentDedupKeys: new Set(),
    });
    expect(sunday).toBeNull();

    const ics = generateStudyCalendarIcs("20:00");
    expect(ics).toContain("BYDAY=MO,TU,WE,TH,FR,SA");
  });
});

describe("4. Cornell Note 1-3-7-14-30d Review, SRS Forget>=3 Deep-Link & PC<->Android Sync", () => {
  it("steps Cornell Note review dates through 1 -> 3 -> 7 -> 14 -> 30 days", () => {
    let note: CornellNote = createInitialCornellNote(SEEDED_LESSONS[0], "2027-01-01");
    expect(note.nextReviewDate).toBe("2027-01-02"); // +1d

    note = advanceCornellNoteReview(note, true, "2027-01-02");
    expect(note.nextReviewDate).toBe("2027-01-05"); // +3d

    note = advanceCornellNoteReview(note, true, "2027-01-05");
    expect(note.nextReviewDate).toBe("2027-01-12"); // +7d

    note = advanceCornellNoteReview(note, true, "2027-01-12");
    expect(note.nextReviewDate).toBe("2027-01-26"); // +14d

    note = advanceCornellNoteReview(note, true, "2027-01-26");
    expect(note.nextReviewDate).toBe("2027-02-25"); // +30d

    // Forgetting resets to tomorrow (+1d)
    const resetNote = advanceCornellNoteReview(note, false, "2027-02-25");
    expect(resetNote.nextReviewDate).toBe("2027-02-26");
  });

  it("triggers video timestamp & Cornell deep-link when SRS card is forgotten >= 3 times", () => {
    let card: SRSCard = {
      id: "c1",
      lessonId: "stage-1-lesson-7",
      lessonOrderNo: 7,
      cardType: "pronunciation",
      frontVi: "anh trai",
      backEn: "brother",
      ipa: "/ˈbrʌðə/",
      exampleEn: "My brother is thirty.",
      videoTimestampSec: 250,
      intervalDays: 1,
      easeFactor: 2.5,
      reps: 1,
      forgetCount: 0,
      dueAt: "2027-01-01T00:00:00Z",
    };

    expect(gradeSrsCard(card, "again").shouldOpenLessonVideo).toBe(false);
    card = gradeSrsCard(card, "again").card;
    card = gradeSrsCard(card, "again").card;
    const third = gradeSrsCard(card, "again");
    expect(third.card.forgetCount).toBe(3);
    expect(third.shouldOpenLessonVideo).toBe(true);
  });

  it("merges Windows PC and Android offline records deterministically via updatedAt guard", () => {
    const pcNotes = {
      l1: { id: "l1", text: "Old PC draft", updatedAt: "2027-01-10T13:00:00Z" },
      l2: { id: "l2", text: "Newer PC summary", updatedAt: "2027-01-10T15:00:00Z" },
    };
    const androidNotes = {
      l1: { id: "l1", text: "Android attached notebook photo", updatedAt: "2027-01-10T14:00:00Z" },
      l2: { id: "l2", text: "Stale Android copy", updatedAt: "2027-01-10T12:00:00Z" },
      l3: { id: "l3", text: "Created on Android", updatedAt: "2027-01-10T14:30:00Z" },
    };

    const merged = mergeTimestampedRecords(pcNotes, androidNotes);
    expect(merged.l1.text).toBe("Android attached notebook photo");
    expect(merged.l2.text).toBe("Newer PC summary");
    expect(merged.l3.text).toBe("Created on Android");

    const note = {
      ...createInitialCornellNote(SEEDED_LESSONS[0], "2027-01-01"),
      oneSentenceSummary: "Căng miệng cho /iː/ và thả lỏng cho /ɪ/.",
    };
    const md = exportStageHandbookMarkdown(1, [note]);
    expect(md).toContain("Căng miệng cho /iː/");
  });
});
