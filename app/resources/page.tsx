"use client";

import React from "react";
import { ExternalLink, ShieldCheck } from "lucide-react";
import { DesktopShell } from "@/components/DesktopShell";
import { WHITELISTED_RESOURCES } from "@/lib/curriculum/roadmap";
import { SKILL_THEME } from "@/lib/ui/skill-theme";

export default function ResourcesPage() {
  return (
    <DesktopShell>
      <div>
        <h1 className="text-2xl font-extrabold">
          📚 Kho Tài Liệu Chuẩn Đã Kiểm Chứng (Whitelist Tier 1 → Tier 3)
        </h1>
        <p className="text-sm text-stone-500">
          Quy tắc chống ngợp (GEMINI.md §1 & §3): Mỗi buổi học chỉ gắn <b>1 nguồn chính + 1 video</b>
          ; chỉ dẫn link/embed chính thức, tuyệt đối không vi phạm bản quyền.
        </p>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {WHITELISTED_RESOURCES.map((res) => {
          const sk = SKILL_THEME[res.skill];
          return (
            <div
              key={res.title}
              className="flex flex-col justify-between rounded-2xl border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-950"
            >
              <div>
                <div className="flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1 rounded-full bg-stone-900 px-2.5 py-0.5 font-bold text-white dark:bg-stone-100 dark:text-stone-900">
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" /> Tier {res.tier}
                  </span>
                  <span
                    className="rounded-full px-2.5 py-0.5 font-bold text-white"
                    style={{ backgroundColor: sk.hex }}
                  >
                    {sk.emoji} Chặng {res.stage}+ · CEFR {res.cefr}
                  </span>
                </div>
                <h2 className="mt-3 text-base font-extrabold leading-snug">{res.title}</h2>
                <div className="mt-1 text-xs font-semibold text-stone-500">
                  Đơn vị xuất bản: {res.publisher}
                </div>
                <p className="mt-2 text-xs leading-relaxed text-stone-600 dark:text-stone-400">
                  {res.licenseNote}
                </p>
              </div>

              <a
                href={res.url}
                target="_blank"
                rel="noreferrer"
                className="mt-4 inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-stone-300 text-xs font-bold hover:bg-stone-100 dark:border-stone-700 dark:hover:bg-stone-900"
              >
                Mở trang chính thức <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          );
        })}
      </div>
    </DesktopShell>
  );
}
