# PLANS — Web App Tự Học IELTS 2.0 → 6.0 (1 giờ/ngày · 1 buổi = 1 kỹ năng)

> Tài liệu kế hoạch sản phẩm: **chức năng, giao diện, phương pháp học, ghi bài & nhớ bài, dữ liệu, kỹ thuật & lộ trình phát triển**.
> Mọi quy tắc bắt buộc khi thiết kế/code/soạn nội dung nằm trong [GEMINI.md](./GEMINI.md).
> Hướng dẫn sử dụng chi tiết cho người học & phương pháp ghi chú/ghi nhớ: [USER_GUIDE.md](./USER_GUIDE.md) · Ảnh demo giao diện: [`design/mockups/`](./design/mockups/).
> Nguồn gốc: lộ trình tự học đã chốt trong hội thoại "Lộ Trình Học IELTS 2.0 Lên 6.0" (bám 5 chặng của The IELTS Workshop).

---

## 0. Tóm tắt sản phẩm

| Mục | Nội dung |
| :--- | :--- |
| **Tên tạm** | **IELTS Daily 60** |
| **Người dùng chính** | 1 người học (Nguyễn Bảo Nam) — có thể mở rộng nhiều user sau |
| **Đầu vào (test 25/12/2026)** | Overall **2.0** · Listening **2.5** (5/30) · Reading **3.0** (6/27) · Writing **2.0** · Speaking **1.0** |
| **Mục tiêu** | Overall **6.0** = L 6.5 · R 6.5 · W 5.5 · S 5.5 |
| **Quỹ thời gian** | **60 phút/buổi × 6 buổi/tuần** (Chủ nhật nghỉ / ôn nhẹ 15') |
| **Nền tảng & phân vai** | **Chung 1 codebase (Next.js + Capacitor + Supabase)** cho 2 thiết bị phối hợp:<br>• **App Web cho Windows (Trạm học chính 60'):** màn hình rộng 2–3 cột (Video + Ghi chú Cornell song song; Writing/Reading chuẩn thi IELTS trên máy tính).<br>• **App Android gọn nhẹ (`.apk` cài trực tiếp):** 4 tab tinh gọn (*Điểm danh · Thu âm · Ôn thẻ · Ghi chú*) chuyên báo thức nhắc học/nhắc lỡ ngày, học bù 20', làm Mic thu âm Speaking, ôn thẻ SRS offline & xem lại ghi chú. |
| **Tổng lộ trình** | **5 chặng · 290 buổi · ~12 tháng** |
| **Cốt lõi trải nghiệm** | Mỗi buổi = **1 kỹ năng** → **1 video dạy trước ~10 phút** (vừa xem vừa ghi chú mốc giờ) → luyện tập → sản phẩm đầu ra → chữa lỗi → tóm tắt 1 câu → điểm danh |
| **Ghi bài & nhớ bài** | **Sổ ghi chú Cornell** gắn mốc video (`▶ mm:ss`), chế độ **Tự kiểm tra (Active Recall)**, chuyển ghi chú thành thẻ SRS, nhắc ôn lại sau **1 · 3 · 7 · 14 · 30 ngày** |
| **Giữ thói quen** | **Điểm danh theo ngày**, chuỗi streak, **nhắc lịch khi bỏ lỡ 1 ngày** |

---

## 1. Phương pháp học (Learning Design)

### 1.1. Nguyên tắc sư phạm
1. **1 buổi = 1 kỹ năng duy nhất** — không trộn kỹ năng trong 1 buổi để giảm tải nhận thức.
2. **Teach-first (Flipped mini-lesson):** luôn có **1 video ~10 phút (8–12')** dạy kiến thức trước khi làm bài.
3. **Input → Practice → Output → Feedback** trong cùng 60 phút.
4. **Ưu tiên kỹ năng yếu:** Speaking (1.0) & Writing (2.0) chiếm **2/3 số buổi** ở Chặng 1–2.
5. **Ôn tập ngắt quãng (SRS):** mỗi từ/cấu trúc/lỗi sai đều thành thẻ ôn lại tự động.
6. **Làm ít – chữa kỹ:** mỗi câu sai phải gắn **lý do sai** (từ vựng / ngữ pháp / nối âm / bẫy paraphrase / hết giờ).
7. **Bài học tuần tự, không gắn ngày:** lỡ 1 ngày thì bài **không bị bỏ qua** — hôm sau học tiếp đúng bài còn dang dở.

### 1.2. Cấu trúc chuẩn 1 buổi học 60 phút

```mermaid
flowchart LR
    A["Điểm danh + Warm-up\n3'"] --> B["Video dạy trước\n~10'"]
    B --> C["Quiz kiểm tra hiểu\n2'"]
    C --> D["Luyện có hướng dẫn\n20'"]
    D --> E["Sản phẩm đầu ra\n(nói/viết/nghe/đọc)\n17'"]
    E --> F["Chữa lỗi + AI feedback\n6'"]
    F --> G["Exit ticket + thẻ SRS\n2'"]
```

| Bước | Thời gian | Mô tả | Hoàn thành khi |
| :--- | :---: | :--- | :--- |
| 1. Warm-up | 3' | Ôn 5 thẻ SRS đến hạn + nhắc mục tiêu buổi | Lật đủ 5 thẻ |
| 2. **Video dạy trước** | **~10'** | Video 8–12' có 2–3 câu hỏi checkpoint; bấm **📝** để lưu ghi chú gắn mốc giờ (`▶ mm:ss`) | Xem ≥ 80% & trả lời checkpoint |
| 3. Quiz hiểu bài | 2' | 3 câu trắc nghiệm nhanh về nội dung video | Làm xong (không cần đúng hết) |
| 4. Luyện có hướng dẫn | 20' | Bài tập theo kỹ năng (xem 1.3) | Nộp bài |
| 5. Sản phẩm đầu ra | 17' | Ghi âm / viết đoạn / chép chính tả / đọc bấm giờ | Nộp sản phẩm |
| 6. Chữa lỗi | 6' | AI chấm theo tiêu chí IELTS + người học tự sửa 1 lần | Xem feedback, lưu lỗi vào Sổ lỗi & mục *Lỗi của tôi* trong ghi chú |
| 7. Exit ticket | 2' | Viết **Tóm tắt 1 câu** bằng lời của mình vào ghi chú Cornell + tự đánh giá (1–5) + sinh thẻ SRS | Nhập xong tóm tắt & bấm "Hoàn thành buổi" → **điểm danh xanh** |

### 1.3. Mẫu buổi học theo kỹ năng

| Kỹ năng | Video dạy trước (~10') | Luyện có hướng dẫn (20') | Sản phẩm đầu ra (17') | Cách chấm |
| :--- | :--- | :--- | :--- | :--- |
| 🗣️ **Speaking** | 2–3 âm IPA / cấu trúc trả lời / chiến thuật Part 1-2-3 | Nghe mẫu → **Shadowing** từng câu, so sóng âm | Ghi âm 3–5 câu (C1) → Part 1/2/3 (C3–5) | Pronunciation score từng âm + AI chấm FC · LR · GRA · PR |
| ✍️ **Writing** | 1 chủ điểm ngữ pháp / bố cục đoạn / dạng Task 1-2 | Bài tập điền, sửa câu, ghép câu | Viết 6–8 câu → đoạn 80–150 từ → Task 1/2 | AI chấm TR/TA · CC · LR · GRA + highlight lỗi |
| 🎧 **Listening** | Kỹ thuật nghe / dạng câu hỏi / từ vựng bài nghe | Nghe chép chính tả từng câu (dictation) | Nghe & trả lời câu hỏi / 1 Part / Full test (C5) | Chấm tự động + phân loại lỗi (nối âm, số, chính tả) |
| 📖 **Reading** | 15 từ chủ đề / Skim-Scan / chiến thuật dạng bài | Đọc có chú giải, gạch từ khóa | Đọc bấm giờ + trả lời câu hỏi | Chấm tự động + bảng Paraphrase bắt buộc |

### 1.4. Lộ trình 5 chặng trong app

| Chặng | Band | Số buổi | Phân bổ S/W/L/R | Video chủ yếu | Ngôn ngữ giảng | Bài kiểm tra qua chặng |
| :--- | :---: | :---: | :---: | :--- | :--- | :--- |
| 1 · Freshman | 2.0 → 2.5+/3.0 | 54 | 18/18/9/9 | IPA, ngữ pháp A1–A2 | **Tiếng Việt** + ví dụ Anh | Test A2 ≥ 70%, nói 30–45s, đoạn 80–100 từ |
| 2 · Sophomore | 2.5 → 3.5+ | 56 | 18/18/10/10 | Câu phức, 6 chủ đề học thuật, format IELTS | Việt là chính | Đoạn 120–150 từ có câu phức; hiểu format L/R |
| 3 · Junior | 3.5 → 4.5+ | 56 | 14/14/14/14 | Skim/Scan, PEEL, Part 1–2 | Song ngữ | Cambridge L/R 15–18/40; Task 2 ~200 từ |
| 4 · Pre-Senior | 4.5 → 5.5+ | 60 | 15/15/15/15 | Distractors, T/F/NG, A.E.E., 3 Parts | Anh là chính + phụ đề Việt | L/R 20–23/40; W/S ~5.0–5.5 |
| 5 · Senior | 5.5 → 6.0+ | 64 | 16/16/16/16 | Full test, quản lý thời gian | Tiếng Anh | 3 full test liên tiếp: L≥6.5 R≥6.5 W≥5.5 S≥5.5 |

**Lịch tuần mặc định** (tự sinh theo chặng):
- **Chặng 1–2:** T2 Speaking (IPA) · T3 Writing (ngữ pháp) · T4 Listening · T5 Reading & từ vựng · T6 Speaking (chủ đề) · T7 Writing (đoạn ngắn) · CN nghỉ.
- **Chặng 3–5:** T2 Listening · T3 Reading · T4 Writing · T5 Speaking · T6 L/R luân phiên tuần · T7 W/S luân phiên tuần · CN nghỉ/tổng kết.

### 1.5. Ví dụ tuần 1 (Chặng 1) — để seed dữ liệu MVP

| Buổi | Thứ | Kỹ năng | Chủ đề | Video dạy trước (~10', nguồn ưu tiên) |
| :---: | :---: | :--- | :--- | :--- |
| 1 | T2 | Speaking | Âm /iː/ – /ɪ/ + âm cuối /s/ | BBC Learning English *The Sounds of English* (ghép 2–3 clip + phần giải thích tiếng Việt tự sản xuất) |
| 2 | T3 | Writing | Từ loại & câu S-V-O, động từ *to be* | Video tự sản xuất (tham chiếu *Essential Grammar in Use* Unit 1–3, British Council LearnEnglish A1) |
| 3 | T4 | Listening | Số, chữ cái, đánh vần tên | Video tự sản xuất + bài DailyDictation *Short Stories* |
| 4 | T5 | Reading | 15 từ chủ đề *Bản thân & Gia đình* (Oxford 3000 A1) | Video tự sản xuất từ danh sách Oxford 3000 + Cambridge Dictionary audio |
| 5 | T6 | Speaking | Giới thiệu bản thân 4–5 câu | BBC Learning English / English Speaking Success (phần cơ bản) |
| 6 | T7 | Writing | Viết đoạn 80 từ "About me" | Video tự sản xuất: bố cục đoạn văn đơn giản |

---

## 2. Danh sách chức năng

### 2.1. MVP (bắt buộc cho bản đầu) & Phân bổ thiết bị

> Quy ước nơi chạy: **`💻 Windows`** = App Web màn hình rộng trên Windows (học chính 60') · **`📱 Android`** = App `.apk` gọn nhẹ trên điện thoại · **`🔄 Cả hai`** = Có mặt và đồng bộ thời gian thực trên cả 2 thiết bị.

| # | Chức năng | Thiết bị | Mô tả chi tiết |
| :---: | :--- | :---: | :--- |
| F1 | **Onboarding & hồ sơ năng lực** | 🔄 Cả hai | Nhập điểm test đầu vào (L/R/W/S + tiêu chí con), mục tiêu, giờ học ưa thích, múi giờ (mặc định `Asia/Ho_Chi_Minh`), ngày bắt đầu. Hồ sơ đã nạp sẵn điểm 25/12/2026. |
| F2 | **Bản đồ lộ trình** | 💻 Windows *(xem gọn trên 📱)* | 5 chặng × 290 buổi dạng bản đồ/timeline; khóa bài chưa tới; hiển thị % hoàn thành chặng và mốc qua chặng. |
| F3 | **Trạm học "Hôm nay"** | 🔄 Cả hai | Trên **💻 Windows**: thẻ lớn mở buổi học chính 60' + lịch tuần + ghi chú/thẻ đến hạn. Trên **📱 Android**: thẻ nhắc giờ học PC 20:00, nút mở Mic cho PC, ôn nhanh thẻ SRS & ghi chú. |
| F4 | **Lesson Player 60 phút** | 💻 Windows | Trình phát 7 bước chế độ tập trung màn hình rộng (mục 1.2), đồng hồ 60', phím tắt bàn phím, lưu tiến độ đám mây giữa chừng. |
| F5 | **Video dạy trước ~10'** | 💻 Windows *(xem lại mốc trên 📱)* | YouTube IFrame Player API hoặc video tự sản xuất; chia đôi màn hình với khung Ghi chú Cornell bên phải; đo % đã xem, câu hỏi checkpoint, phụ đề Việt/Anh, tốc độ 0.75×–1.25×. |
| F6 | **Điểm danh theo ngày** | 🔄 Cả hai | Tự động điểm danh khi hoàn thành buổi 60' trên PC (hoặc buổi bù 20' trên Android); lịch tháng tô màu (xanh = học đủ, vàng = một phần, xanh dương = học bù, đỏ = lỡ, xám = nghỉ CN). |
| F7 | **Streak & ngày nghỉ** | 🔄 Cả hai | Chuỗi ngày học liên tiếp; Chủ nhật/ngày nghỉ khai báo trước **không làm gãy chuỗi**; 1 "Streak Freeze" mỗi 2 tuần (kích hoạt được từ Android). |
| F8 | **Báo thức nhắc lịch & nhắc lỡ 1 ngày** | 📱 Android *(+ Web Push/Email)* | Báo thức Native Android (`@capacitor/local-notifications` + FCM) nổ chuông kể cả khi tắt PC, cộng Web Push trên Windows & Email; kèm **Buổi bù 20'** làm được ngay trên điện thoại. |
| F9 | **Speaking Studio & Wireless Mic** | 🔄 Cả hai | Luyện Shadowing & chấm phát âm từng âm IPA. Hỗ trợ thu bằng tai nghe PC **hoặc dùng App Android làm Mic không dây** gửi thẳng bản thu + điểm lên màn hình Windows. |
| F10 | **Writing Lab (2 cột chuẩn thi máy)** | 💻 Windows | Editor bàn phím cứng đếm từ & giờ ở cột trái; cột phải hiện chấm AI theo band descriptors + 3 lỗi trọng tâm; bắt buộc gõ lại bản sửa sạch lỗi 1 lần. |
| F11 | **Listening Dictation** | 💻 Windows | Phát từng câu, gõ bàn phím tốc độ cao, so sánh từng từ (diff), phím tắt phát lại câu sai, thống kê lỗi nối âm / số / chính tả. |
| F12 | **Reading Room (2 cột chuẩn thi máy)** | 💻 Windows | Cột trái bài đọc theo CEFR (chạm từ xem IPA + nghĩa + audio), cột phải câu hỏi bấm giờ & bảng Paraphrase bắt buộc sau bài. |
| F13 | **Flashcard SRS (Offline-ready)** | 🔄 Cả hai *(ưu tiên 📱)* | Thẻ từ vựng/cấu trúc/lỗi sai theo thuật toán FSRS, ưu tiên chế độ **Nhìn Việt → Nói to Anh**; tự lưu cache trên Android để ôn 3–5' khi không có mạng. |
| F14 | **Sổ lỗi sai** | 🔄 Cả hai | Tự gom lỗi từ 4 kỹ năng, lọc theo loại lỗi; trên Android có bài luyện nhanh 1–2 phút cho lỗi lặp lại nhiều nhất tuần. |
| F15 | **Thống kê tiến độ** | 💻 Windows *(tóm tắt trên 📱)* | Biểu đồ band ước tính từng kỹ năng theo tuần, số phút học, tỉ lệ đúng, top 5 lỗi lặp lại. |
| F16 | **Kho tài liệu** | 💻 Windows | Danh sách nguồn đã duyệt theo chặng/kỹ năng (mục 5), mỗi buổi chỉ gợi ý **1 nguồn chính + 1 video**. |
| F17 | **Sổ ghi chú thông minh (Cornell Notes)** | 🔄 Cả hai | Trên **💻 Windows**: gõ ghi chú Cornell trực tiếp cạnh video (phím `N` gắn mốc `▶ mm:ss`), xuất PDF/Markdown ("Sổ tay chặng"). Trên **📱 Android**: đọc lại mọi nơi, chạm `▶ mm:ss` xem lại đúng đoạn video, bấm **🙈 Tự kiểm tra** theo chu kỳ **1·3·7·14·30 ngày**, và **📷 chụp ảnh vở tay** đính kèm vào bài. |
| F18 | **Đồng bộ thời gian thực PC ↔ Android** | 🔄 Cả hai | Đồng bộ tức thì qua Supabase Realtime giữa Web Windows và APK Android (trạng thái bài đang học, bản thu Speaking, ghi chú Cornell, tiến độ thẻ SRS và lịch điểm danh). |

### 2.2. Giai đoạn sau (Phase 2–3)
- **Bài kiểm tra qua chặng** (stage gate) & **Mock test** giao diện như thi trên máy.
- **AI Tutor chat** hỏi đáp về bài đang học (giới hạn trong ngữ cảnh bài).
- **Thi thử Speaking với AI examiner** (giọng nói, đủ 3 Part, 11–14 phút).
- **Tự điều chỉnh lộ trình:** nếu 2 tuần liền điểm 1 kỹ năng thấp → tăng buổi kỹ năng đó.
- Báo cáo tuần gửi email mỗi tối Chủ nhật.
- Huy hiệu (badges) theo mốc: 7/30/100 ngày, hoàn thành chặng.

---

## 3. Điểm danh & nhắc lịch (chi tiết)

### 3.1. Quy tắc điểm danh
| Trạng thái ngày | Điều kiện | Màu | Ảnh hưởng streak |
| :--- | :--- | :---: | :--- |
| **Hoàn thành** | Xong đủ 7 bước (hoặc ≥ bước 5 + nộp sản phẩm) | 🟢 | +1 |
| **Một phần** | Xem video ≥ 80% nhưng chưa nộp sản phẩm | 🟡 | Giữ nguyên (không cộng) |
| **Học bù** | Làm "buổi bù 20'" trước 23:59 ngày hôm sau | 🔵 | Khôi phục ngày bị lỡ |
| **Lỡ** | Không có hoạt động trong ngày học | 🔴 | Gãy chuỗi (trừ khi dùng Freeze / học bù) |
| **Nghỉ** | Chủ nhật hoặc ngày nghỉ khai báo trước | ⚪ | Không ảnh hưởng |

> Ngày được tính theo múi giờ người dùng, **cắt ngày lúc 03:00** sáng (học khuya 0h–3h vẫn tính cho hôm trước).

### 3.2. Kịch bản nhắc lịch

```mermaid
stateDiagram-v2
    [*] --> NgayHoc
    NgayHoc --> DaHoc: Hoàn thành buổi
    NgayHoc --> Nhac1: Đến giờ học (mặc định 20:00)
    Nhac1 --> DaHoc: Học
    Nhac1 --> Nhac2: 21:30 chưa học
    Nhac2 --> DaHoc: Học
    Nhac2 --> Lo1Ngay: Hết ngày
    Lo1Ngay --> NhacLo: 07:30 sáng hôm sau
    NhacLo --> HocBu: Làm buổi bù 20' trước 23:59
    NhacLo --> Lo2Ngay: Lại không học
    Lo2Ngay --> EmailLapKeHoach: Email + đề xuất dời lịch
    Lo2Ngay --> Lo3Ngay: Tiếp tục bỏ
    Lo3Ngay --> TaiKhoiDong: Chế độ "Quay lại nhẹ nhàng" (3 buổi 30')
    DaHoc --> [*]
    HocBu --> [*]
```

| Thời điểm | Kênh | Nội dung mẫu |
| :--- | :--- | :--- |
| Giờ học đã chọn (20:00) | Push | "🗣️ Hôm nay là buổi **Speaking – Âm /iː/ /ɪ/**. Video 10' đang chờ bạn!" |
| 21:30 nếu chưa học | Push | "Còn kịp nè! Chỉ cần 10' xem video là giữ được ngày hôm nay 🔥 Streak: 12" |
| **07:30 sau ngày lỡ** | Push + Email | "Hôm qua bạn đã lỡ buổi **Writing**. Làm **buổi bù 20'** trước nửa đêm nay để giữ streak 12 ngày." |
| Lỡ 2 ngày liên tiếp | Email | Tóm tắt bài còn dang dở + nút "Dời lịch 1 tuần" / "Giữ nguyên". |
| Lỡ ≥ 3 ngày | Push + Email | "Chào mừng quay lại 👋 Bắt đầu lại với 3 buổi ngắn 30'." |
| Tối Chủ nhật | Email | Báo cáo tuần + lịch tuần tới. |

- **Không nhắc vào Chủ nhật / ngày nghỉ.** Không gửi quá **3 thông báo/ngày**. Giờ yên lặng **22:30–07:00**.
- **Ưu tiên báo thức trên App Android (`.apk`):** Dùng `@capacitor/local-notifications` đặt báo thức cục bộ kết hợp FCM Push để điện thoại luôn nhắc đúng 20:00, 21:30 và **07:30 sáng sau ngày lỡ** ngay cả khi máy tính Windows đang tắt. Nếu hôm đó bận không mở PC được, người dùng làm **Buổi bù 20'** ngay trên App Android để cứu streak (bài học chính 60' vẫn được bảo toàn thứ tự cho buổi ngồi máy tính tiếp theo).
- Người dùng chỉnh được: giờ nhắc, kênh, tắt từng loại (đồng bộ cài đặt giữa Windows và Android).

---

## 4. Giao diện đa nền tảng: Web Windows & App Android gọn nhẹ

### 4.1. Sơ đồ phân vai 2 thiết bị

```mermaid
flowchart LR
    subgraph WIN["💻 Web App trên Windows (Trạm học chính 60 phút)"]
        WD["🏠 Trạm học hôm nay + Lộ trình 5 chặng"]
        WL["▶️ Lesson Player 60' (2 cột: Video 10' + Ghi chú Cornell)"]
        WW["✍️ Writing / 📖 Reading / 🎧 Dictation (2 cột chuẩn thi máy)"]
        WN["📝 Kho Ghi chú Cornell + Xuất Sổ tay PDF"]
        WD --> WL --> WW --> WN
    end
    DB[("☁️ Supabase\nRealtime Sync")]
    subgraph APK["📱 App Android gọn nhẹ (.APK — 4 tab di động)"]
        AC["📅 Điểm danh, Báo thức & Học bù 20'"]
        AM["🎙️ Thu âm Speaking IPA & Mic không dây cho PC"]
        AS["🃏 Ôn thẻ SRS Offline (Nói to 3–5')"]
        AN["📝 Xem Ghi chú, Tự kiểm tra & 📷 Chụp vở tay"]
    end
    WIN <--> DB <--> APK
```

> **Bộ ảnh demo giao diện đầy đủ cho cả 2 nền tảng** nằm trong [`design/mockups/`](./design/mockups/):
> - **Web trên Windows (màn hình rộng `1440×900`):** [windows-web-mockups.html](./design/mockups/windows-web-mockups.html) (`win-01-dashboard.png`, `win-02-video-notes.png`, `win-03-writing-lab.png`, `win-04-android-sync.png`).
> - **App Android gọn nhẹ (`.apk` 4 tab `390×844`):** [android-apk-mockups.html](./design/mockups/android-apk-mockups.html) (`apk-00-overview.png`, `apk-01-home.png` → `apk-06-alarm.png`).
> - Hướng dẫn phối hợp 2 thiết bị từng bước: [USER_GUIDE.md](./USER_GUIDE.md).

### 4.2. Bố cục màn hình theo từng nền tảng
- **💻 Trên Web Windows (Desktop Widescreen ≥ 1024px — Học chính 60'):**
  - **Dashboard 2 cột + Sidebar trái:** hiển thị thẻ bài học 60' hôm nay (kèm 7 bước), tiến độ 5 chặng, trạng thái kết nối điện thoại Android, lịch điểm danh tuần và danh sách ghi chú/lỗi cần ôn. Có thể cài làm **PWA trên Windows Taskbar** mở như ứng dụng độc lập.
  - **Focus Lesson Player (Bước 2 – Video):** ẩn sidebar, chia màn hình **60% trái (Video 10' + phụ đề song ngữ + checkpoint)** và **40% phải (Khung Ghi chú Cornell cố định)** để vừa xem vừa gõ phím không cần cuộn. Hỗ trợ phím tắt: `Space` (Dừng/Phát), `N` (Chèn mốc giờ `▶ mm:ss`), `←/→` (Tua 5s), `C` (Đổi phụ đề).
  - **Writing Lab & Reading Room (2 cột 50/50 chuẩn Computer-Delivered IELTS):** cột trái là đề bài/bài đọc + khung gõ lại bản sửa sạch lỗi; cột phải là bảng chấm 4 tiêu chí IELTS / câu hỏi + nút lưu 1 chạm vào Ghi chú Cornell.
- **📱 Trên App Android gọn nhẹ (`.apk` cài trực tiếp — 4 tab dưới cùng):**
  - Chỉ giữ đúng **4 tab tinh gọn**: **📅 Điểm danh · 🎙️ Thu âm · 🃏 Ôn thẻ · 📝 Ghi chú** (loại bỏ các màn soạn thảo dài gây chật chội).
  - **📅 Điểm danh:** trạng thái đồng bộ với PC, báo thức Native Android, lịch heatmap tháng và thẻ **Học bù 20'** cứu streak khi không kịp ngồi máy tính.
  - **🎙️ Thu âm:** luyện phát âm lẻ 44 âm IPA hoặc bật chế độ **Mic cho bài học PC** (ghi âm trên điện thoại, kết quả nhảy tức thì lên màn hình Windows).
  - **🃏 Ôn thẻ:** hoạt động cả khi **Offline**, ưu tiên nhìn nghĩa Việt → nói to tiếng Anh trong 3–5 phút rảnh.
  - **📝 Ghi chú:** đọc lại mọi ghi chú đã gõ trên PC, chạm `▶ mm:ss` mở đúng đoạn video, bấm **🙈 Tự kiểm tra**, hoặc **📷 Chụp ảnh vở tay** đính kèm vào bài.

### 4.3. Design system
| Token | Giá trị |
| :--- | :--- |
| Font | **Be Vietnam Pro** (UI, hỗ trợ dấu tiếng Việt) · **Noto Sans** cho ký hiệu IPA · JetBrains Mono cho số liệu |
| Màu kỹ năng | Speaking `#F97316` (cam) · Writing `#8B5CF6` (tím) · Listening `#0EA5E9` (xanh dương) · Reading `#22C55E` (xanh lá) |
| Màu trạng thái | Hoàn thành `#16A34A` · Một phần `#EAB308` · Học bù `#3B82F6` · Lỡ `#DC2626` · Nghỉ `#9CA3AF` |
| Nền | Light `#FAFAF9` / Dark `#0C0A09` — có Dark mode |
| Bo góc / khoảng cách | Radius 16px thẻ, 12px nút · lưới 8px |
| Tương tác | Nút chính ≥ 48px chiều cao; micro-animation khi điểm danh (confetti nhẹ, ≤ 1s) |
| Truy cập | Tương phản WCAG AA, điều khiển bằng bàn phím, phụ đề video bắt buộc |

---

## 5. Nguồn tài liệu & video (đã duyệt)

| Cấp độ tin cậy | Nguồn | Dùng cho |
| :--- | :--- | :--- |
| **Tier 1 – Chính thức** | ielts.org · takeielts.britishcouncil.org · ielts.idp.com · Cambridge English (Write & Improve, sample tests) · IELTS band descriptors công khai | Format đề, tiêu chí chấm, đề mẫu, mock test (link/embed) |
| **Tier 2 – Giáo dục uy tín** | BBC Learning English · British Council LearnEnglish · Cambridge Dictionary · Oxford Learner's Dictionaries (Oxford 3000/5000) · test-english.com · DailyDictation · edX IELTSx (UQ) | Phát âm, ngữ pháp, từ vựng, nghe chép, khóa nền |
| **Tier 3 – Giáo viên IELTS nổi tiếng** | IELTS Liz · IELTS Simon · E2 IELTS · English Speaking Success (Keith) · IELTS Advantage · The IELTS Workshop · Elight / IELTS Fighter (tiếng Việt) | Chiến thuật, bài mẫu, video chuyên đề |
| **Luyện đề** | Study4 · Mini-IELTS · Cambridge IELTS 12–19 (sách bản quyền – người học tự mua) | Chặng 3–5 |

**Quy trình lấy video ~10' cho mỗi bài** (chi tiết bắt buộc ở GEMINI.md):
1. Tìm qua **YouTube Data API v3** trong danh sách kênh đã duyệt, lọc `videoDuration=medium` (4–20') rồi lọc lại theo `contentDetails.duration` **8–12 phút**, đúng CEFR của chặng, có phụ đề.
2. Nếu không có video đạt chuẩn → **tự sản xuất video 10'** (kịch bản + giọng đọc + slide/animation bằng HyperFrames) bám template 4 phần.
3. Người học/Admin duyệt video trong trang Admin trước khi bài mở khóa.

---

## 6. Kiến trúc kỹ thuật (Chung 1 codebase cho Web Windows + APK Android)

| Lớp | Công nghệ | Ghi chú triển khai đa nền tảng |
| :--- | :--- | :--- |
| **Codebase UI chung** | **Next.js (App Router) + TypeScript + Tailwind + shadcn/ui** | Phân nhánh giao diện theo bề mặt: Desktop Widescreen (`/` cho **Web Windows**) và Mobile Companion gọn nhẹ (`/companion` cho **App Android**) dùng chung components, types & Supabase client |
| **Đóng gói App Android** | **Capacitor (`@capacitor/core`, `@capacitor/android`)** | Xuất trực tiếp file **`ielts-daily60.apk`** qua Gradle/Android Studio để cài thẳng lên máy Android cá nhân (miễn phí, không cần Play Store). Dùng `@capacitor/local-notifications`, `@capacitor/push-notifications`, `@capacitor/camera`, `@capacitor/preferences` + IndexedDB cache offline |
| **Web cho Windows** | **Vercel Hosting + Desktop PWA** | Chạy mượt trên Edge/Chrome Windows (hỗ trợ nút "Cài đặt ứng dụng" ghim lên Taskbar Windows), đồng thời cung cấp HTTPS API (`/api/*`) cho cả Web lẫn APK Android gọi về |
| **Backend / DB / Sync** | **Supabase** (Postgres, Auth, Storage, Realtime, `pg_cron`) | Đồng bộ tức thì PC ↔ Android qua **Supabase Realtime** (kênh bài học đang mở, Mic Speaking, ghi chú, điểm danh); ghi âm & ảnh chụp vở lưu Storage bucket private |
| **AI & Phát âm** | **Gemini API** (+ Azure Speech / Gemini Audio) | **Chỉ gọi từ Server (Vercel API / Supabase Edge Functions)** — tuyệt đối không nhúng API key vào bundle `.apk` Android |
| **Video** | YouTube IFrame Player API + video tự sản xuất (HyperFrames) | Theo dõi % xem trên Windows; lưu `timestamp_sec` để mở lại đúng đoạn trên cả Windows & Android |
| **Thông báo** | **Android Local Alarms + FCM Push** + Web Push + Email (Resend) | Báo thức cục bộ trên Android đảm bảo nhắc đúng 20:00 / 21:30 / 07:30 khi lỡ ngày kể cả khi tắt PC hoặc rớt mạng tạm thời |

### 6.1. Mô hình dữ liệu chính
```mermaid
erDiagram
    USERS ||--o{ SKILL_SCORES : has
    USERS ||--o{ CHECKINS : makes
    USERS ||--o{ LESSON_PROGRESS : tracks
    USERS ||--o{ ATTEMPTS : submits
    USERS ||--o{ LESSON_NOTES : writes
    USERS ||--o{ SRS_CARDS : owns
    USERS ||--o{ ERROR_LOG : collects
    USERS ||--o{ REMINDER_SETTINGS : configures
    STAGES ||--o{ LESSONS : contains
    LESSONS ||--|| LESSON_VIDEOS : "has 1"
    LESSONS ||--o{ EXERCISES : includes
    LESSONS ||--o{ RESOURCES : cites
    LESSONS ||--o{ LESSON_PROGRESS : "progressed in"
    LESSONS ||--o{ LESSON_NOTES : "documented in"
    EXERCISES ||--o{ ATTEMPTS : "answered by"
```

Bảng then chốt:
- `lessons(id, stage, order_no 1..290, skill, title, objectives, cefr, weekday_slot)`
- `lesson_videos(lesson_id, source_type[youtube|inhouse], url, channel, duration_sec, cefr, captions_lang[], checkpoints jsonb, approved_at)`
- `lesson_notes(id, user_id, lesson_id, cue_questions jsonb, key_points jsonb, personal_examples text, my_errors jsonb, one_sentence_summary text, video_timestamps jsonb, audio_clip_url, tags text[], review_stage int, next_review_date date, updated_at)`
- `checkins(user_id, local_date, status[done|partial|makeup|missed|rest], minutes, lesson_id)` — unique `(user_id, local_date)`
- `streaks(user_id, current, longest, freezes_left, last_done_date)`
- `reminder_settings(user_id, study_time, timezone, push, email, quiet_start, quiet_end)`
- `notifications_log(user_id, type, sent_at, channel)` — chống gửi trùng

---

## 7. Lộ trình phát triển

| Giai đoạn | Thời gian | Kết quả |
| :--- | :---: | :--- |
| **P0 – Nền móng Web + Android** | Tuần 1 | Khởi tạo Next.js + Supabase + tích hợp Capacitor Android, Auth dùng chung, design system, cấu hình xuất thử file `.apk` đầu tiên |
| **P1 – Trạm học Windows MVP** | Tuần 2–3 | Giao diện Web Windows màn rộng: Dashboard, Lesson Player 2 cột (Video 10' + Ghi chú Cornell phím `N`), Điểm danh & Streak, seed **Chặng 1 tuần 1–2** (12 buổi) |
| **P2 – APK Trợ lý Android & Báo thức** | Tuần 4 | Giao diện Android 4 tab gọn nhẹ + báo thức Native Android (20:00, 21:30, 07:30 khi lỡ 1 ngày) + Buổi học bù 20' trên điện thoại + Email |
| **P3 – Kỹ năng sâu & Đồng bộ Mic/Offline** | Tuần 5–7 | Writing/Reading 2 cột trên Windows, Speaking Studio + Mic không dây từ Android → PC, Ôn thẻ SRS offline trên Android, Tự kiểm tra ghi chú `1·3·7·14·30` ngày |
| **P4 – Nội dung đủ Chặng 1–2** | Tuần 8–10 | 110 buổi + video, xuất Sổ tay chặng PDF, stage gate test Chặng 1 |
| **P5 – Mở rộng** | Sau đó | Chặng 3–5, mock test thi máy đầy đủ trên Windows, AI examiner, widget màn hình chính Android |

> **Mẹo vận hành:** app chỉ cần **đi trước người học 2 tuần nội dung** — không cần soạn đủ 290 buổi trước khi bắt đầu học. Đề xuất ngày học đầu tiên: **Thứ 2, 28/12/2026**.

---

## 8. Tiêu chí nghiệm thu MVP
- [ ] **Web Windows:** mở trên trình duyệt/PWA Windows hiển thị đúng bố cục màn hình rộng 2–3 cột; bấm `Enter` vào thẳng buổi học 60' tiếp theo trong < 3 giây.
- [ ] **APK Android:** xuất được file `.apk` cài trực tiếp lên điện thoại Android, mở vào giao diện 4 tab gọn nhẹ trong < 1.5 giây, ôn được thẻ SRS & xem lại ghi chú khi tắt Wi-Fi/4G.
- [ ] Mỗi bài có đúng **1 video 8–12'** đã duyệt; trên Windows vừa xem video vừa bấm phím `N` lưu mốc giờ `▶ mm:ss` vào khung Ghi chú Cornell bên phải và đồng bộ sang điện thoại Android ngay lập tức.
- [ ] Hoàn thành buổi 60' trên Windows → ô ngày chuyển 🟢 trên cả Windows & Android, streak +1 (kiểm thử qua mốc 03:00 & múi giờ).
- [ ] Bỏ 1 ngày không học trên PC → **07:30 sáng hôm sau điện thoại Android nổ thông báo báo thức** (kể cả khi tắt PC) + mở được **Buổi bù 20'** ngay trên điện thoại để cứu streak.
- [ ] Chủ nhật không có thông báo trên cả 2 thiết bị, streak không gãy.
- [ ] Speaking thu âm từ tai nghe PC hoặc từ **Mic App Android** → điểm phát âm + feedback hiện trên màn hình trong < 30 giây.
- [ ] Writing gõ trên giao diện 2 cột Windows → có chấm 4 tiêu chí + bắt buộc gõ lại bản sửa sạch lỗi + lỗi tự đồng bộ sang Sổ lỗi & thẻ SRS trên Android.
