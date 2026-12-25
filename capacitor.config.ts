import type { CapacitorConfig } from "@capacitor/cli";

/**
 * Capacitor configuration for IELTS Daily 60 Lightweight Android Companion (.APK).
 * Security Rule (GEMINI.md §7): ZERO server secrets (GEMINI_API_KEY / SUPABASE_SECRET_KEY)
 * are ever bundled inside the APK. All AI grading runs on the HTTPS Next.js / Vercel server.
 */
const serverUrl = process.env.CAPACITOR_SERVER_URL;

const config: CapacitorConfig = {
  appId: "vn.baonam.ieltsdaily60",
  appName: "IELTS Daily 60",
  webDir: "android-www",
  ...(serverUrl
    ? {
        server: {
          url: `${serverUrl.replace(/\/$/, "")}/companion`,
          cleartext: serverUrl.startsWith("http://"),
        },
      }
    : {}),
  plugins: {
    LocalNotifications: {
      smallIcon: "ic_stat_icon_config_sample",
      iconColor: "#F97316",
    },
  },
};

export default config;
