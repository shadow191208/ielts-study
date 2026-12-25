import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import {
  buildWritingGraderPrompt,
  WRITING_GRADER_PROMPT_VERSION,
} from "@/prompts/writing-grader-v1";
import type { AIGradingError, AIGradingResult } from "@/lib/types/domain";

const DISCLAIMER_VI =
  "Điểm ước tính bám theo IELTS Public Band Descriptors phục vụ tự học, không phải điểm thi chính thức.";

function evaluateWritingHeuristicFallback(text: string): AIGradingResult {
  const trimmed = text.trim();
  const words = trimmed ? trimmed.split(/\s+/).length : 0;
  const errors: AIGradingError[] = [];
  let corrected = trimmed;

  // 1. Detect 3rd person singular missing -s (Vietnamese classic error)
  const thirdPersonRegex = /\b(my father|my mother|my brother|my sister|he|she)\s+(work|live|cook|like|teach|watch|study|have)\b/gi;
  let match: RegExpExecArray | null;
  while ((match = thirdPersonRegex.exec(trimmed)) !== null && errors.length < 3) {
    const subj = match[1];
    const verb = match[2].toLowerCase();
    const fixedVerb =
      verb === "have"
        ? "has"
        : verb === "study"
          ? "studies"
          : verb === "teach" || verb === "watch"
            ? `${verb}es`
            : `${verb}s`;
    errors.push({
      category: "grammar",
      wrong: match[0],
      corrected: `${subj} ${fixedVerb}`,
      explanation_vi: `Chủ ngữ "${subj}" là ngôi thứ 3 số ít ở hiện tại đơn nên động từ "${verb}" phải đổi thành "${fixedVerb}".`,
    });
    corrected = corrected.replace(match[0], `${subj} ${fixedVerb}`);
  }

  // 2. Detect "My family have"
  if (/\bmy family have\b/i.test(corrected) && errors.length < 3) {
    errors.push({
      category: "grammar",
      wrong: "My family have",
      corrected: "My family has",
      explanation_vi: '"My family" được xem là một tập thể số ít nên đi với "has".',
    });
    corrected = corrected.replace(/\bmy family have\b/gi, "My family has");
  }

  // 3. Detect missing article a/an before professions
  const profRegex = /\b(am|is)\s+(teacher|student|doctor|worker|farmer|engineer|office worker)\b/gi;
  while ((match = profRegex.exec(corrected)) !== null && errors.length < 3) {
    const be = match[1];
    const noun = match[2];
    const art = /^[aeiou]/i.test(noun) ? "an" : "a";
    errors.push({
      category: "grammar",
      wrong: match[0],
      corrected: `${be} ${art} ${noun}`,
      explanation_vi: `Trước danh từ chỉ nghề nghiệp số ít ("${noun}") tiếng Anh bắt buộc có mạo từ "${art}".`,
    });
    corrected = corrected.replace(match[0], `${be} ${art} ${noun}`);
  }

  // 4. Detect word-by-word "very like" / "am study"
  if (/\bvery like\b/i.test(corrected) && errors.length < 3) {
    errors.push({
      category: "vocab",
      wrong: "very like",
      corrected: "really like",
      explanation_vi: 'Không đặt "very" trước động từ "like" (lỗi dịch từng chữ từ "rất thích"); hãy dùng "really like".',
    });
    corrected = corrected.replace(/\bvery like\b/gi, "really like");
  }

  if (/\b(am|is|are)\s+(study|live|work|like|listen|play)\b/i.test(corrected) && errors.length < 3) {
    const m2 = /\b(am|is|are)\s+(study|live|work|like|listen|play)\b/i.exec(corrected);
    if (m2) {
      errors.push({
        category: "grammar",
        wrong: m2[0],
        corrected: m2[2],
        explanation_vi: `"${m2[2]}" đã là động từ thường chỉ hành động nên không chèn "${m2[1]}" đứng trước.`,
      });
      corrected = corrected.replace(m2[0], m2[2]);
    }
  }

  const tr = words >= 70 ? 3.5 : words >= 45 ? 3.0 : 2.5;
  const cc = /\b(because|and|but|so)\b/i.test(trimmed) ? 3.5 : 2.5;
  const lr = errors.some((e) => e.category === "vocab") ? 3.0 : 3.5;
  const gra = errors.length === 0 ? 3.5 : errors.length === 1 ? 3.0 : 2.5;
  const rawAvg = (tr + cc + lr + gra) / 4;
  const band = Math.round(rawAvg * 2) / 2;

  return {
    prompt_version: WRITING_GRADER_PROMPT_VERSION,
    is_official_score: false,
    disclaimer_vi: DISCLAIMER_VI,
    scores: { TR: tr, CC: cc, LR: lr, GRA: gra },
    band_estimate: band,
    top_errors: errors.slice(0, 3),
    corrected_version: corrected || trimmed,
    encouragement: /\bbecause\b/i.test(trimmed)
      ? 'Bạn đã biết dùng từ nối "because" để giải thích lý do rất tự nhiên — phát huy nhé!'
      : `Bạn đã hoàn thành đoạn văn ${words} từ rõ ý — một bước tiến vững chắc từ mốc Writing 2.0!`,
  };
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const submissionText = String(body.submissionText ?? "").trim();
    const stage = Number(body.stage ?? 1);
    const cefr = String(body.cefr ?? "A1");
    const taskPromptVi = String(body.taskPromptVi ?? "Viết đoạn văn ngắn A1–A2");
    const targetStructures = Array.isArray(body.targetStructures) ? body.targetStructures : [];

    if (submissionText.length < 10) {
      return NextResponse.json(
        { error: "Bài viết còn quá ngắn. Bạn hãy viết ít nhất 2–3 câu hoàn chỉnh nhé!" },
        { status: 400 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;
    const modelName = process.env.GEMINI_MODEL || "gemini-2.5-flash";

    if (apiKey && apiKey !== "your_gemini_api_key_here") {
      try {
        const ai = new GoogleGenAI({ apiKey });
        const prompt = buildWritingGraderPrompt({
          stage,
          cefr,
          taskPromptVi,
          submissionText,
          targetStructures,
        });
        const response = await ai.models.generateContent({
          model: modelName,
          contents: prompt,
          config: { responseMimeType: "application/json" },
        });
        const rawText = response.text ?? "";
        const parsed = JSON.parse(rawText);
        const result: AIGradingResult = {
          prompt_version: WRITING_GRADER_PROMPT_VERSION,
          is_official_score: false,
          disclaimer_vi: DISCLAIMER_VI,
          scores: parsed.scores ?? { TR: 3.0, CC: 3.0, LR: 3.0, GRA: 3.0 },
          band_estimate: Number(parsed.band_estimate ?? 3.0),
          top_errors: Array.isArray(parsed.top_errors) ? parsed.top_errors.slice(0, 3) : [],
          corrected_version: String(parsed.corrected_version ?? submissionText),
          encouragement: String(
            parsed.encouragement ?? "Bạn viết rất cố gắng và rõ ý, tiếp tục duy trì nhé!"
          ),
        };
        return NextResponse.json(result);
      } catch {
        // Fall back gracefully if quota/network fails
      }
    }

    return NextResponse.json(evaluateWritingHeuristicFallback(submissionText));
  } catch {
    return NextResponse.json(
      { error: "Không thể chấm bài lúc này. Vui lòng thử lại sau ít giây." },
      { status: 500 }
    );
  }
}
