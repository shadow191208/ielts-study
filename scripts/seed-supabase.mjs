import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SECRET_KEY;

if (!url || !key) {
  console.error("Missing SUPABASE_URL or SUPABASE_SECRET_KEY in .env.local");
  process.exit(1);
}

const sb = createClient(url, key);

const stages = [
  {
    id: 1,
    slug: "freshman",
    name: "Chặng 1 · Freshman",
    band_range: "2.0 → 3.0",
    total_lessons: 54,
    cefr_range: "A1–A2",
    instruction_lang_ratio: "100% tiếng Việt",
    stage_gate_criteria: { testA2: ">=70%", speakingSec: 45, writingWords: 80 },
  },
  {
    id: 2,
    slug: "sophomore",
    name: "Chặng 2 · Sophomore",
    band_range: "2.5 → 3.5+",
    total_lessons: 56,
    cefr_range: "A2–B1",
    instruction_lang_ratio: "~80% tiếng Việt",
    stage_gate_criteria: { writingWords: 130, academicThemes: 6 },
  },
  {
    id: 3,
    slug: "junior",
    name: "Chặng 3 · Junior",
    band_range: "3.5 → 4.5+",
    total_lessons: 56,
    cefr_range: "B1",
    instruction_lang_ratio: "Song ngữ 50/50",
    stage_gate_criteria: { cambridgeLR: "15-18/40", task2Words: 200 },
  },
  {
    id: 4,
    slug: "pre-senior",
    name: "Chặng 4 · Pre-Senior",
    band_range: "4.5 → 5.5+",
    total_lessons: 60,
    cefr_range: "B1–B2",
    instruction_lang_ratio: "~80% tiếng Anh",
    stage_gate_criteria: { cambridgeLR: "20-23/40", writingSpeaking: "5.0-5.5" },
  },
  {
    id: 5,
    slug: "senior",
    name: "Chặng 5 · Senior",
    band_range: "5.5 → 6.0+",
    total_lessons: 64,
    cefr_range: "B2",
    instruction_lang_ratio: "100% tiếng Anh",
    stage_gate_criteria: { fullTests3Consecutive: "L>=6.5 R>=6.5 W>=5.5 S>=5.5" },
  },
];

async function main() {
  const { error: stErr } = await sb.from("stages").upsert(stages);
  if (stErr) {
    console.log(
      "Note: Run supabase/migrations/0001_ielts_daily_60_schema.sql in Supabase SQL Editor first:",
      stErr.message
    );
    return;
  }

  const seedDir = path.resolve("content/stage-1");
  const files = fs.readdirSync(seedDir).filter((f) => f.endsWith(".json"));

  for (const file of files) {
    const raw = JSON.parse(fs.readFileSync(path.join(seedDir, file), "utf8"));
    await sb.from("lessons").upsert({
      id: raw.id,
      stage_id: raw.stage,
      order_no: raw.orderNo,
      skill: raw.skill,
      title: raw.title,
      subtitle: raw.subtitle,
      objectives: raw.objectives,
      cefr: raw.cefr,
      weekday_slot: raw.weekdaySlot,
      estimated_minutes: raw.estimatedMinutes,
      instruction_lang: raw.instructionLang,
      content_json: raw,
    });

    await sb.from("lesson_videos").upsert({
      lesson_id: raw.id,
      source_type: raw.video.sourceType,
      url: raw.video.url,
      youtube_id: raw.video.youtubeId ?? null,
      channel: raw.video.channel,
      tier: raw.video.tier,
      duration_sec: raw.video.durationSec,
      cefr: raw.video.cefr,
      captions_lang: raw.video.captionsLang,
      checkpoints: raw.video.checkpoints,
      segments: raw.video.segments,
      approved_at: raw.video.approvedAt,
    });

    await sb.from("resources").upsert({
      id: `res-${raw.id}`,
      lesson_id: raw.id,
      title: raw.primaryResource.title,
      url: raw.primaryResource.url,
      publisher: raw.primaryResource.publisher,
      tier: raw.primaryResource.tier,
      skill: raw.primaryResource.skill,
      cefr: raw.primaryResource.cefr,
      stage_id: raw.primaryResource.stage,
      license_note: raw.primaryResource.licenseNote,
    });
  }

  console.log(`Seeded ${stages.length} stages and ${files.length} Stage 1 lessons into Supabase!`);
}

main();
