import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import {
  buildSpeakingGraderPrompt,
  SPEAKING_GRADER_PROMPT_VERSION,
} from "@/prompts/speaking-grader-v1";
import type { AIGradingError, AIGradingResult } from "@/lib/types/domain";

const DISCLAIMER_VI =
  "Điểm ước tính bám theo IELTS Speaking Public Band Descriptors phục vụ tự học, không phải điểm thi chính thức.";

function normalizeWords(s: string): string[] {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9'\s]/g, "")
    .split(/\s+/)
    .filter(Boolean);
}

function evaluateSpeakingFallback(params: {
  targetSentence: string;
  targetIpa: string;
  spokenTranscript: string;
  focusPhonemes: string[];
}): AIGradingResult {
  const targetWords = normalizeWords(params.targetSentence);
  const spokenWords = normalizeWords(params.spokenTranscript || params.targetSentence);

  const errors: AIGradingError[] = [];
  let matched = 0;

  for (const tw of targetWords) {
    if (spokenWords.includes(tw)) {
      matched++;
    } else if (tw.endsWith("s") && spokenWords.includes(tw.slice(0, -1))) {
      if (errors.length < 3) {
        errors.push({
          category: "pronunciation",
          wrong: tw.slice(0, -1),
          corrected: `${tw} (bật rõ âm cuối /-s/)`,
          explanation_vi: `Bạn bị nuốt mất âm xì cuối từ "${tw}". Hãy xì nhẹ hơi ở cuối từ.`,
        });
      }
    } else if (
      (tw === "think" && spokenWords.includes("tink")) ||
      (tw === "brother" && (spokenWords.includes("broder") || spokenWords.includes("bother"))) ||
      (tw === "three" && spokenWords.includes("tree"))
    ) {
      if (errors.length < 3) {
        errors.push({
          category: "pronunciation",
          wrong: tw,
          corrected: `${tw} (${params.focusPhonemes.join(" / ")})`,
          explanation_vi: `Với từ "${tw}", hãy đưa nhẹ đầu lưỡi ra giữa hai hàm răng trước khi thổi hơi / rung dây thanh.`,
        });
      }
    } else if (errors.length < 3) {
      errors.push({
        category: "pronunciation",
        wrong: tw,
        corrected: tw,
        explanation_vi: `Từ "${tw}" nghe chưa rõ — hãy nghe lại mẫu tốc độ chậm 0.75× và đọc nhấn rõ nguyên âm chính.`,
      });
    }
  }

  const ratio = targetWords.length > 0 ? matched / targetWords.length : 0.85;
  const score100 = Math.max(48, Math.min(96, Math.round(ratio * 92 + (errors.length === 0 ? 6 : 0))));
  const pr = score100 >= 85 ? 3.5 : score100 >= 70 ? 3.0 : 2.0;
  const fc = ratio >= 0.8 ? 3.0 : 2.0;
  const band = Math.round(((pr + fc + 3.0 + 3.0) / 4) * 2) / 2;

  return {
    prompt_version: SPEAKING_GRADER_PROMPT_VERSION,
    is_official_score: false,
    disclaimer_vi: DISCLAIMER_VI,
    scores: { FC: fc, LR: 3.0, GRA: 3.0, PR: pr },
    band_estimate: band,
    pronunciation_score_100: score100,
    top_errors: errors.slice(0, 3),
    corrected_version: `${params.targetSentence} (${params.targetIpa})`,
    encouragement:
      score100 >= 75
        ? `Rất tốt! Bạn phát âm đúng ${matched}/${targetWords.length} từ rõ ràng — tiến bộ lớn so với mốc Speaking 1.0!`
        : "Bạn đã dám nói to trọn câu! Hãy nghe lại mẫu 0.75× và thử lại 1 lần để rõ âm cuối hơn nhé.",
  };
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const targetSentence = String(body.targetSentence ?? "").trim();
    const targetIpa = String(body.targetIpa ?? "").trim();
    const spokenTranscript = String(body.spokenTranscript ?? "").trim();
    const stage = Number(body.stage ?? 1);
    const cefr = String(body.cefr ?? "A1");
    const focusPhonemes = Array.isArray(body.focusPhonemes) ? body.focusPhonemes : [];

    const apiKey = process.env.GEMINI_API_KEY;
    const modelName = process.env.GEMINI_MODEL || "gemini-2.5-flash";

    if (apiKey && apiKey !== "your_gemini_api_key_here" && spokenTranscript) {
      try {
        const ai = new GoogleGenAI({ apiKey });
        const prompt = buildSpeakingGraderPrompt({
          stage,
          cefr,
          targetSentence,
          targetIpa,
          spokenTranscript,
          focusPhonemes,
        });
        const response = await ai.models.generateContent({
          model: modelName,
          contents: prompt,
          config: { responseMimeType: "application/json" },
        });
        const parsed = JSON.parse(response.text ?? "{}");
        const result: AIGradingResult = {
          prompt_version: SPEAKING_GRADER_PROMPT_VERSION,
          is_official_score: false,
          disclaimer_vi: DISCLAIMER_VI,
          scores: parsed.scores ?? { FC: 3.0, LR: 3.0, GRA: 3.0, PR: 3.0 },
          band_estimate: Number(parsed.band_estimate ?? 3.0),
          pronunciation_score_100: Number(parsed.pronunciation_score_100 ?? 80),
          top_errors: Array.isArray(parsed.top_errors) ? parsed.top_errors.slice(0, 3) : [],
          corrected_version: String(parsed.corrected_version ?? `${targetSentence} (${targetIpa})`),
          encouragement: String(parsed.encouragement ?? "Giọng đọc rõ ràng, cố gắng phát huy nhé!"),
        };
        return NextResponse.json(result);
      } catch {
        // Fallback smoothly
      }
    }

    return NextResponse.json(
      evaluateSpeakingFallback({
        targetSentence,
        targetIpa,
        spokenTranscript,
        focusPhonemes,
      })
    );
  } catch {
    return NextResponse.json(
      { error: "Không thể chấm phát âm lúc này. Vui lòng thử lại." },
      { status: 500 }
    );
  }
}
