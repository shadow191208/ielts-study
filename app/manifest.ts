import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "IELTS Daily 60 — Nguyễn Bảo Nam (2.0 → 6.0)",
    short_name: "IELTS Daily 60",
    description:
      "Học IELTS 1 giờ/ngày · 1 buổi = 1 kỹ năng · Video dạy trước 10 phút · Ghi chú Cornell & Điểm danh",
    start_url: "/",
    display: "standalone",
    background_color: "#FAFAF9",
    theme_color: "#F97316",
    lang: "vi",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}
