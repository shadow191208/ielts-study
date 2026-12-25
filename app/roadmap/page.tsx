"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Lock, CheckCircle2, Play } from "lucide-react";
import { DesktopShell } from "@/components/DesktopShell";
import { STAGES, buildFull290Roadmap } from "@/lib/curriculum/roadmap";
import { useStudyStore } from "@/lib/state/study-store";
import { SKILL_THEME } from "@/lib/ui/skill-theme";

export default function RoadmapPage() {
  const { profile } = useStudyStore();
  const [selectedStage, setSelectedStage] = useState<1 | 2 | 3 | 4 | 5>(1);
  const allSlots = useMemo(() => buildFull290Roadmap(), []);
  const stageMeta = STAGES.find((s) => s.id === selectedStage)!;
  const stageSlots = allSlots.filter((s) => s.stage === selectedStage);

  return (
    <DesktopShell>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold">
            🗺️ Bản đồ Lộ trình 5 Chặng · 290 Buổi (2.0 → 6.0+)
          </h1>
          <p className="text-sm text-stone-500">
            Bài học tuần tự theo <code className="font-mono-num">order_no</code> — lỡ ngày học tiếp
            đúng bài đang chờ, tuyệt đối không nhảy cóc.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {STAGES.map((st) => (
            <button
              key={st.id}
              type="button"
              onClick={() => setSelectedStage(st.id)}
              className={`rounded-xl px-3.5 py-2 text-xs font-extrabold transition ${
                selectedStage === st.id
                  ? "bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900"
                  : "border border-stone-200 bg-white text-stone-700 hover:bg-stone-100 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-300"
              }`}
            >
              {st.name} ({st.bandRange})
            </button>
          ))}
        </div>
      </div>

      {/* Stage Info & Stage Gate Banner */}
      <div className="mt-5 rounded-2xl border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-950">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-extrabold">
              {stageMeta.name} · Band {stageMeta.bandRange} ({stageMeta.totalLessons} buổi · CEFR{" "}
              {stageMeta.cefrRange})
            </h2>
            <p className="text-xs text-stone-500">
              Phân bổ: <b>{stageMeta.skillDistributionLabel}</b> · Ngôn ngữ:{" "}
              <b>{stageMeta.instructionLangRatio}</b>
            </p>
          </div>
          <span className="font-mono-num rounded-full bg-orange-100 px-3 py-1 text-xs font-bold text-orange-800">
            Buổi {stageMeta.startOrder} → {stageMeta.endOrder}
          </span>
        </div>

        <div className="mt-3 rounded-xl bg-stone-50 p-3.5 text-xs dark:bg-stone-900">
          <div className="font-extrabold text-stone-700 dark:text-stone-200">
            🏁 Điều kiện vượt Mốc qua chặng (Stage Gate):
          </div>
          <ul className="mt-1.5 grid grid-cols-1 gap-1 sm:grid-cols-2 list-disc pl-5 text-stone-600 dark:text-stone-400">
            {stageMeta.stageGateCriteria.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </div>
      </div>

      {/* Lesson Cards Grid */}
      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {stageSlots.map((slot) => {
          const sk = SKILL_THEME[slot.skill];
          const isCompleted = slot.orderNo < profile.currentLessonOrder;
          const isCurrent = slot.orderNo === profile.currentLessonOrder;
          const isUnlocked = slot.orderNo <= Math.max(profile.currentLessonOrder, 7);

          return (
            <div
              key={slot.orderNo}
              className={`flex flex-col justify-between rounded-2xl border bg-white p-4 transition dark:bg-stone-950 ${
                isCurrent
                  ? "border-2 border-orange-500 shadow-sm"
                  : isUnlocked
                    ? "border-stone-200 dark:border-stone-800"
                    : "border-stone-200 opacity-60 dark:border-stone-800"
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span
                    className="rounded-full px-2.5 py-0.5 text-[11px] font-bold text-white"
                    style={{ backgroundColor: sk.hex }}
                  >
                    {sk.emoji} {sk.labelVi} · CEFR {slot.cefr}
                  </span>
                  <span className="font-mono-num text-xs font-bold text-stone-400">
                    Buổi #{slot.orderNo} · Tuần {slot.weekInStage}
                  </span>
                </div>
                <h3 className="mt-2.5 text-sm font-extrabold leading-snug">{slot.title}</h3>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-stone-100 pt-3 dark:border-stone-900">
                <span className="text-[11px] text-stone-500">
                  {slot.hasFullSeed ? "Video 10' + Seed đầy đủ" : "60' · Video 10' + 7 bước"}
                </span>
                {isUnlocked ? (
                  <Link
                    href={`/lesson/${slot.orderNo}`}
                    className="inline-flex items-center gap-1 rounded-lg bg-stone-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-orange-600 dark:bg-stone-100 dark:text-stone-900"
                  >
                    {isCompleted ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" /> Học lại
                      </>
                    ) : (
                      <>
                        <Play className="h-3.5 w-3.5 fill-current" /> Học ngay
                      </>
                    )}
                  </Link>
                ) : (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-stone-400">
                    <Lock className="h-3.5 w-3.5" /> Chưa mở
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </DesktopShell>
  );
}
