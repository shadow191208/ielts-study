import lesson1 from "@/content/stage-1/lesson-1.json";
import lesson2 from "@/content/stage-1/lesson-2.json";
import lesson3 from "@/content/stage-1/lesson-3.json";
import lesson4 from "@/content/stage-1/lesson-4.json";
import lesson5 from "@/content/stage-1/lesson-5.json";
import lesson6 from "@/content/stage-1/lesson-6.json";
import lesson7 from "@/content/stage-1/lesson-7.json";
import type { CEFRLevel, LessonResource, LessonSeed, Skill } from "@/lib/types/domain";

export interface StageDefinition {
  id: 1 | 2 | 3 | 4 | 5;
  slug: string;
  name: string;
  bandRange: string;
  totalLessons: number;
  startOrder: number;
  endOrder: number;
  cefrRange: string;
  defaultCefr: CEFRLevel;
  instructionLangRatio: string;
  skillDistributionLabel: string;
  stageGateCriteria: string[];
}

export const STAGES: StageDefinition[] = [
  {
    id: 1,
    slug: "freshman",
    name: "Chặng 1 · Freshman",
    bandRange: "2.0 → 2.5+ / 3.0",
    totalLessons: 54,
    startOrder: 1,
    endOrder: 54,
    cefrRange: "A1–A2",
    defaultCefr: "A1",
    instructionLangRatio: "100% tiếng Việt · Phụ đề Việt + Anh",
    skillDistributionLabel: "18 Speaking · 18 Writing · 9 Listening · 9 Reading",
    stageGateCriteria: [
      "Đọc chuẩn 44 âm IPA cơ bản và không nuốt âm cuối -s/-ed",
      "Nói liên tục 30–45 giây về chủ đề quen thuộc không đứng hình",
      "Viết đoạn 80–100 từ ít lỗi chia động từ & to be",
      "Bài kiểm tra tổng hợp CEFR A2 đạt ≥ 70%",
    ],
  },
  {
    id: 2,
    slug: "sophomore",
    name: "Chặng 2 · Sophomore",
    bandRange: "2.5 → 3.5+",
    totalLessons: 56,
    startOrder: 55,
    endOrder: 110,
    cefrRange: "A2–B1",
    defaultCefr: "A2",
    instructionLangRatio: "~80% tiếng Việt · Phụ đề Việt + Anh",
    skillDistributionLabel: "18 Speaking · 18 Writing · 10 Listening · 10 Reading",
    stageGateCriteria: [
      "Nắm 40–50 cụm từ học thuật cho 6 chủ đề xã hội cốt lõi",
      "Viết đoạn 120–150 từ có Topic Sentence và câu phức (because/although/which)",
      "Hiểu trọn vẹn format đề Listening & Reading IELTS",
    ],
  },
  {
    id: 3,
    slug: "junior",
    name: "Chặng 3 · Junior",
    bandRange: "3.5 → 4.5+",
    totalLessons: 56,
    startOrder: 111,
    endOrder: 166,
    cefrRange: "B1",
    defaultCefr: "B1",
    instructionLangRatio: "Song ngữ 50/50 · Phụ đề Anh (có Việt)",
    skillDistributionLabel: "14 Speaking · 14 Writing · 14 Listening · 14 Reading",
    stageGateCriteria: [
      "Đề Cambridge Listening & Reading đạt 15–18/40 câu đúng",
      "Viết bài Task 2 cơ bản (~200 từ) đủ 4 đoạn theo khung PEEL",
      "Trả lời mượt Speaking Part 1 và nói Part 2 được 1–1.5 phút",
    ],
  },
  {
    id: 4,
    slug: "pre-senior",
    name: "Chặng 4 · Pre-Senior",
    bandRange: "4.5 → 5.5+",
    totalLessons: 60,
    startOrder: 167,
    endOrder: 226,
    cefrRange: "B1–B2",
    defaultCefr: "B1",
    instructionLangRatio: "~80% tiếng Anh · Phụ đề Anh",
    skillDistributionLabel: "15 Speaking · 15 Writing · 15 Listening · 15 Reading",
    stageGateCriteria: [
      "Đề Cambridge Listening & Reading đạt 20–23/40 (~5.5–6.0)",
      "Nắm đủ mọi dạng Task 1 & Task 2 (~5.0–5.5)",
      "Trả lời tự tin đủ 3 Parts Speaking (Part 2 trọn 2 phút)",
    ],
  },
  {
    id: 5,
    slug: "senior",
    name: "Chặng 5 · Senior",
    bandRange: "5.5 → 6.0+ / 6.5",
    totalLessons: 64,
    startOrder: 227,
    endOrder: 290,
    cefrRange: "B2",
    defaultCefr: "B2",
    instructionLangRatio: "100% tiếng Anh (chú thích Việt khi cần)",
    skillDistributionLabel: "16 Speaking · 16 Writing · 16 Listening · 16 Reading",
    stageGateCriteria: [
      "3 đề Full Test liên tiếp đạt Listening ≥ 6.5 (27–30/40)",
      "3 đề Full Test liên tiếp đạt Reading ≥ 6.5 (27–30/40)",
      "Writing ≥ 5.5 (canh chuẩn 20' Task 1 + 40' Task 2) & Speaking ≥ 5.5 → Overall ≥ 6.0",
    ],
  },
];

export const SEEDED_LESSONS: LessonSeed[] = [
  lesson1 as unknown as LessonSeed,
  lesson2 as unknown as LessonSeed,
  lesson3 as unknown as LessonSeed,
  lesson4 as unknown as LessonSeed,
  lesson5 as unknown as LessonSeed,
  lesson6 as unknown as LessonSeed,
  lesson7 as unknown as LessonSeed,
];

const STAGE_1_TOPICS: Record<Skill, string[]> = {
  speaking: [
    "Cặp nguyên âm /iː/ – /ɪ/ và âm cuối /-s/",
    "Tự giới thiệu bản thân 5 câu & nối âm cơ bản",
    "Phát âm cặp âm /θ/ và /ð/ ('think' ≠ 'tink')",
    "Âm /ʃ/ vs /s/ ('she' vs 'see') & nói về Gia đình",
    "Âm /æ/ vs /e/ ('bad' vs 'bed') & nói về Ngôi nhà",
    "Phát âm đuôi -ed (/t/, /d/, /ɪd/) & kể chuyện hôm qua",
    "Cặp âm /uː/ – /ʊ/ & chủ đề Đồ ăn Việt Nam",
    "Phụ âm bật cuối /t/ – /d/ – /k/ & chủ đề Thời tiết",
    "Trọng âm từ 2 âm tiết & chủ đề Công việc / Học tập",
    "Âm /ɑː/ – /ʌ/ & chủ đề Giao thông hằng ngày",
    "Âm /ɔː/ – /ɒ/ & chủ đề Mua sắm",
    "Nguyên âm đôi /eɪ/ – /aɪ/ – /ɔɪ/ & Sở thích cuối tuần",
    "Nguyên âm đôi /əʊ/ – /aʊ/ & chủ đề Quê hương",
    "Phụ âm /tʃ/ – /dʒ/ & chủ đề Sức khỏe / Thể thao",
    "Phụ âm /r/ – /l/ & chủ đề Bạn bè",
    "Ngữ điệu lên/xuống cuối câu & chủ đề Công nghệ cơ bản",
    "Ôn tập 44 âm IPA tổng hợp qua 10 chủ đề A1–A2",
    "Bài nói tổng kết Chặng 1: Tự nói 45 giây liền mạch",
  ],
  writing: [
    "Cấu trúc câu đơn S – V – O và động từ 'to be'",
    "Viết đoạn 80 từ: 'About Me & My Family' (Ngôi 3 -s/-es)",
    "Danh từ đếm được / không đếm được & số nhiều -s/-es",
    "Mạo từ a / an / the trong đoạn văn mô tả Ngôi nhà",
    "Hiện tại tiếp diễn vs Hiện tại đơn",
    "Giới từ chỉ thời gian & nơi chốn (in / on / at)",
    "Thì Quá khứ đơn (was/were & V-ed bất quy tắc)",
    "Viết đoạn 90 từ: 'My Last Weekend' (Quá khứ đơn)",
    "Động từ khuyết thiếu (can / should / must) — Sức khỏe",
    "Cấu trúc There is / There are mô tả Quê hương",
    "So sánh hơn & so sánh nhất (bigger / the most...)",
    "Viết đoạn 90 từ so sánh 2 phương tiện đi lại",
    "Thì Tương lai (will vs be going to) — Kế hoạch học tập",
    "Liên từ kết hợp: and, but, so, because",
    "Trạng từ chỉ tần suất (always, usually, often, never)",
    "Cấu trúc like / enjoy / want / decide (+ V-ing / to V)",
    "Sửa 15 lỗi dịch word-by-word người Việt hay mắc nhất",
    "Bài viết tổng kết Chặng 1: Đoạn văn 100 từ sạch lỗi chia V",
  ],
  listening: [
    "Nghe chép chính tả: Số đếm 13 vs 30 & đánh vần tên",
    "Nghe ngày tháng, giờ giấc & giá tiền (DailyDictation A1)",
    "Nghe hội thoại Gia đình & Công việc (bắt âm nối)",
    "Nghe chỉ đường & vị trí đồ vật trong nhà (A1–A2)",
    "Nghe đặt bàn ăn & gọi món (số nhiều -s)",
    "Nghe lịch trình đi lại & phương tiện giao thông",
    "Nghe mô tả thời tiết 4 mùa & hoạt động cuối tuần",
    "Nghe câu chuyện quá khứ ngắn (bắt âm đuôi -ed)",
    "Tổng ôn Dictation A2: Hội thoại 2 phút tốc độ tự nhiên",
  ],
  reading: [
    "Từ vựng Oxford 3000 A1: Gia đình & Ngôi nhà + Paraphrase",
    "Đọc ngắn 180 từ: Nhịp sống hằng ngày & Công việc (A1)",
    "Từ vựng Đồ ăn & Sức khỏe + Kỹ năng tìm Keyword",
    "Đọc ngắn 200 từ: Quê hương & Du lịch địa phương",
    "Từ vựng Thời tiết & Môi trường quanh ta (Oxford A2)",
    "Đọc ngắn 220 từ: Thói quen đọc sách & Học ngoại ngữ",
    "Từ vựng Mua sắm & Tiết kiệm + Bảng Paraphrase A2",
    "Đọc ngắn 240 từ: Công nghệ trong đời sống hằng ngày",
    "Bài đọc tổng kết Chặng 1 (250 từ · đạt ≥ 70%)",
  ],
};

export interface RoadmapSlot {
  orderNo: number;
  stage: 1 | 2 | 3 | 4 | 5;
  weekInStage: number;
  weekdaySlot: 1 | 2 | 3 | 4 | 5 | 6;
  skill: Skill;
  title: string;
  cefr: CEFRLevel;
  hasFullSeed: boolean;
}

function pickSkillForSlot(stage: 1 | 2 | 3 | 4 | 5, indexInStage: number): Skill {
  const weekday = (indexInStage % 6) + 1; // 1..6 (Mon..Sat)
  const weekIdx = Math.floor(indexInStage / 6);
  if (stage <= 2) {
    // Stage 1-2 rule (GEMINI.md §1): 2 Speaking + 2 Writing + 1 Listening + 1 Reading / week
    const pattern: Skill[] = ["speaking", "writing", "listening", "reading", "speaking", "writing"];
    return pattern[weekday - 1];
  }
  // Stage 3-5 balanced rotation with alternating Fri/Sat
  if (weekday === 1) return "listening";
  if (weekday === 2) return "reading";
  if (weekday === 3) return "writing";
  if (weekday === 4) return "speaking";
  if (weekday === 5) return weekIdx % 2 === 0 ? "reading" : "listening";
  return weekIdx % 2 === 0 ? "writing" : "speaking";
}

export function buildFull290Roadmap(): RoadmapSlot[] {
  const seededMap = new Map(SEEDED_LESSONS.map((l) => [l.orderNo, l]));
  const slots: RoadmapSlot[] = [];
  const stage1Counters: Record<Skill, number> = {
    speaking: 0,
    writing: 0,
    listening: 0,
    reading: 0,
  };

  for (const st of STAGES) {
    for (let i = 0; i < st.totalLessons; i++) {
      const orderNo = st.startOrder + i;
      const seeded = seededMap.get(orderNo);
      const weekdaySlot = ((i % 6) + 1) as 1 | 2 | 3 | 4 | 5 | 6;
      const weekInStage = Math.floor(i / 6) + 1;

      if (seeded) {
        if (st.id === 1) stage1Counters[seeded.skill]++;
        slots.push({
          orderNo,
          stage: st.id,
          weekInStage,
          weekdaySlot: seeded.weekdaySlot,
          skill: seeded.skill,
          title: seeded.title,
          cefr: seeded.cefr,
          hasFullSeed: true,
        });
        continue;
      }

      const skill = pickSkillForSlot(st.id, i);
      let title = "";
      if (st.id === 1) {
        const list = STAGE_1_TOPICS[skill];
        const idx = stage1Counters[skill] % list.length;
        title = list[idx];
        stage1Counters[skill]++;
      } else if (st.id === 2) {
        const themes = ["Education", "Environment", "Technology", "Health", "Work", "Society"];
        const theme = themes[weekInStage % themes.length];
        title =
          skill === "speaking"
            ? `Brainstorm 5W1H & mở rộng 3 câu — Chủ đề ${theme}`
            : skill === "writing"
              ? `Câu phức (because/although/which) & đoạn 130 từ — ${theme}`
              : skill === "listening"
                ? `Hội thoại Pre-IELTS 2–3 phút & bắt từ khóa — ${theme}`
                : `Đọc đoạn 450 từ & làm quen format IELTS — ${theme}`;
      } else if (st.id === 3) {
        title =
          skill === "listening"
            ? `Chiến thuật dự đoán từ loại Listening Part 1–2 (Tuần ${weekInStage})`
            : skill === "reading"
              ? `Skim & Scan + Lập bảng Paraphrase học thuật (Tuần ${weekInStage})`
              : skill === "writing"
                ? `Viết đoạn lập luận PEEL & Overview Task 1 (Tuần ${weekInStage})`
                : `Kéo dài câu trả lời Part 1 & lập dàn ý 1 phút Part 2 (Tuần ${weekInStage})`;
      } else if (st.id === 4) {
        title =
          skill === "listening"
            ? `Nhận diện bẫy Distractors & Note-taking Part 2–3 (Tuần ${weekInStage})`
            : skill === "reading"
              ? `Chuyên sâu T/F/NG, Matching Headings & Gap-fill (Tuần ${weekInStage})`
              : skill === "writing"
                ? `Lập luận A.E.E. Task 2 & phân tích số liệu Task 1 (Tuần ${weekInStage})`
                : `Hoàn thiện Speaking 3 Parts — Part 2 trọn 2 phút (Tuần ${weekInStage})`;
      } else {
        title =
          skill === "listening"
            ? `Giải Full 4 Parts Cambridge & làm chủ Part 4 học thuật (#${weekInStage})`
            : skill === "reading"
              ? `Tối ưu tốc độ 15–20–25 phút/Passage hướng tới Band 6.5+ (#${weekInStage})`
              : skill === "writing"
                ? `Canh giờ chuẩn 20'/40' & tự rà sạch lỗi theo 4 tiêu chí (#${weekInStage})`
                : `Thi thử Speaking Bộ đề Forecast 11–14 phút (#${weekInStage})`;
      }

      slots.push({
        orderNo,
        stage: st.id,
        weekInStage,
        weekdaySlot,
        skill,
        title,
        cefr: st.defaultCefr,
        hasFullSeed: false,
      });
    }
  }
  return slots;
}

export function getLessonByOrder(orderNo: number): LessonSeed {
  const exact = SEEDED_LESSONS.find((l) => l.orderNo === orderNo);
  if (exact) return exact;

  // Synthesize a compliant fallback lesson structure from the closest same-skill template
  const slot = buildFull290Roadmap().find((s) => s.orderNo === orderNo) ?? buildFull290Roadmap()[0];
  const template =
    SEEDED_LESSONS.find((l) => l.skill === slot.skill) ?? SEEDED_LESSONS[0];
  return {
    ...template,
    id: `stage-${slot.stage}-lesson-${slot.orderNo}`,
    stage: slot.stage,
    orderNo: slot.orderNo,
    weekdaySlot: slot.weekdaySlot,
    title: slot.title,
    cefr: slot.cefr,
  };
}

export const WHITELISTED_RESOURCES: LessonResource[] = [
  {
    title: "IELTS.org — Official Sample Test Questions & Public Band Descriptors",
    url: "https://www.ielts.org/for-test-takers/sample-test-questions",
    publisher: "IELTS Official",
    tier: 1,
    skill: "writing",
    cefr: "B1",
    stage: 3,
    retrievedAt: "2026-12-25T22:00:00+07:00",
    licenseNote: "Nguồn chuẩn Tier 1 chính thức cho cấu trúc đề và tiêu chí chấm.",
  },
  {
    title: "British Council Take IELTS — Computer-Delivered Familiarisation Test",
    url: "https://takeielts.britishcouncil.org/take-ielts/prepare/free-ielts-english-practice-tests",
    publisher: "British Council",
    tier: 1,
    skill: "reading",
    cefr: "B1",
    stage: 3,
    retrievedAt: "2026-12-25T22:00:00+07:00",
    licenseNote: "Nguồn Tier 1 làm quen giao diện thi IELTS trên máy tính.",
  },
  {
    title: "IDP IELTS — Official Preparation & Computer-Delivered Practice",
    url: "https://ielts.idp.com/prepare",
    publisher: "IDP IELTS",
    tier: 1,
    skill: "listening",
    cefr: "B1",
    stage: 3,
    retrievedAt: "2026-12-25T22:00:00+07:00",
    licenseNote: "Nguồn chính thức Tier 1 từ đơn vị đồng sở hữu kỳ thi IELTS.",
  },
  {
    title: "BBC Learning English — The Sounds of English & Tim's Pronunciation Workshop",
    url: "https://www.bbc.co.uk/learningenglish/english/features/pronunciation",
    publisher: "BBC Learning English",
    tier: 2,
    skill: "speaking",
    cefr: "A1",
    stage: 1,
    retrievedAt: "2026-12-25T22:00:00+07:00",
    licenseNote: "Nguồn chuẩn giọng Anh-Anh cho 44 âm IPA và nối âm Chặng 1–2.",
  },
  {
    title: "Test-English — A1 to B2 Grammar, Listening, Reading & Writing",
    url: "https://test-english.com",
    publisher: "Test-English",
    tier: 2,
    skill: "writing",
    cefr: "A1",
    stage: 1,
    retrievedAt: "2026-12-25T22:00:00+07:00",
    licenseNote: "Hệ thống ngữ pháp phân bậc CEFR A1–B2 rõ ràng cho người mất gốc.",
  },
  {
    title: "DailyDictation — Short Stories, Conversations & IELTS Listening Dictation",
    url: "https://dailydictation.com",
    publisher: "DailyDictation",
    tier: 2,
    skill: "listening",
    cefr: "A1",
    stage: 1,
    retrievedAt: "2026-12-25T22:00:00+07:00",
    licenseNote: "Luyện nghe chép chính tả từng câu từ A1 đến IELTS Listening.",
  },
  {
    title: "Oxford Learner's Dictionaries — Oxford 3000 & 5000 Core Word List",
    url: "https://www.oxfordlearnersdictionaries.com/wordlists/oxford3000-5000",
    publisher: "Oxford University Press",
    tier: 2,
    skill: "reading",
    cefr: "A1",
    stage: 1,
    retrievedAt: "2026-12-25T22:00:00+07:00",
    licenseNote: "Danh mục 3.000 từ cốt lõi lọc theo CEFR A1–B2 kèm phát âm Anh-Anh.",
  },
  {
    title: "English Speaking Success (Keith O'Hare) & The IELTS Workshop",
    url: "https://theieltsworkshop.com",
    publisher: "The IELTS Workshop",
    tier: 3,
    skill: "speaking",
    cefr: "A2",
    stage: 2,
    retrievedAt: "2026-12-25T22:00:00+07:00",
    licenseNote: "Khung lộ trình 5 chặng Freshman → Senior & hướng dẫn tiếng Việt.",
  },
  {
    title: "IELTS Liz & Study4 — Chiến thuật từng dạng bài & Luyện đề bấm giờ",
    url: "https://ieltsliz.com",
    publisher: "IELTS Liz",
    tier: 3,
    skill: "writing",
    cefr: "B1",
    stage: 3,
    retrievedAt: "2026-12-25T22:00:00+07:00",
    licenseNote: "Chỉ mở từ Chặng 3 trở đi sau khi đã vững nền tảng ngữ pháp & IPA.",
  },
];
