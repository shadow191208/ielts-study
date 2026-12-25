# HƯỚNG DẪN SỬ DỤNG — IELTS Daily 60 (Web Windows + App Android .APK)

> Dành cho người học: **Nguyễn Bảo Nam** (Overall 2.0 → mục tiêu 6.0).
> Hệ thống gồm **2 thiết bị đồng bộ tức thì** qua đám mây, mỗi thiết bị đảm nhận đúng việc nó làm tốt nhất:
> - 💻 **App Web trên Windows (Trạm học chính 60 phút):** màn hình lớn 2 cột + bàn phím cứng để xem video dạy trước ~10', gõ ghi chú Cornell tốc độ cao, luyện Writing/Reading/Listening giống hệt giao diện thi IELTS trên máy tính.
> - 📱 **App Android gọn nhẹ (`.apk` cài trực tiếp lên điện thoại):** chỉ 4 tab tinh gọn (*📅 Điểm danh · 🎙️ Thu âm · 🃏 Ôn thẻ · 📝 Ghi chú*) chuyên nổ báo thức nhắc học & nhắc khi lỡ 1 ngày (kể cả khi tắt PC), học bù 20' cứu streak, làm Mic thu âm Speaking, ôn thẻ SRS offline và xem lại ghi chú mọi nơi.
>
> Bộ ảnh demo giao diện: [`design/mockups/windows-web-mockups.html`](./design/mockups/windows-web-mockups.html) (Web Windows) và [`design/mockups/android-apk-mockups.html`](./design/mockups/android-apk-mockups.html) (APK Android).

---

## 1. Hành trình phối hợp Điện thoại Android + Máy tính Windows trong 1 ngày

```mermaid
flowchart LR
    M["📱 Sáng / Trưa rảnh (4')\nMở APK Android ôn 18 thẻ SRS\n(Offline · Nói to tiếng Anh)"] --> A["📱 19:55 Báo thức Android\nNhắc bật máy tính Windows\nchuẩn bị vào buổi học 60'"]
    A --> W1["💻 20:00 Mở Web Windows\nBấm Enter vào Trạm học\n① Warm-up 3' → ② Video 10' + Ghi chú Cornell (phím N)"]
    W1 --> W2["💻 ③ Quiz 2' → ④ Luyện 20'\n→ ⑤ Sản phẩm 17' (Gõ phím PC\nhoặc dùng 📱 Android làm Mic)"]
    W2 --> W3["💻 ⑥ Chữa lỗi 6' → ⑦ Gõ Tóm tắt 1 câu\n✅ Điểm danh 🟢 đồng bộ sang Android"]
```

### Bảng hướng dẫn từng màn hình demo

#### A. Trên Máy tính Windows — Trạm học chính 60 phút
| Màn hình | Ảnh demo | Bạn thao tác gì |
| :--- | :--- | :--- |
| **Trạm học hôm nay** | `win-01-dashboard.png` | Mở trình duyệt (hoặc icon PWA trên Taskbar Windows), kiểm tra bài học hôm nay, tiến độ 5 chặng, trạng thái kết nối điện thoại Android rồi bấm **`Enter`** vào học. |
| **Video 10' + Ghi chú Cornell chia đôi** | `win-02-video-notes.png` | Bên trái xem video dạy trước ~10' (có phụ đề Việt–Anh & câu hỏi Checkpoint); bên phải là khung **Ghi chú Cornell cố định**. Bấm phím **`N`** để chèn ngay mốc giờ (`▶ 03:02`) mà không cần rê chuột hay cuộn trang. |
| **Writing / Reading 2 cột chuẩn thi máy** | `win-03-writing-lab.png` | Cột trái xem đề/bài đọc & gõ bài viết bằng bàn phím máy tính; cột phải xem chấm AI 4 tiêu chí + 3 lỗi trọng tâm, bấm **Lưu vào Ghi chú** rồi gõ lại bản sửa sạch lỗi ngay bên trái. |
| **Kho Ghi chú & Tự kiểm tra** | `win-04-android-sync.png` | Bật **`🙈 Tự kiểm tra`** để che cột đáp án bên phải (bấm `Space` để lật từng câu), hoặc xuất **Sổ tay Chặng (PDF)** trước kỳ kiểm tra qua chặng. |

#### B. Trên Điện thoại Android (`.APK` gọn nhẹ — 4 tab di động)
| Tab / Màn hình | Ảnh demo | Bạn thao tác gì |
| :--- | :--- | :--- |
| **📅 Điểm danh & Đồng bộ PC** | `apk-01-home.png` | Xem nhanh chuỗi 🔥 streak, trạng thái bài tối nay trên PC, số thẻ SRS và số ghi chú đến hạn xem lại. |
| **🎙️ Thu âm Speaking & Mic PC** | `apk-02-speaking.png` | Bật **Mic cho bài học PC** để cầm điện thoại thu âm nét rồi đẩy thẳng điểm IPA lên màn hình Windows; hoặc luyện lẻ 44 âm IPA lúc rảnh. |
| **📝 Sổ ghi chú & Chụp vở tay** | `apk-03-notes.png` | Tìm lại mọi ghi chú đã gõ trên Windows trong tích tắc; bấm **📷 Chụp vở tay** nếu bạn có viết sơ đồ ra giấy để đính kèm vào bài học. |
| **Chi tiết Cornell di động** | `apk-04-note-detail.png` | Xem lại bảng Cornell khi nằm trên giường/đi đường, chạm **`▶ 03:02`** để phát lại đúng câu giảng trong video, nghe lại ghi âm của chính mình, bấm **`🙈 Bật Tự kiểm tra`**. |
| **🃏 Ôn thẻ SRS (Offline)** | `apk-05-srs.png` | Ôn từ vựng & lỗi sai mọi lúc kể cả khi không có Wi-Fi/4G: nhìn nghĩa tiếng Việt → **nói to tiếng Anh** → lật thẻ chấm *Quên / Khó / Nhớ / Dễ*. |
| **🔔 Báo thức lỡ ngày & Học bù 20'** | `apk-06-alarm.png` | Nếu hôm trước bạn bận không mở PC được, **07:30 sáng** điện thoại nổ thông báo mời làm **Buổi bù 20'** ngay trên Android để cứu chuỗi streak! |

### Phím tắt tăng tốc khi học trên Web Windows
| Phím | Tác dụng trong buổi học 60 phút |
| :---: | :--- |
| `Enter` | Bắt đầu ngay buổi học hôm nay từ màn hình chính |
| `Space` | Tạm dừng / Phát tiếp video (hoặc lật xem đáp án trong chế độ `🙈 Tự kiểm tra`) |
| `N` | Tạo dòng ghi chú mới gắn tự động mốc thời gian video hiện tại (`▶ mm:ss`) |
| `←` / `→` | Tua lùi / tiến video hoặc câu nghe Dictation 5 giây |
| `C` | Chuyển chế độ phụ đề video (Song ngữ Việt+Anh / Chỉ Anh / Tắt) |
| `Ctrl + Enter` | Nộp bài tập / Nộp bản viết lại để chuyển sang bước tiếp theo |

### Xử lý thông minh khi bạn bận hoặc lỡ 1 ngày học
| Tình huống | Hệ thống (Android + Windows) làm gì | Bạn nên làm gì |
| :--- | :--- | :--- |
| **20:00** đến giờ học | Điện thoại Android đổ báo thức nhắc mở PC | Ngồi vào máy tính Windows học trọn 60' |
| **21:30** vẫn chưa mở PC | Điện thoại nhắc nhẹ lần 2 | Nếu quá bận không bật PC được, mở video xem trước 10' để giữ trạng thái 🟡 |
| **Lỡ trọn 1 ngày** | **07:30 sáng hôm sau**: Android nổ thông báo + gửi Email | Bấm **Làm buổi bù 20'** ngay trên điện thoại trước 23:59 → ô đỏ 🔴 thành xanh dương 🔵, giữ nguyên streak. Tối về mở PC vẫn học tiếp đúng bài chính 60' (không bị mất bài!). |
| **Lỡ 2–3+ ngày** | Gửi Email đề xuất dời lịch / bật "Quay lại nhẹ nhàng" | Học 3 buổi khởi động lại 30' trên PC để lấy lại đà |

---

## 2. Cách GHI BÀI để không tốn giờ mà xem lại cực nhanh

### 2.1. Quy trình "Gõ trên Windows — Xem lại trên Android"
1. **Trong 10 phút xem video trên Windows (`win-02-video-notes.png`):** Tay trái đặt sẵn phím `N`. Khi thấy công thức ngữ pháp hoặc cách đặt lưỡi phát âm quan trọng, bấm `N` → gõ 1 dòng ngắn gọn vào khung bên phải. App tự gắn nút **`▶ mm:ss`** và lưu tức thì lên đám mây.
2. **Trong 40 phút luyện & chữa lỗi (`win-03-writing-lab.png`):** Không cần gõ tay lại các lỗi sai — chỉ cần bấm nút **`📝 Lưu vào Ghi chú Cornell`** cạnh nhận xét của AI, cặp `câu sai → câu đúng` tự động điền vào mục **❌→✅ Lỗi của tôi**.
3. **Trong 2 phút cuối buổi (Bước 7 – Exit ticket):** Tự gõ **1 câu tóm tắt bằng lời đời thường của bạn** vào ô cuối trang Cornell để chốt điểm danh buổi học.
4. **Bổ sung từ điện thoại Android (`apk-03-notes.png`):** Nếu bạn thích nháp thêm ra vở giấy, mở tab **📝 Ghi chú** trên điện thoại → bấm **📷 Chụp vở tay** để lưu chung vào đúng buổi học đó.

### 2.2. Khung ghi chú Cornell rút gọn (chuẩn cho mọi buổi học)
```
┌──────────────────────┬────────────────────────────────────────────┐
│ ❓ CÂU HỎI GỢI NHỚ     │ 📌 Ý CHÍNH (tối đa 3 ý, mỗi ý gắn ▶ mm:ss)  │
│ (1–2 câu hỏi ngắn để   │ 💬 VÍ DỤ CỦA TÔI (1–2 câu về chính đời bạn) │
│  tự đố mình trên đt)   │ ❌→✅ LỖI CỦA TÔI (đồng bộ từ AI feedback)  │
├──────────────────────┴────────────────────────────────────────────┤
│ ✍️ TÓM TẮT 1 CÂU — tự diễn đạt bằng lời của bạn (bắt buộc cuối buổi) │
└───────────────────────────────────────────────────────────────────┘
```

---

## 3. Cách NHỚ BÀI lâu (4 cơ chế chống quên)

1. **Diễn đạt lại bằng lời của mình (Feynman — trên Web Windows):** Ô *Tóm tắt 1 câu* cuối mỗi buổi buộc não bạn tự tổng hợp lại bài vừa học thay vì xem thụ động.
2. **Ôn thẻ SRS "Nói to" trong thời gian chết (trên APK Android — `apk-05-srs.png`):** Vì điểm Speaking đầu vào đang là **1.0**, mỗi sáng/trưa bạn chỉ cần rút điện thoại ra 4 phút, nhìn nghĩa tiếng Việt và **nói thành tiếng câu/từ tiếng Anh** trước khi lật thẻ (dùng được cả khi không có mạng). Thẻ nào bấm *Quên* 3 lần sẽ hiện nút mở lại đúng mốc video gốc `▶ mm:ss`.
3. **Gợi nhớ chủ động theo chu kỳ `1 · 3 · 7 · 14 · 30 ngày` (`🙈 Tự kiểm tra`):** Vào các mốc ngày 1, 3, 7, 14, 30 sau buổi học, App Android và Web Windows tự động đẩy trang ghi chú đó lên mục *"Đến hạn xem lại hôm nay"*. Khi mở ra, cột đáp án bên phải bị che mờ — bạn phải nhìn cột **❓ Câu hỏi gợi nhớ** bên trái và tự trả lời trước khi mở xem.
4. **Viết lại sạch lỗi & Sổ tay chặng (trên Web Windows):** Mọi bài Writing đều bắt buộc gõ lại bản hoàn chỉnh sạch lỗi 1 lần ngay tại chỗ; cuối mỗi chặng (54–64 buổi), bấm **Xuất Sổ tay Chặng (PDF)** gom toàn bộ *Tóm tắt 1 câu* + *Lỗi của tôi* để ôn tổng kết trước bài thi lên chặng mới.

---

## 4. Cài đặt nhanh trên 2 thiết bị (khi app hoàn thành)
- **Trên Windows 10/11:** Mở đường link Web App bằng Microsoft Edge hoặc Chrome → bấm biểu tượng **Cài đặt ứng dụng (Install App)** trên thanh địa chỉ → ghim **IELTS Daily 60** xuống thanh Taskbar để mở toàn màn hình như phần mềm độc lập.
- **Trên điện thoại Android:** Tải file **`ielts-daily60.apk`** được xuất từ dự án → chạm cài đặt trực tiếp → cấp quyền **Thông báo / Báo thức chính xác** (để nhắc học đúng 20:00 & 07:30 khi lỡ ngày) và quyền **Microphone** (để thu âm Speaking). Đăng nhập cùng 1 tài khoản với máy tính Windows là cả hai tự đồng bộ tức thì.
