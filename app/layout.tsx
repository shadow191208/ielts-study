import type { Metadata } from "next";
import { Be_Vietnam_Pro, Noto_Sans, JetBrains_Mono } from "next/font/google";
import { StudyStoreProvider } from "@/lib/state/study-store";
import "./globals.css";

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-be-vietnam-pro",
});

const notoSans = Noto_Sans({
  subsets: ["latin", "latin-ext", "vietnamese"],
  weight: ["400", "600", "700"],
  variable: "--font-noto-sans",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["500", "700"],
  variable: "--font-jetbrains-mono",
});

export const metadata: Metadata = {
  title: "IELTS Daily 60 — Tự học IELTS 2.0 → 6.0 (Windows & Android)",
  description:
    "Trạm học IELTS 60 phút/ngày (1 buổi = 1 kỹ năng, video dạy trước 10 phút, ghi chú Cornell & trợ lý Android .APK)",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="vi"
      suppressHydrationWarning
      className={`${beVietnamPro.variable} ${notoSans.variable} ${jetbrainsMono.variable}`}
    >
      <body className="antialiased selection:bg-orange-200 selection:text-stone-900">
        <StudyStoreProvider>{children}</StudyStoreProvider>
      </body>
    </html>
  );
}
