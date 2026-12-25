"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  Map,
  FileText,
  Layers,
  AlertCircle,
  BookOpen,
  CalendarCheck,
  Smartphone,
  Moon,
  Sun,
  Wifi,
} from "lucide-react";
import { useStudyStore } from "@/lib/state/study-store";

export function DesktopShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const {
    profile,
    notes,
    srsCards,
    errorLog,
    todayLocalDate,
    darkMode,
    toggleDarkMode,
    peerDeviceConnected,
    supabaseRealtimeStatus,
    syncRoomCode,
  } = useStudyStore();

  const dueNotesCount = Object.values(notes).filter(
    (n) => n.nextReviewDate && n.nextReviewDate <= todayLocalDate
  ).length;
  const dueSrsCount = srsCards.filter((c) => c.dueAt <= new Date().toISOString()).length;
  const activeErrorsCount = errorLog.filter((e) => !e.resolved).length;

  const navItems = [
    { href: "/", label: "Trạm học hôm nay", icon: Home },
    {
      href: "/roadmap",
      label: "Lộ trình 5 chặng",
      icon: Map,
      meta: `${profile.currentLessonOrder}/290`,
    },
    {
      href: "/notes",
      label: "Sổ ghi chú Cornell",
      icon: FileText,
      badge: dueNotesCount > 0 ? `${dueNotesCount} đến hạn` : undefined,
    },
    {
      href: "/srs",
      label: "Kho thẻ SRS",
      icon: Layers,
      meta: dueSrsCount > 0 ? `${dueSrsCount} thẻ` : undefined,
    },
    {
      href: "/errors",
      label: "Sổ lỗi sai",
      icon: AlertCircle,
      alertCount: activeErrorsCount > 0 ? activeErrorsCount : undefined,
    },
    { href: "/resources", label: "Kho tài liệu chuẩn", icon: BookOpen },
    { href: "/progress", label: "Điểm danh & Cài đặt", icon: CalendarCheck },
  ];

  return (
    <div className="flex min-h-screen bg-[#FAFAF9] text-stone-900 dark:bg-[#0C0A09] dark:text-stone-100">
      {/* Persistent Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 flex-col justify-between border-r border-stone-200 bg-white p-4 dark:border-stone-800 dark:bg-stone-950">
        <div>
          <div className="flex items-center justify-between border-b border-stone-200 pb-4 dark:border-stone-800">
            <Link href="/" className="flex items-center gap-3">
              <div
                className="flex h-10 w-10 items-center justify-center rounded-xl font-extrabold text-white shadow-sm"
                style={{
                  background: "linear-gradient(135deg, #F97316 0%, #8B5CF6 100%)",
                }}
              >
                60
              </div>
              <div>
                <div className="text-base font-extrabold tracking-tight">IELTS Daily 60</div>
                <div className="text-xs text-stone-500 dark:text-stone-400">
                  {profile.fullName} · {profile.scores.overall.toFixed(1)} →{" "}
                  {profile.targetBand.toFixed(1)}
                </div>
              </div>
            </Link>
            <button
              type="button"
              onClick={toggleDarkMode}
              className="rounded-lg border border-stone-200 p-2 text-stone-600 hover:bg-stone-100 dark:border-stone-800 dark:text-stone-300 dark:hover:bg-stone-900"
              title="Đổi giao diện Sáng / Tối"
            >
              {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>

          <nav className="mt-4 flex flex-col gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active =
                item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                    active
                      ? "bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900"
                      : "text-stone-600 hover:bg-stone-100 dark:text-stone-400 dark:hover:bg-stone-900"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                  {item.badge && (
                    <span className="ml-auto rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-800">
                      {item.badge}
                    </span>
                  )}
                  {item.meta && (
                    <span className="ml-auto font-mono-num text-xs opacity-75">
                      {item.meta}
                    </span>
                  )}
                  {item.alertCount && (
                    <span className="ml-auto font-mono-num text-xs font-bold text-red-600 dark:text-red-400">
                      {item.alertCount}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Android Companion APK Sync Box */}
        <div className="rounded-2xl border border-stone-200 bg-stone-50 p-3.5 text-xs dark:border-stone-800 dark:bg-stone-900/70">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 font-bold text-stone-800 dark:text-stone-200">
              <Smartphone className="h-3.5 w-3.5 text-orange-500" />
              Trợ lý Android (.APK)
            </span>
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-bold ${
                peerDeviceConnected
                  ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                  : supabaseRealtimeStatus === "connected"
                    ? "bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300"
                    : "bg-stone-200 text-stone-700"
              }`}
            >
              <Wifi className="h-3 w-3" />
              {peerDeviceConnected
                ? "Đang nối 2 máy"
                : supabaseRealtimeStatus === "connected"
                  ? "Cloud Sẵn sàng"
                  : "Offline Local"}
            </span>
          </div>
          <p className="mt-1.5 leading-relaxed text-stone-500 dark:text-stone-400">
            Mã phòng đồng bộ: <b className="font-mono-num text-stone-800 dark:text-stone-200">{syncRoomCode}</b>
            <br />
            Báo thức: <b>{profile.studyTime}</b> · Sẵn sàng làm Mic Speaking.
          </p>
          <Link
            href="/companion"
            className="mt-2.5 flex h-9 items-center justify-center gap-1.5 rounded-xl border border-stone-300 bg-white font-bold text-stone-800 transition hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
          >
            📱 Mở giao diện App Android (4 tab)
          </Link>
        </div>
      </aside>

      {/* Mobile top switcher when opened on small screen */}
      <div className="flex flex-1 flex-col min-w-0">
        <header className="flex lg:hidden items-center justify-between border-b border-stone-200 bg-white px-4 py-3 dark:border-stone-800 dark:bg-stone-950">
          <div className="flex items-center gap-2">
            <span
              className="flex h-8 w-8 items-center justify-center rounded-lg text-sm font-extrabold text-white"
              style={{ background: "linear-gradient(135deg,#F97316,#8B5CF6)" }}
            >
              60
            </span>
            <span className="font-extrabold">IELTS Daily 60</span>
          </div>
          <Link
            href="/companion"
            className="rounded-lg bg-stone-900 px-3 py-1.5 text-xs font-bold text-white dark:bg-stone-100 dark:text-stone-900"
          >
            📱 Chế độ Android 4 tab
          </Link>
        </header>

        <main className="flex-1 p-4 md:p-6 lg:p-7 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
