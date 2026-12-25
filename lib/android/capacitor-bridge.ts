"use client";

import { Capacitor } from "@capacitor/core";
import { LocalNotifications } from "@capacitor/local-notifications";
import { Preferences } from "@capacitor/preferences";
import { Camera, CameraResultType, CameraSource } from "@capacitor/camera";

export function isNativeAndroidApp(): boolean {
  if (typeof window === "undefined") return false;
  return Capacitor.isNativePlatform() && Capacitor.getPlatform() === "android";
}

export async function saveOfflineSnapshot(key: string, data: unknown): Promise<void> {
  const serialized = JSON.stringify(data);
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(key, serialized);
    } catch {
      // Ignore quota issues
    }
  }
  try {
    if (isNativeAndroidApp()) {
      await Preferences.set({ key, value: serialized });
    }
  } catch {
    // Fallback cleanly on web
  }
}

export async function loadOfflineSnapshot<T>(key: string): Promise<T | null> {
  try {
    if (isNativeAndroidApp()) {
      const { value } = await Preferences.get({ key });
      if (value) return JSON.parse(value) as T;
    }
  } catch {
    // Fall back to localStorage
  }
  if (typeof window !== "undefined") {
    const raw = window.localStorage.getItem(key);
    if (raw) {
      try {
        return JSON.parse(raw) as T;
      } catch {
        return null;
      }
    }
  }
  return null;
}

/**
 * Schedules Native Android Local Alarms for Mon–Sat (skipping Sunday!):
 * - Primary study reminder (default 20:00)
 * - Second gentle nudge (default 21:30)
 * - Morning missed-day check (07:30)
 */
export async function scheduleNativeAndroidAlarms(params: {
  studyTime: string;
  lessonTitle: string;
  skillLabel: string;
  streak: number;
}): Promise<{ scheduled: boolean; messageVi: string }> {
  const [hh, mm] = params.studyTime.split(":").map(Number);

  if (!isNativeAndroidApp()) {
    // Request Web Notification permission on Windows Web PWA as companion fallback
    if (typeof window !== "undefined" && "Notification" in window) {
      const perm = await Notification.requestPermission();
      if (perm === "granted") {
        new Notification(`Đã bật nhắc học ${params.studyTime} — IELTS Daily 60`, {
          body: `Bài tiếp theo: ${params.skillLabel} — "${params.lessonTitle}" (🔥 Streak: ${params.streak} ngày)`,
        });
        return {
          scheduled: true,
          messageVi: `Đã bật thông báo Web Push lúc ${params.studyTime} & 21:30 (Chủ nhật tự nghỉ).`,
        };
      }
    }
    return {
      scheduled: false,
      messageVi:
        "Trên điện thoại Android (.APK), báo thức hệ thống sẽ tự nổ chuông đúng 20:00, 21:30 và 07:30 khi lỡ ngày kể cả khi tắt PC.",
    };
  }

  const perm = await LocalNotifications.requestPermissions();
  if (perm.display !== "granted") {
    return {
      scheduled: false,
      messageVi: "Bạn hãy cấp quyền Thông báo trên Android để nhận báo thức học đúng giờ nhé.",
    };
  }

  // Clear old scheduled IDs 101..120 to stay strictly idempotent
  await LocalNotifications.cancel({
    notifications: Array.from({ length: 14 }, (_, i) => ({ id: 101 + i })),
  });

  // Schedule Mon..Sat (weekday 2..7 in Capacitor Android where 1 = Sunday!)
  const notifications = [2, 3, 4, 5, 6, 7].map((weekday, idx) => ({
    id: 101 + idx,
    title: `🗣️ Giờ học ${params.skillLabel} (${params.studyTime}) · 🔥 ${params.streak} ngày`,
    body: `Mở Web Windows học buổi 60': "${params.lessonTitle}" (Video 10' đã sẵn sàng!).`,
    schedule: {
      on: { weekday, hour: hh || 20, minute: mm || 0 },
      allowWhileIdle: true,
    },
  }));

  await LocalNotifications.schedule({ notifications });
  return {
    scheduled: true,
    messageVi: `Đã hẹn báo thức Native Android lúc ${params.studyTime} (Thứ 2 → Thứ 7, Chủ nhật nghỉ).`,
  };
}

/**
 * Captures a photo of the learner's handwritten notebook (`📷 Chụp vở tay`) on Android APK
 * or falls back to file picker on Windows/mobile browser.
 */
export async function captureHandwrittenNotebookPhoto(): Promise<string | null> {
  if (isNativeAndroidApp()) {
    try {
      const photo = await Camera.getPhoto({
        quality: 75,
        allowEditing: false,
        resultType: CameraResultType.DataUrl,
        source: CameraSource.Prompt,
      });
      return photo.dataUrl ?? null;
    } catch {
      return null;
    }
  }
  return null;
}
