"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { RotateCcw, CheckCircle2 } from "lucide-react";
import { useStudyStore } from "@/lib/state/study-store";
import { getLessonByOrder } from "@/lib/curriculum/roadmap";
import { isNativeAndroidApp } from "@/lib/android/capacitor-bridge";

export default function Makeup20MinPage() {
  const router = useRouter();
  const { profile, missedYesterdayDate, completeMakeup20Min } = useStudyStore();
  const lesson = getLessonByOrder(profile.currentLessonOrder);
  const makeup = lesson.makeupSession;

  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [doneDate, setDoneDate] = useState<string | null>(null);

  const allAnswered = makeup.quickPrompts.every(
    (p) => (answers[p.id] || "").trim().length >= 5
  );

  return (
    <div className="min-h-screen bg-[#EFF6FF] p-4 text-stone-900 md:p-8 dark:bg-stone-950 dark:text-stone-100">
      <div className="mx-auto max-w-xl rounded-3xl border-2 border-blue-500 bg-white p-6 shadow-lg dark:bg-stone-900">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-100 px-3 py-1 text-xs font-extrabold text-blue-800">
            <RotateCcw className="h-3.5 w-3.5" /> BUỔI HỌC BÙ 20 PHÚT · CỨU STREAK
          </span>
          <Link
            href={isNativeAndroidApp() ? "/companion" : "/"}
            className="text-xs font-bold text-stone-500 hover:underline"
          >
            ✕ Đóng
          </Link>
        </div>

        <h1 className="mt-3 text-2xl font-extrabold">
          Ôn tóm tắt 5&apos; + Sửa câu nhanh 15&apos; ({lesson.title})
        </h1>
        <p className="mt-1 text-xs text-stone-500">
          Hoàn thành buổi bù này sẽ đổi ngày lỡ{" "}
          <b>{missedYesterdayDate ?? "hôm qua"}</b> sang trạng thái{" "}
          <b className="text-blue-600">🟦 Học bù</b> để giữ chuỗi streak, đồng thời{" "}
          <b>giữ nguyên Buổi {lesson.orderNo} (60 phút)</b> cho lần mở Web Windows tiếp theo!
        </p>

        {/* Part 1: 5-Min Core Summary */}
        <div className="mt-5 rounded-2xl bg-blue-50 p-4 dark:bg-blue-950/40">
          <div className="text-xs font-extrabold uppercase text-blue-800 dark:text-blue-300">
            1. Tóm tắt 3 ý cốt lõi (5 phút)
          </div>
          <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm">
            {makeup.summaryPointsVi.map((pt, i) => (
              <li key={i}>{pt}</li>
            ))}
          </ul>
        </div>

        {/* Part 2: 15-Min Quick Correction */}
        <div className="mt-5 space-y-4">
          <div className="text-xs font-extrabold uppercase text-stone-500">
            2. Bài tập sửa lỗi nhanh (15 phút)
          </div>
          {makeup.quickPrompts.map((qp, idx) => (
            <div
              key={qp.id}
              className="rounded-2xl border border-stone-200 p-4 dark:border-stone-800"
            >
              <div className="text-sm font-bold">
                Câu {idx + 1}: {qp.questionVi}
              </div>
              <div className="mt-1 text-xs text-red-600">
                Câu lỗi mẫu: <s>{qp.wrongExample}</s>
              </div>
              <input
                value={answers[qp.id] ?? ""}
                onChange={(e) => setAnswers((p) => ({ ...p, [qp.id]: e.target.value }))}
                placeholder="Gõ câu đã sửa đúng..."
                className="mt-2.5 h-11 w-full rounded-xl border border-stone-300 px-3 text-sm dark:border-stone-700 dark:bg-stone-800"
              />
              {(answers[qp.id] || "").length > 3 && (
                <div className="mt-2 text-xs text-emerald-700 dark:text-emerald-400">
                  Đáp án chuẩn: <b>{qp.correctAnswer}</b> — <i>{qp.ruleVi}</i>
                </div>
              )}
            </div>
          ))}
        </div>

        {doneDate ? (
          <div className="mt-6 rounded-2xl bg-emerald-50 p-4 text-center text-sm font-bold text-emerald-900">
            🎉 Đã khôi phục thành công ngày {doneDate} (🟦 Học bù 20&apos;)! Chuỗi streak của bạn đã
            an toàn.
          </div>
        ) : (
          <button
            type="button"
            disabled={!allAnswered}
            onClick={() => {
              const restored = completeMakeup20Min(
                isNativeAndroidApp() ? "android_apk" : "windows_web"
              );
              setDoneDate(restored);
              window.setTimeout(() => {
                router.push(isNativeAndroidApp() ? "/companion" : "/");
              }, 1200);
            }}
            className="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 text-base font-extrabold text-white hover:bg-blue-700 disabled:opacity-40"
          >
            <CheckCircle2 className="h-5 w-5" /> Hoàn thành Học bù 20&apos; · Khôi phục Streak
          </button>
        )}
      </div>
    </div>
  );
}
