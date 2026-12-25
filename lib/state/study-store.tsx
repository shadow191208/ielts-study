"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createClient as createSupabaseBrowserClient } from "@/utils/supabase/client";
import { SEEDED_LESSONS, getLessonByOrder } from "@/lib/curriculum/roadmap";
import {
  addDaysLocal,
  applyMakeupCompletion,
  applyStreakFreeze,
  evaluateStreakHistory,
  getEffectiveLocalDate,
} from "@/lib/domain/streak";
import {
  advanceCornellNoteReview,
  createInitialCornellNote,
  formatMmSs,
  gradeSrsCard,
  mergeTimestampedRecords,
  type SrsRating,
} from "@/lib/domain/srs";
import {
  DEFAULT_REMINDER_CONFIG,
  type ReminderConfig,
} from "@/lib/domain/reminders";
import {
  loadOfflineSnapshot,
  saveOfflineSnapshot,
} from "@/lib/android/capacitor-bridge";
import type {
  AIGradingError,
  CornellNote,
  DailyCheckin,
  DeviceSurface,
  ErrorCategory,
  LearnerProfile,
  PersonalErrorItem,
  SRSCard,
  Skill,
  StreakState,
} from "@/lib/types/domain";

export interface ErrorLogEntry {
  id: string;
  lessonOrderNo: number;
  skill: Skill;
  category: ErrorCategory;
  wrong: string;
  corrected: string;
  explanationVi: string;
  occurrences: number;
  resolved: boolean;
  updatedAt: string;
}

export interface LiveMicBroadcastPayload {
  id: string;
  lessonId: string;
  sentenceIndex: number;
  targetSentence: string;
  spokenTranscript: string;
  pronunciationScore: number;
  encouragement: string;
  topErrors: AIGradingError[];
  sentAt: string;
}

interface PersistedAppState {
  profile: LearnerProfile;
  checkins: Record<string, DailyCheckin>;
  streak: StreakState;
  notes: Record<string, CornellNote>;
  srsCards: SRSCard[];
  errorLog: ErrorLogEntry[];
  reminderConfig: ReminderConfig;
  syncRoomCode: string;
  darkMode: boolean;
}

const STORAGE_KEY = "ielts_daily_60_state_v1";

function buildInitialState(todayLocal: string): PersistedAppState {
  const lesson1 = SEEDED_LESSONS[0];
  const initialCards: SRSCard[] = SEEDED_LESSONS.slice(0, 4).flatMap((ls, lIdx) =>
    ls.srsSeedCards.map((c, cIdx) => ({
      id: `srs-${ls.orderNo}-${cIdx + 1}`,
      lessonId: ls.id,
      lessonOrderNo: ls.orderNo,
      cardType: c.cardType,
      frontVi: c.frontVi,
      backEn: c.backEn,
      ipa: c.ipa,
      exampleEn: c.exampleEn,
      videoTimestampSec: c.videoTimestampSec,
      intervalDays: 0,
      easeFactor: 2.5,
      reps: 0,
      forgetCount: lIdx === 0 && cIdx === 0 ? 2 : 0,
      dueAt: new Date(Date.now() - 3600 * 1000).toISOString(),
    }))
  );

  const note1 = createInitialCornellNote(lesson1, todayLocal);

  return {
    profile: {
      id: "bao-nam-local",
      fullName: "Nguyễn Bảo Nam",
      entryDate: "2026-12-25",
      currentCefr: "A1",
      targetBand: 6.0,
      currentStage: 1,
      currentLessonOrder: 1,
      timezone: "Asia/Ho_Chi_Minh",
      studyTime: "20:00",
      scores: {
        overall: 2.0,
        listening: 2.5,
        reading: 3.0,
        writing: 2.0,
        speaking: 1.0,
        details: {
          listeningRaw: "5/30",
          readingRaw: "6/27",
          writingCriteria: { TR: 2.0, CC: 2.0, LR: 2.0, GRA: 2.0 },
          speakingCriteria: { FC: 1.0, LR: 1.0, GRA: 1.0, PR: 1.0 },
        },
      },
    },
    checkins: {},
    streak: {
      currentStreak: 0,
      longestStreak: 0,
      freezesLeft: 1,
      lastFreezeGrantDate: todayLocal,
      lastDoneDate: null,
      declaredRestDates: [],
      gentleReturnRemaining: 0,
    },
    notes: {
      [lesson1.id]: note1,
    },
    srsCards: initialCards,
    errorLog: [
      {
        id: "err-seed-1",
        lessonOrderNo: 1,
        skill: "speaking",
        category: "pronunciation",
        wrong: "She drink green tea (nuốt âm cuối -s)",
        corrected: "She drinks green tea (/drɪŋks/)",
        explanationVi: "Động từ ngôi 3 số ít cần bật rõ âm xì /-s/ cuối từ.",
        occurrences: 3,
        resolved: false,
        updatedAt: new Date().toISOString(),
      },
      {
        id: "err-seed-2",
        lessonOrderNo: 2,
        skill: "writing",
        category: "grammar",
        wrong: "My mother is teacher",
        corrected: "My mother is a teacher",
        explanationVi: "Luôn đặt mạo từ a/an trước danh từ nghề nghiệp số ít.",
        occurrences: 2,
        resolved: false,
        updatedAt: new Date().toISOString(),
      },
    ],
    reminderConfig: DEFAULT_REMINDER_CONFIG,
    syncRoomCode: "BAONAM60",
    darkMode: false,
  };
}

interface StudyStoreContextValue extends PersistedAppState {
  hydrated: boolean;
  todayLocalDate: string;
  missedYesterdayDate: string | null;
  consecutiveMissedDays: number;
  peerDeviceConnected: boolean;
  supabaseRealtimeStatus: "connecting" | "connected" | "offline";
  authUserEmail: string | null;
  latestLiveMicEvent: LiveMicBroadcastPayload | null;
  toggleDarkMode: () => void;
  setSyncRoomCode: (code: string) => void;
  updateReminderConfig: (patch: Partial<ReminderConfig>) => void;
  declareRestDate: (yyyyMmDd: string) => void;
  useFreezeForMissedYesterday: () => boolean;
  markVideoPartialCheckin: (lessonId: string, device?: DeviceSurface) => void;
  completeMainLesson: (params: {
    lessonId: string;
    orderNo: number;
    oneSentenceSummary: string;
    minutesSpent?: number;
    device?: DeviceSurface;
  }) => void;
  completeMakeup20Min: (device?: DeviceSurface) => string;
  simulateMissedYesterdayForDemo: () => void;
  ensureCornellNote: (orderNo: number) => CornellNote;
  addVideoTimestampNote: (orderNo: number, timestampSec: number, text: string) => void;
  updateCornellNote: (lessonId: string, patch: Partial<CornellNote>) => void;
  reviewCornellNote: (lessonId: string, remembered: boolean) => void;
  recordErrorsAndCards: (params: {
    lessonId: string;
    orderNo: number;
    skill: Skill;
    errors: AIGradingError[];
  }) => void;
  addCustomSrsCard: (params: {
    lessonId: string;
    lessonOrderNo: number;
    frontVi: string;
    backEn: string;
    ipa: string;
    exampleEn: string;
    videoTimestampSec?: number;
    cardType?: SRSCard["cardType"];
  }) => void;
  reviewSrsCard: (cardId: string, rating: SrsRating) => { shouldOpenLessonVideo: boolean };
  resolveErrorEntry: (errorId: string) => void;
  broadcastLiveMicResult: (payload: Omit<LiveMicBroadcastPayload, "id" | "sentAt">) => void;
  signInWithOtpEmail: (email: string) => Promise<{ ok: boolean; messageVi: string }>;
  signOutSupabase: () => Promise<void>;
}

const StudyStoreContext = createContext<StudyStoreContextValue | null>(null);

export function StudyStoreProvider({ children }: { children: React.ReactNode }) {
  const todayLocalDate = useMemo(() => getEffectiveLocalDate(new Date(), "Asia/Ho_Chi_Minh"), []);
  const [state, setState] = useState<PersistedAppState>(() => buildInitialState(todayLocalDate));
  const [hydrated, setHydrated] = useState(false);
  const [peerDeviceConnected, setPeerDeviceConnected] = useState(false);
  const [supabaseRealtimeStatus, setSupabaseRealtimeStatus] = useState<
    "connecting" | "connected" | "offline"
  >("connecting");
  const [authUserEmail, setAuthUserEmail] = useState<string | null>(null);
  const [latestLiveMicEvent, setLatestLiveMicEvent] = useState<LiveMicBroadcastPayload | null>(
    null
  );

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const channelRef = useRef<any>(null);

  // 1. Hydrate from Capacitor Preferences / LocalStorage
  useEffect(() => {
    let active = true;
    loadOfflineSnapshot<PersistedAppState>(STORAGE_KEY).then((saved) => {
      if (!active) return;
      if (saved && saved.profile) {
        setState((prev) => ({
          ...prev,
          ...saved,
          notes: mergeTimestampedRecords(prev.notes, saved.notes || {}),
          checkins: mergeTimestampedRecords(prev.checkins, saved.checkins || {}),
        }));
      }
      setHydrated(true);
    });
    return () => {
      active = false;
    };
  }, []);

  // 2. Persist every state change offline-first & sync dark mode class
  useEffect(() => {
    if (!hydrated) return;
    saveOfflineSnapshot(STORAGE_KEY, state);
    if (typeof document !== "undefined") {
      document.documentElement.classList.toggle("dark", state.darkMode);
    }
  }, [state, hydrated]);

  // 3. Connect Supabase Auth + Realtime Channel (Windows Web <-> Android APK instant bridge!)
  useEffect(() => {
    if (!hydrated) return;
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    if (!url || !key) {
      setSupabaseRealtimeStatus("offline");
      return;
    }

    const supabase = createSupabaseBrowserClient();

    supabase.auth.getUser().then(({ data }) => {
      if (data?.user?.email) {
        setAuthUserEmail(data.user.email);
      }
    });

    const roomName = `ielts-daily60-${state.syncRoomCode.toUpperCase()}`;
    const channel = supabase.channel(roomName, {
      config: {
        presence: { key: typeof window !== "undefined" ? window.navigator.userAgent : "client" },
        broadcast: { self: false },
      },
    });

    channel
      .on("presence", { event: "sync" }, () => {
        const presenceState = channel.presenceState();
        const clientCount = Object.keys(presenceState).length;
        setPeerDeviceConnected(clientCount >= 2);
      })
      .on("broadcast", { event: "state_patch" }, ({ payload }) => {
        if (!payload) return;
        setState((prev) => ({
          ...prev,
          checkins: payload.checkins
            ? mergeTimestampedRecords(prev.checkins, payload.checkins)
            : prev.checkins,
          notes: payload.notes
            ? mergeTimestampedRecords(prev.notes, payload.notes)
            : prev.notes,
          currentLessonOrder: payload.currentLessonOrder ?? prev.profile.currentLessonOrder,
          profile: payload.currentLessonOrder
            ? {
                ...prev.profile,
                currentLessonOrder: Math.max(
                  prev.profile.currentLessonOrder,
                  payload.currentLessonOrder
                ),
              }
            : prev.profile,
        }));
      })
      .on("broadcast", { event: "live_mic" }, ({ payload }) => {
        if (payload) {
          setLatestLiveMicEvent(payload as LiveMicBroadcastPayload);
        }
      })
      .subscribe(async (status) => {
        if (status === "SUBSCRIBED") {
          setSupabaseRealtimeStatus("connected");
          await channel.track({ online_at: new Date().toISOString() });
        } else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
          setSupabaseRealtimeStatus("offline");
        }
      });

    channelRef.current = channel;
    return () => {
      supabase.removeChannel(channel);
      channelRef.current = null;
    };
  }, [hydrated, state.syncRoomCode]);

  const broadcastStatePatch = useCallback(
    (patch: {
      checkins?: Record<string, DailyCheckin>;
      notes?: Record<string, CornellNote>;
      currentLessonOrder?: number;
    }) => {
      if (channelRef.current && supabaseRealtimeStatus === "connected") {
        channelRef.current.send({
          type: "broadcast",
          event: "state_patch",
          payload: patch,
        });
      }
    },
    [supabaseRealtimeStatus]
  );

  // Evaluate live streak & missed-day state
  const streakEval = useMemo(
    () => evaluateStreakHistory(state.checkins, state.streak, todayLocalDate),
    [state.checkins, state.streak, todayLocalDate]
  );

  const toggleDarkMode = useCallback(() => {
    setState((prev) => ({ ...prev, darkMode: !prev.darkMode }));
  }, []);

  const setSyncRoomCode = useCallback((code: string) => {
    const clean = code.trim().toUpperCase().replace(/[^A-Z0-9]/g, "") || "BAONAM60";
    setState((prev) => ({ ...prev, syncRoomCode: clean }));
  }, []);

  const updateReminderConfig = useCallback((patch: Partial<ReminderConfig>) => {
    setState((prev) => ({
      ...prev,
      reminderConfig: { ...prev.reminderConfig, ...patch },
      profile: patch.studyTime
        ? { ...prev.profile, studyTime: patch.studyTime }
        : prev.profile,
    }));
  }, []);

  const declareRestDate = useCallback((yyyyMmDd: string) => {
    setState((prev) => {
      const exists = prev.streak.declaredRestDates.includes(yyyyMmDd);
      const declaredRestDates = exists
        ? prev.streak.declaredRestDates.filter((d) => d !== yyyyMmDd)
        : [...prev.streak.declaredRestDates, yyyyMmDd];
      return {
        ...prev,
        streak: { ...prev.streak, declaredRestDates },
      };
    });
  }, []);

  const useFreezeForMissedYesterday = useCallback((): boolean => {
    if (!streakEval.missedYesterdayDate) return false;
    const res = applyStreakFreeze({
      checkins: state.checkins,
      streak: streakEval.streak,
      targetMissedDate: streakEval.missedYesterdayDate,
      todayLocalDate,
      nowIso: new Date().toISOString(),
    });
    if (!res.applied) return false;
    setState((prev) => ({
      ...prev,
      checkins: res.checkins,
      streak: res.streak,
    }));
    broadcastStatePatch({ checkins: res.checkins });
    return true;
  }, [streakEval, state.checkins, todayLocalDate, broadcastStatePatch]);

  const markVideoPartialCheckin = useCallback(
    (lessonId: string, device: DeviceSurface = "windows_web") => {
      setState((prev) => {
        const existing = prev.checkins[todayLocalDate];
        if (existing?.status === "done" || existing?.status === "makeup") return prev;
        const nextCheckins: Record<string, DailyCheckin> = {
          ...prev.checkins,
          [todayLocalDate]: {
            localDate: todayLocalDate,
            status: "partial",
            minutes: Math.max(existing?.minutes ?? 0, 12),
            lessonId,
            sourceDevice: device,
            updatedAt: new Date().toISOString(),
          },
        };
        broadcastStatePatch({ checkins: nextCheckins });
        return { ...prev, checkins: nextCheckins };
      });
    },
    [todayLocalDate, broadcastStatePatch]
  );

  const completeMainLesson = useCallback(
    (params: {
      lessonId: string;
      orderNo: number;
      oneSentenceSummary: string;
      minutesSpent?: number;
      device?: DeviceSurface;
    }) => {
      const nowIso = new Date().toISOString();
      const lesson = getLessonByOrder(params.orderNo);

      setState((prev) => {
        const existingNote =
          prev.notes[params.lessonId] ?? createInitialCornellNote(lesson, todayLocalDate, nowIso);
        const updatedNote: CornellNote = {
          ...existingNote,
          oneSentenceSummary: params.oneSentenceSummary.trim(),
          nextReviewDate: addDaysLocal(todayLocalDate, 1),
          updatedAt: nowIso,
        };
        const nextNotes = { ...prev.notes, [params.lessonId]: updatedNote };

        const nextCheckins: Record<string, DailyCheckin> = {
          ...prev.checkins,
          [todayLocalDate]: {
            localDate: todayLocalDate,
            status: "done",
            minutes: params.minutesSpent ?? 60,
            lessonId: params.lessonId,
            sourceDevice: params.device ?? "windows_web",
            updatedAt: nowIso,
          },
        };

        const evalAfter = evaluateStreakHistory(nextCheckins, prev.streak, todayLocalDate);
        const nextOrder = Math.min(
          290,
          Math.max(prev.profile.currentLessonOrder, params.orderNo + 1)
        );
        const nextStage =
          nextOrder <= 54
            ? 1
            : nextOrder <= 110
              ? 2
              : nextOrder <= 166
                ? 3
                : nextOrder <= 226
                  ? 4
                  : 5;

        // Ensure lesson's SRS seed cards exist in user's deck
        const existingCardKeys = new Set(prev.srsCards.map((c) => `${c.lessonId}:${c.backEn}`));
        const newCards: SRSCard[] = lesson.srsSeedCards
          .filter((c) => !existingCardKeys.has(`${lesson.id}:${c.backEn}`))
          .map((c, idx) => ({
            id: `srs-${lesson.orderNo}-auto-${idx}-${Date.now()}`,
            lessonId: lesson.id,
            lessonOrderNo: lesson.orderNo,
            cardType: c.cardType,
            frontVi: c.frontVi,
            backEn: c.backEn,
            ipa: c.ipa,
            exampleEn: c.exampleEn,
            videoTimestampSec: c.videoTimestampSec,
            intervalDays: 1,
            easeFactor: 2.5,
            reps: 0,
            forgetCount: 0,
            dueAt: new Date().toISOString(),
          }));

        broadcastStatePatch({
          checkins: nextCheckins,
          notes: nextNotes,
          currentLessonOrder: nextOrder,
        });

        return {
          ...prev,
          checkins: nextCheckins,
          streak: {
            ...evalAfter.streak,
            gentleReturnRemaining: Math.max(0, evalAfter.streak.gentleReturnRemaining - 1),
          },
          notes: nextNotes,
          srsCards: [...prev.srsCards, ...newCards],
          profile: {
            ...prev.profile,
            currentLessonOrder: nextOrder,
            currentStage: nextStage,
          },
        };
      });
    },
    [todayLocalDate, broadcastStatePatch]
  );

  const completeMakeup20Min = useCallback(
    (device: DeviceSurface = "android_apk"): string => {
      const nowIso = new Date().toISOString();
      const currentLesson = getLessonByOrder(state.profile.currentLessonOrder);
      const res = applyMakeupCompletion({
        checkins: state.checkins,
        streak: streakEval.streak,
        todayLocalDate,
        sourceDevice: device,
        lessonId: currentLesson.id,
        nowIso,
      });
      setState((prev) => ({
        ...prev,
        checkins: res.checkins,
        streak: res.streak,
      }));
      broadcastStatePatch({ checkins: res.checkins });
      return res.restoredDate;
    },
    [state.profile.currentLessonOrder, state.checkins, streakEval.streak, todayLocalDate, broadcastStatePatch]
  );

  const simulateMissedYesterdayForDemo = useCallback(() => {
    const nowIso = new Date().toISOString();
    const twoDaysAgo = addDaysLocal(todayLocalDate, -2);
    const threeDaysAgo = addDaysLocal(todayLocalDate, -3);
    const yesterday = addDaysLocal(todayLocalDate, -1);
    setState((prev) => {
      const nextCheckins: Record<string, DailyCheckin> = {
        ...prev.checkins,
        [threeDaysAgo]: {
          localDate: threeDaysAgo,
          status: "done",
          minutes: 60,
          lessonId: "stage-1-lesson-1",
          sourceDevice: "windows_web",
          updatedAt: nowIso,
        },
        [twoDaysAgo]: {
          localDate: twoDaysAgo,
          status: "done",
          minutes: 60,
          lessonId: "stage-1-lesson-2",
          sourceDevice: "windows_web",
          updatedAt: nowIso,
        },
        [yesterday]: {
          localDate: yesterday,
          status: "missed",
          minutes: 0,
          sourceDevice: "windows_web",
          updatedAt: nowIso,
        },
      };
      return { ...prev, checkins: nextCheckins };
    });
  }, [todayLocalDate]);

  const ensureCornellNote = useCallback(
    (orderNo: number): CornellNote => {
      const lesson = getLessonByOrder(orderNo);
      const existing = state.notes[lesson.id];
      if (existing) return existing;
      const created = createInitialCornellNote(lesson, todayLocalDate);
      setState((prev) => ({
        ...prev,
        notes: { ...prev.notes, [lesson.id]: created },
      }));
      return created;
    },
    [state.notes, todayLocalDate]
  );

  const addVideoTimestampNote = useCallback(
    (orderNo: number, timestampSec: number, text: string) => {
      const clean = text.trim();
      if (!clean) return;
      const lesson = getLessonByOrder(orderNo);
      const nowIso = new Date().toISOString();
      setState((prev) => {
        const base =
          prev.notes[lesson.id] ?? createInitialCornellNote(lesson, todayLocalDate, nowIso);
        const kp = {
          id: `kp-${Date.now()}`,
          timestampSec: Math.floor(timestampSec),
          labelMmSs: formatMmSs(timestampSec),
          text: clean,
        };
        const updated: CornellNote = {
          ...base,
          keyPoints: [...base.keyPoints, kp],
          updatedAt: nowIso,
        };
        const nextNotes = { ...prev.notes, [lesson.id]: updated };
        broadcastStatePatch({ notes: nextNotes });
        return { ...prev, notes: nextNotes };
      });
    },
    [todayLocalDate, broadcastStatePatch]
  );

  const updateCornellNote = useCallback(
    (lessonId: string, patch: Partial<CornellNote>) => {
      const nowIso = new Date().toISOString();
      setState((prev) => {
        const existing = prev.notes[lessonId];
        if (!existing) return prev;
        const updated: CornellNote = { ...existing, ...patch, updatedAt: nowIso };
        const nextNotes = { ...prev.notes, [lessonId]: updated };
        broadcastStatePatch({ notes: nextNotes });
        return { ...prev, notes: nextNotes };
      });
    },
    [broadcastStatePatch]
  );

  const reviewCornellNote = useCallback(
    (lessonId: string, remembered: boolean) => {
      setState((prev) => {
        const existing = prev.notes[lessonId];
        if (!existing) return prev;
        const updated = advanceCornellNoteReview(existing, remembered, todayLocalDate);
        const nextNotes = { ...prev.notes, [lessonId]: updated };
        broadcastStatePatch({ notes: nextNotes });
        return { ...prev, notes: nextNotes };
      });
    },
    [todayLocalDate, broadcastStatePatch]
  );

  const recordErrorsAndCards = useCallback(
    (params: {
      lessonId: string;
      orderNo: number;
      skill: Skill;
      errors: AIGradingError[];
    }) => {
      if (params.errors.length === 0) return;
      const nowIso = new Date().toISOString();
      const lesson = getLessonByOrder(params.orderNo);

      setState((prev) => {
        const nextErrors = [...prev.errorLog];
        const personalErrs: PersonalErrorItem[] = [];
        const newCards: SRSCard[] = [];

        for (const err of params.errors) {
          personalErrs.push({
            id: `pe-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            wrong: err.wrong,
            right: err.corrected,
            category: err.category,
            ruleVi: err.explanation_vi,
          });

          const foundIdx = nextErrors.findIndex(
            (e) => e.wrong.toLowerCase() === err.wrong.toLowerCase()
          );
          if (foundIdx >= 0) {
            nextErrors[foundIdx] = {
              ...nextErrors[foundIdx],
              occurrences: nextErrors[foundIdx].occurrences + 1,
              resolved: false,
              updatedAt: nowIso,
            };
          } else {
            nextErrors.unshift({
              id: `err-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              lessonOrderNo: params.orderNo,
              skill: params.skill,
              category: err.category,
              wrong: err.wrong,
              corrected: err.corrected,
              explanationVi: err.explanation_vi,
              occurrences: 1,
              resolved: false,
              updatedAt: nowIso,
            });
          }

          newCards.push({
            id: `srs-err-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            lessonId: params.lessonId,
            lessonOrderNo: params.orderNo,
            cardType: err.category === "pronunciation" ? "pronunciation" : "grammar",
            frontVi: `Sửa lỗi của tôi: "${err.wrong}"`,
            backEn: err.corrected,
            ipa: "",
            exampleEn: err.explanation_vi,
            videoTimestampSec: 180,
            intervalDays: 0,
            easeFactor: 2.5,
            reps: 0,
            forgetCount: 0,
            dueAt: nowIso,
          });
        }

        const baseNote =
          prev.notes[params.lessonId] ?? createInitialCornellNote(lesson, todayLocalDate, nowIso);
        const existingWrongSet = new Set(baseNote.myErrors.map((e) => e.wrong.toLowerCase()));
        const mergedMyErrors = [
          ...baseNote.myErrors,
          ...personalErrs.filter((e) => !existingWrongSet.has(e.wrong.toLowerCase())),
        ];
        const nextNotes = {
          ...prev.notes,
          [params.lessonId]: {
            ...baseNote,
            myErrors: mergedMyErrors,
            updatedAt: nowIso,
          },
        };
        broadcastStatePatch({ notes: nextNotes });

        return {
          ...prev,
          errorLog: nextErrors,
          notes: nextNotes,
          srsCards: [...newCards, ...prev.srsCards],
        };
      });
    },
    [todayLocalDate, broadcastStatePatch]
  );

  const addCustomSrsCard = useCallback(
    (params: {
      lessonId: string;
      lessonOrderNo: number;
      frontVi: string;
      backEn: string;
      ipa: string;
      exampleEn: string;
      videoTimestampSec?: number;
      cardType?: SRSCard["cardType"];
    }) => {
      setState((prev) => ({
        ...prev,
        srsCards: [
          {
            id: `srs-custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            lessonId: params.lessonId,
            lessonOrderNo: params.lessonOrderNo,
            cardType: params.cardType ?? "vocab",
            frontVi: params.frontVi,
            backEn: params.backEn,
            ipa: params.ipa,
            exampleEn: params.exampleEn,
            videoTimestampSec: params.videoTimestampSec ?? 0,
            intervalDays: 0,
            easeFactor: 2.5,
            reps: 0,
            forgetCount: 0,
            dueAt: new Date().toISOString(),
          },
          ...prev.srsCards,
        ],
      }));
    },
    []
  );

  const reviewSrsCard = useCallback(
    (cardId: string, rating: SrsRating): { shouldOpenLessonVideo: boolean } => {
      let flag = false;
      setState((prev) => {
        const nextCards = prev.srsCards.map((c) => {
          if (c.id !== cardId) return c;
          const res = gradeSrsCard(c, rating, new Date());
          flag = res.shouldOpenLessonVideo;
          return res.card;
        });
        return { ...prev, srsCards: nextCards };
      });
      return { shouldOpenLessonVideo: flag };
    },
    []
  );

  const resolveErrorEntry = useCallback((errorId: string) => {
    setState((prev) => ({
      ...prev,
      errorLog: prev.errorLog.map((e) =>
        e.id === errorId ? { ...e, resolved: !e.resolved, updatedAt: new Date().toISOString() } : e
      ),
    }));
  }, []);

  const broadcastLiveMicResult = useCallback(
    (payload: Omit<LiveMicBroadcastPayload, "id" | "sentAt">) => {
      const full: LiveMicBroadcastPayload = {
        ...payload,
        id: `mic-${Date.now()}`,
        sentAt: new Date().toISOString(),
      };
      setLatestLiveMicEvent(full);
      if (channelRef.current && supabaseRealtimeStatus === "connected") {
        channelRef.current.send({
          type: "broadcast",
          event: "live_mic",
          payload: full,
        });
      }
    },
    [supabaseRealtimeStatus]
  );

  const signInWithOtpEmail = useCallback(async (email: string) => {
    try {
      const supabase = createSupabaseBrowserClient();
      const { error } = await supabase.auth.signInWithOtp({
        email: email.trim(),
        options: {
          emailRedirectTo: typeof window !== "undefined" ? window.location.origin : undefined,
        },
      });
      if (error) {
        return { ok: false, messageVi: `Lỗi gửi link đăng nhập: ${error.message}` };
      }
      return {
        ok: true,
        messageVi:
          "Đã gửi Magic Link đăng nhập vào email của bạn! Bấm link trên cả Windows và Android để đồng bộ tài khoản.",
      };
    } catch {
      return { ok: false, messageVi: "Chưa kết nối được Supabase Auth." };
    }
  }, []);

  const signOutSupabase = useCallback(async () => {
    const supabase = createSupabaseBrowserClient();
    await supabase.auth.signOut();
    setAuthUserEmail(null);
  }, []);

  const value: StudyStoreContextValue = {
    ...state,
    streak: streakEval.streak,
    hydrated,
    todayLocalDate,
    missedYesterdayDate: streakEval.missedYesterdayDate,
    consecutiveMissedDays: streakEval.consecutiveMissedStudyDays,
    peerDeviceConnected,
    supabaseRealtimeStatus,
    authUserEmail,
    latestLiveMicEvent,
    toggleDarkMode,
    setSyncRoomCode,
    updateReminderConfig,
    declareRestDate,
    useFreezeForMissedYesterday,
    markVideoPartialCheckin,
    completeMainLesson,
    completeMakeup20Min,
    simulateMissedYesterdayForDemo,
    ensureCornellNote,
    addVideoTimestampNote,
    updateCornellNote,
    reviewCornellNote,
    recordErrorsAndCards,
    addCustomSrsCard,
    reviewSrsCard,
    resolveErrorEntry,
    broadcastLiveMicResult,
    signInWithOtpEmail,
    signOutSupabase,
  };

  return <StudyStoreContext.Provider value={value}>{children}</StudyStoreContext.Provider>;
}

export function useStudyStore() {
  const ctx = useContext(StudyStoreContext);
  if (!ctx) {
    throw new Error("useStudyStore must be used inside StudyStoreProvider");
  }
  return ctx;
}
