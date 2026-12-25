# IELTS Daily 60 — Tự học IELTS 2.0 → 6.0 (Web Windows + App Android `.APK`)

Ứng dụng tự học IELTS cá nhân hóa cho **Nguyễn Bảo Nam** (Overall 2.0 → Mục tiêu 6.0 · 1 giờ/ngày · 6 buổi/tuần · 1 buổi = 1 kỹ năng · Video dạy trước ~10 phút · Sổ ghi chú Cornell & Chu trình chống quên `1 · 3 · 7 · 14 · 30` ngày).

- Kế hoạch sản phẩm & kiến trúc: [PLANS.md](./PLANS.md)
- Quy tắc thiết kế, sư phạm & bảo mật: [GEMINI.md](./GEMINI.md)
- Hướng dẫn sử dụng hằng ngày, ghi bài & nhớ bài: [USER_GUIDE.md](./USER_GUIDE.md)
- Bộ ảnh demo giao diện: [`design/mockups/`](./design/mockups/)

---

## 1. Kiến trúc chung 1 Codebase

- **💻 App Web trên Windows (Trạm học chính 60 phút · Desktop Widescreen `≥ 1024px`):**
  - Giao diện 2 cột không cần cuộn dọc khi vừa xem **Video dạy trước ~10'** vừa gõ **Ghi chú Cornell** (phím tắt `N` chèn mốc giờ `▶ mm:ss`, `Space` dừng/phát, `C` đổi phụ đề).
  - **Writing Lab, Reading Room & Listening Dictation** chia 2 cột chuẩn giao diện Thi IELTS trên máy tính (Computer-Delivered IELTS), chấm theo IELTS Public Band Descriptors và bắt buộc sửa sạch lỗi.
  - Hỗ trợ cài đặt thành **Desktop PWA** trên Windows Taskbar.
- **📱 App Android gọn nhẹ (`.apk` cài trực tiếp · `/companion`):**
  - Chỉ **4 tab tinh gọn** (`📅 Điểm danh · 🎙️ Thu âm · 🃏 Ôn thẻ · 📝 Ghi chú`).
  - Báo thức Native Android (`20:00`, `21:30`, và `07:30` sáng hôm sau kèm **Buổi bù 20'** khi lỡ 1 ngày — kể cả khi tắt PC).
  - Chế độ **Mic không dây** truyền bản thu Speaking & điểm phát âm IPA trực tiếp lên màn hình Windows qua **Supabase Realtime**.
  - Ôn thẻ SRS **Offline** (ưu tiên *Nhìn nghĩa Việt → Nói to tiếng Anh*) và **📷 Chụp ảnh vở tay** đính vào ghi chú Cornell.

---

## 2. Chạy trên máy Windows

```bash
npm install
cp .env.example .env.local
# Điền NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, SUPABASE_SECRET_KEY và GEMINI_API_KEY
npm run dev
```

### Khởi tạo bảng & dữ liệu trên Supabase
1. Mở **SQL Editor** của project Supabase và chạy file [`supabase/migrations/0001_ielts_daily_60_schema.sql`](./supabase/migrations/0001_ielts_daily_60_schema.sql) (tạo đủ 16 bảng, bật RLS, Realtime và 2 bucket private).
2. Chạy lệnh nạp 5 chặng & bài học seed:
   ```bash
   npm run db:seed
   ```

### Chạy kiểm thử tự động (Streak 03:00, Chủ nhật, Học bù Android, Giờ yên lặng, Ghi chú 1·3·7·14·30 ngày & Seed Validator)
```bash
npm test
```

---

## 3. Xuất file cài đặt `.APK` cho điện thoại Android

- **Cách 1 — Tự động trên đám mây (không cần cài Android Studio trên máy):** Mỗi lần `git push` lên nhánh `main`, GitHub Actions (`.github/workflows/build-android-apk.yml`) tự động biên dịch và đính kèm gói **`ielts-daily60-android-apk`** (`app-debug.apk`) trong mục **Actions → Artifacts** để tải thẳng về điện thoại cài đặt.
- **Cách 2 — Build cục bộ bằng Android Studio / Gradle:**
  ```bash
  npm run android:sync
  npm run android:open
  ```
