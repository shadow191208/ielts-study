export type Skill = "speaking" | "writing" | "listening" | "reading";

export type CEFRLevel = "A1" | "A2" | "B1" | "B2";

export type CheckinStatus = "done" | "partial" | "makeup" | "missed" | "rest";

export type ErrorCategory =
  | "vocab"
  | "grammar"
  | "pronunciation"
  | "linking"
  | "paraphrase_trap"
  | "spelling"
  | "time";

export type DeviceSurface = "windows_web" | "android_apk";

export interface LearnerProfile {
  id: string;
  fullName: string;
  entryDate: string;
  currentCefr: CEFRLevel;
  targetBand: number;
  currentStage: number;
  currentLessonOrder: number;
  timezone: string;
  studyTime: string; // "20:00"
  scores: {
    overall: number;
    listening: number;
    reading: number;
    writing: number;
    speaking: number;
    details: {
      listeningRaw: string;
      readingRaw: string;
      writingCriteria: { TR: number; CC: number; LR: number; GRA: number };
      speakingCriteria: { FC: number; LR: number; GRA: number; PR: number };
    };
  };
}

export interface VideoCheckpoint {
  id: string;
  timestampSec: number;
  questionVi: string;
  options: string[];
  correctIndex: number;
  explanationVi: string;
}

export interface VideoScriptSegment {
  startSec: number;
  endSec: number;
  partLabel: string;
  visualHeadline: string;
  ipaHighlight?: string;
  subtitleEn: string;
  subtitleVi: string;
  vietnameseMistakeTip?: string;
}

export interface LessonVideo {
  sourceType: "youtube" | "inhouse";
  url: string;
  youtubeId?: string;
  channel: string;
  tier: 1 | 2 | 3 | 4;
  durationSec: number; // strictly 480..720 (8-12 min)
  cefr: CEFRLevel;
  captionsLang: ("vi" | "en")[];
  checkpoints: VideoCheckpoint[];
  segments: VideoScriptSegment[];
  approvedAt: string;
}

export interface LessonResource {
  title: string;
  url: string;
  publisher: string;
  tier: 1 | 2 | 3 | 4;
  skill: Skill;
  cefr: CEFRLevel;
  stage: number;
  retrievedAt: string;
  licenseNote: string;
}

export interface QuizItem {
  id: string;
  questionVi: string;
  options: string[];
  correctIndex: number;
  explanationVi: string;
}

export interface GuidedExerciseItem {
  id: string;
  promptVi: string;
  sentenceEn?: string;
  ipa?: string;
  blankAnswer?: string;
  options?: string[];
  correctOption?: string;
  hintVi: string;
  errorCategory: ErrorCategory;
}

export interface SpeakingPromptItem {
  id: string;
  sentenceEn: string;
  ipa: string;
  meaningVi: string;
  focusPhonemes: string[];
  commonVietMistake: string;
}

export interface ReadingWordGloss {
  word: string;
  ipa: string;
  pos: string;
  meaningVi: string;
  exampleEn: string;
}

export interface ParaphrasePair {
  id: string;
  questionPhrase: string;
  passagePhrase: string;
  meaningVi: string;
}

export interface DictationSentence {
  id: string;
  audioTextEn: string;
  ipaHint: string;
  meaningVi: string;
  trapNoteVi: string;
  trapCategory: ErrorCategory;
}

export interface MakeupTask {
  durationMinutes: 20;
  summaryPointsVi: string[];
  quickPrompts: {
    id: string;
    questionVi: string;
    wrongExample: string;
    correctAnswer: string;
    ruleVi: string;
  }[];
}

export interface LessonSeed {
  id: string;
  stage: 1 | 2 | 3 | 4 | 5;
  orderNo: number; // 1..290
  weekdaySlot: 1 | 2 | 3 | 4 | 5 | 6; // Mon..Sat
  skill: Skill;
  title: string;
  subtitle: string;
  cefr: CEFRLevel;
  instructionLang: string;
  estimatedMinutes: number; // <= 60
  stepDurations: {
    warmup: number; // 3
    video: number; // 10
    quiz: number; // 2
    guided: number; // 20
    output: number; // 17
    feedback: number; // 6
    exit: number; // 2
  };
  objectives: string[];
  video: LessonVideo;
  primaryResource: LessonResource;
  quiz: QuizItem[];
  guidedPractice: GuidedExerciseItem[];
  outputTask: {
    type: "speaking_sentences" | "writing_paragraph" | "listening_dictation" | "reading_passage";
    instructionsVi: string;
    minWords?: number;
    maxWords?: number;
    targetStructures?: string[];
    speakingSentences?: SpeakingPromptItem[];
    dictationSentences?: DictationSentence[];
    readingPassage?: {
      title: string;
      paragraphs: string[];
      glossary: ReadingWordGloss[];
      questions: QuizItem[];
      paraphrasePairs: ParaphrasePair[];
    };
    writingPromptVi?: string;
    writingChecklistVi?: string[];
  };
  defaultCornellCueQuestions: string[];
  srsSeedCards: {
    cardType: "vocab" | "pronunciation" | "grammar" | "cue" | "speaking";
    frontVi: string;
    backEn: string;
    ipa: string;
    exampleEn: string;
    videoTimestampSec: number;
  }[];
  makeupSession: MakeupTask;
}

export interface CornellKeyPoint {
  id: string;
  timestampSec: number;
  labelMmSs: string;
  text: string;
}

export interface PersonalErrorItem {
  id: string;
  wrong: string;
  right: string;
  category: ErrorCategory;
  ruleVi: string;
}

export interface CornellNote {
  id: string;
  lessonId: string;
  orderNo: number;
  stage: number;
  skill: Skill;
  title: string;
  cueQuestions: string[];
  keyPoints: CornellKeyPoint[];
  personalExamples: string;
  myErrors: PersonalErrorItem[];
  oneSentenceSummary: string;
  audioClipDataUrl?: string;
  audioClipLabel?: string;
  handwrittenImageDataUrl?: string;
  tags: string[];
  reviewStage: number; // 0..5 -> 1, 3, 7, 14, 30 days
  nextReviewDate: string; // YYYY-MM-DD
  updatedAt: string;
}

export interface SRSCard {
  id: string;
  lessonId: string;
  lessonOrderNo: number;
  cardType: "vocab" | "pronunciation" | "grammar" | "cue" | "speaking";
  frontVi: string;
  backEn: string;
  ipa: string;
  exampleEn: string;
  videoTimestampSec: number;
  intervalDays: number;
  easeFactor: number;
  reps: number;
  forgetCount: number;
  dueAt: string; // ISO
  lastReviewedAt?: string;
}

export interface DailyCheckin {
  localDate: string; // YYYY-MM-DD (03:00 boundary)
  status: CheckinStatus;
  minutes: number;
  lessonId?: string;
  sourceDevice: DeviceSurface;
  updatedAt: string;
}

export interface StreakState {
  currentStreak: number;
  longestStreak: number;
  freezesLeft: number;
  lastFreezeGrantDate: string;
  lastDoneDate: string | null;
  declaredRestDates: string[];
  gentleReturnRemaining: number; // 3 sessions of 30m after >=3 missed days
}

export interface AIGradingError {
  category: ErrorCategory;
  wrong: string;
  corrected: string;
  explanation_vi: string;
}

export interface AIGradingResult {
  prompt_version: string;
  is_official_score: false;
  disclaimer_vi: string;
  scores: Record<string, number>;
  band_estimate: number;
  pronunciation_score_100?: number;
  top_errors: AIGradingError[]; // strictly <= 3
  corrected_version: string;
  encouragement: string;
}
