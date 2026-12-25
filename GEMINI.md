# GEMINI.md — Quy tắc dự án "IELTS Daily 60"

> File này là **luật bắt buộc** cho mọi agent/AI khi thiết kế, code, và soạn nội dung cho web app tự học IELTS.
> Kế hoạch sản phẩm đầy đủ: [PLANS.md](./PLANS.md) · Hướng dẫn sử dụng, ghi bài & nhớ bài: [USER_GUIDE.md](./USER_GUIDE.md) · Ảnh demo UI: [`design/mockups/`](./design/mockups/). Khi các tài liệu khác mâu thuẫn với GEMINI.md → **GEMINI.md thắng**.

---

## 1. Hồ sơ người học (luôn thiết kế xoay quanh hồ sơ này)

| Mục | Giá trị |
| :--- | :--- |
| Người học | Nguyễn Bảo Nam — người Việt, tự học tại nhà |
| Test đầu vào (25/12/2026) | **Overall 2.0** · Listening 2.5 (5/30) · Reading 3.0 (6/27) · Writing 2.0 (TR2 CC2 LR2 GRA2) · **Speaking 1.0** (FC1 LR1 GRA1 PR1) |
| CEFR hiện tại | ~**A1** (sản sinh) / **A1–A2** (tiếp nhận) |
| Mục tiêu | Overall **6.0** = L 6.5 · R 6.5 · W 5.5 · S 5.5 (~12 tháng) |
| Thời gian | **Đúng 60 phút/buổi, 6 buổi/tuần, Chủ nhật nghỉ** |
| Kiểu học | **1 buổi = 1 kỹ năng**, mỗi buổi có **1 video dạy trước ~10 phút** |
| Hệ thiết bị | **App Web trên Windows** (học buổi chính 60', gõ ghi chú Cornell & luyện đề 2 cột) + **App Android `.apk` gọn nhẹ** (nhắc lịch/báo thức, điểm danh & học bù 20', thu âm Speaking, ôn thẻ SRS offline & xem lại ghi chú) |
| Lộ trình | 5 chặng TIW: Freshman (54) → Sophomore (56) → Junior (56) → Pre-Senior (60) → Senior (64) = **290 buổi** |

### Hệ quả bắt buộc với thiết kế
1. **Speaking là ưu tiên số 1, Writing số 2.** Chặng 1–2: mỗi tuần 2 buổi Speaking + 2 buổi Writing + 1 Listening + 1 Reading.
2. **Không bao giờ đưa đề IELTS thật vào Chặng 1.** Chặng 1 chỉ dùng nội dung A1–A2; format IELTS bắt đầu từ cuối Chặng 2.
3. **Tổng thời lượng bài ≤ 60 phút** (cộng thời gian ước tính từng bước). Video **8–12 phút**, không bao giờ > 12'.
4. **Mỗi bài chỉ 1 nguồn chính + 1 video.** Không liệt kê 5–10 link gây ngợp.
5. **Câu chữ ngắn, rõ, tiếng Việt** ở Chặng 1–2. Mỗi màn hình chỉ 1 nhiệm vụ.
6. **Khen cụ thể, sửa lỗi nhẹ nhàng:** feedback tối đa **3 lỗi quan trọng nhất** mỗi lần, mỗi lỗi có ví dụ sửa đúng.

### Ngôn ngữ giảng dạy theo chặng
| Chặng | Giải thích | Ví dụ / bài tập | Phụ đề video |
| :--- | :--- | :--- | :--- |
| 1 Freshman | 100% tiếng Việt | Tiếng Anh A1–A2 | Việt + Anh |
| 2 Sophomore | ~80% Việt | A2–B1 | Việt + Anh |
| 3 Junior | Song ngữ 50/50 | B1 | Anh (có Việt) |
| 4 Pre-Senior | ~80% Anh | B1–B2 | Anh |
| 5 Senior | 100% Anh (chú thích Việt khi cần) | B2 | Anh |

### Lỗi đặc trưng của người Việt — phải có bài/feedback nhắm thẳng vào
- **Phát âm:** nuốt âm cuối (`-s/-es`, `-ed`, `/t/ /d/ /k/`), /θ/ /ð/ → /t/ /d/ hoặc /th/, /ʃ/ vs /s/, /iː/ vs /ɪ/, /æ/ vs /e/, thiếu trọng âm từ, đọc từng từ rời không nối âm, ngữ điệu đều đều.
- **Ngữ pháp:** thiếu động từ *to be*, không chia động từ theo chủ ngữ ngôi 3, sai thì quá khứ, thiếu/thừa mạo từ *a/an/the*, quên số nhiều, dịch word-by-word từ tiếng Việt, câu quá dài không dấu câu.

---

## 2. Quy tắc phương pháp học

- Mỗi buổi luôn theo **7 bước**: Warm-up 3' → **Video ~10'** → Quiz 2' → Luyện có hướng dẫn 20' → Sản phẩm đầu ra 17' → Chữa lỗi 6' → Exit ticket 2'.
- **Mỗi buổi phải có sản phẩm đầu ra** (file ghi âm, đoạn viết, bản chép chính tả, bài đọc có đáp án). Không có bài "chỉ xem".
- Mọi lỗi sai → tự động vào **Sổ lỗi** với nhãn: `vocab | grammar | pronunciation | linking | paraphrase_trap | spelling | time`.
- Mọi từ/cấu trúc mới → tạo thẻ **SRS** (có IPA, audio, câu ví dụ, nghĩa tiếng Việt).
- Bài học **tuần tự theo `order_no`**, không gắn cứng vào ngày. Lỡ ngày ⇒ hôm sau học tiếp bài dang dở, **không nhảy cóc**.
- Qua chặng chỉ khi đạt **mốc qua chặng** (stage gate) trong PLANS.md §1.4; không đạt → sinh 1 tuần ôn tập nhắm vào top lỗi.
- Chấm Writing/Speaking **luôn bám IELTS Public Band Descriptors** (bản công khai hiện hành) — trả điểm từng tiêu chí + band ước tính, ghi rõ "ước tính, không phải điểm thi chính thức".

### 2.1. Quy tắc Ghi bài & Nhớ bài (Sổ ghi chú Cornell & Chu trình ghi nhớ)
- **Mỗi buổi học tự sinh 1 trang ghi chú Cornell rút gọn** gắn với `lesson_id`, gồm 3 vùng:
  1. **Cột phải – Nội dung chính:** tối đa **3 ý chính** (khớp 3 ý của video, mỗi ý gắn mốc `▶ mm:ss` để chạm tua lại đúng đoạn video), **Ví dụ của chính người học** (gắn với đời sống cá nhân, không chép nguyên xi ví dụ mẫu), và **Lỗi của tôi** (sai → đúng, đồng bộ một chạm từ AI feedback / Sổ lỗi).
  2. **Cột trái – Câu hỏi gợi nhớ (Cue questions):** viết dạng câu hỏi ngắn (vd. *"/θ/ khác /t/ ở đâu?"*) để phục vụ tự kiểm tra.
  3. **Đáy trang – Tóm tắt 1 câu (Feynman summary):** người học tự diễn đạt bằng lời của mình ở bước 7 (Exit ticket) — **bắt buộc có** mới hoàn tất điểm danh buổi học.
- **Đa phương thức ghi bài nhưng không gây xao nhãng:** hỗ trợ bấm `📝` ghi chú ngay khi xem video (tự gắn `timestamp_sec` và đánh dấu chấm vàng trên thanh tiến trình), bôi đen từ/câu để lưu, đính kèm đoạn ghi âm giọng đọc của mình hoặc ảnh chụp vở tay.
- **4 cơ chế nhớ lâu bắt buộc trong luồng ôn tập:**
  - *Active Recall:* nút **🙈 Tự kiểm tra** trong trang ghi chú che cột phải, chỉ hiện cột *Câu hỏi gợi nhớ*.
  - *Spaced Repetition:* thẻ SRS ôn hàng ngày (FSRS/SM-2) **và** lịch nhắc xem lại cả trang ghi chú theo chu kỳ **1 · 3 · 7 · 14 · 30 ngày**.
  - *Production-first:* với hồ sơ Speaking 1.0, màn ôn thẻ ưu tiên chế độ **Nghe/Nhìn nghĩa Việt → Nói to tiếng Anh** trước khi lật thẻ. Thẻ bị bấm *Quên* ≥ 3 lần phải hiện link mở lại đúng ghi chú + mốc video gốc.
  - *Tổng hợp theo chặng:* tự động gom tất cả *Tóm tắt 1 câu* + *Lỗi của tôi* thành **"Sổ tay chặng"** (xuất được Markdown/PDF) để ôn trước bài kiểm tra qua chặng.

---

## 3. Quy tắc lấy tài liệu từ Internet ("chuẩn nhất")

### 3.1. Thứ tự ưu tiên nguồn (chỉ dùng nguồn trong danh sách; nguồn mới phải được thêm vào đây trước)
1. **Tier 1 – Chính thức:** ielts.org, takeielts.britishcouncil.org, ielts.idp.com / idp.com, Cambridge University Press & Assessment (cambridgeenglish.org, Write & Improve), IELTS public band descriptors.
2. **Tier 2 – Giáo dục uy tín:** bbc.co.uk/learningenglish, learnenglish.britishcouncil.org, dictionary.cambridge.org, oxfordlearnersdictionaries.com (Oxford 3000/5000), test-english.com, dailydictation.com, edX IELTSx (University of Queensland), youglish.com.
3. **Tier 3 – Giáo viên IELTS nổi tiếng:** ieltsliz.com, ielts-simon.com, E2 IELTS, English Speaking Success (Keith O'Hare), IELTS Advantage, The IELTS Workshop (theieltsworkshop.com, onthiielts.com.vn), Elight, IELTS Fighter, Rachel's English, Sounds American.
4. **Luyện đề:** study4.com, mini-ielts.com, ieltsonlinetests.com (chỉ luyện thêm, ghi chú độ khó có thể khác đề thật).

### 3.2. Luật kiểm chứng
- Thông tin về **format đề, thời gian, cách chấm** → chỉ lấy từ Tier 1. Mâu thuẫn giữa các nguồn → Tier 1 thắng.
- Mỗi tài liệu lưu: `title, url, publisher, tier, skill, cefr, stage, retrieved_at, license_note`.
- **Kiểm tra link còn sống** (HTTP 200) khi thêm và chạy job kiểm tra định kỳ hàng tuần; link chết → đánh dấu và thay nguồn.
- **Không bịa URL, không bịa trích dẫn.** Nếu chưa xác minh được → để trống và ghi `TODO: verify`.
- Kiểm tra **trình độ CEFR** của tài liệu khớp chặng (dùng Oxford 3000/5000 / CEFR level của nguồn). Không đưa B2 vào Chặng 1.

### 3.3. Bản quyền
- **Chỉ link hoặc embed chính thức** (YouTube IFrame, trang web gốc). **Không tải xuống, cắt ghép, re-upload** video/audio/PDF có bản quyền (Cambridge IELTS, sách giáo trình, video YouTube).
- Bài tập trong app phải là **nội dung tự soạn (original)**, có thể *lấy cảm hứng* từ chủ điểm của sách nhưng không chép nguyên văn.
- Luôn hiển thị nguồn + tên tác giả/kênh dưới mỗi tài liệu/video.

---

## 4. Quy tắc video dạy trước (~10 phút/bài)

### 4.1. Tiêu chuẩn bắt buộc
| Tiêu chí | Yêu cầu |
| :--- | :--- |
| Số lượng | **Đúng 1 video chính** cho mỗi bài học (290 bài ⇒ 290 video) |
| Thời lượng | **8:00 – 12:00**, mục tiêu 10:00 |
| Trình độ | Khớp CEFR của chặng; tốc độ nói chậm–vừa ở Chặng 1–2 |
| Phụ đề | Bắt buộc (theo bảng ngôn ngữ §1) |
| Nội dung | Chỉ dạy **đúng mục tiêu của bài** — không lan man |
| Checkpoint | 2–3 câu hỏi chèn theo timestamp (app tự dừng video để hỏi) |
| Duyệt | `approved_at` phải có giá trị trước khi bài mở khóa |

### 4.2. Quy trình chọn video
1. **Tìm video có sẵn** bằng YouTube Data API v3 (`search.list`, `videoDuration=medium`), **chỉ trong kênh Tier 2–3 ở §3.1**, rồi lấy `videos.list` → lọc `contentDetails.duration` 8–12', có caption, cho phép embed (`status.embeddable = true`).
2. Chấm điểm phù hợp: đúng chủ đề (bắt buộc) > đúng CEFR > giọng Anh-Anh (ưu tiên cho IELTS) > lượt xem/độ mới.
3. Nếu video có sẵn ngắn hơn 8' nhưng rất chuẩn (vd. BBC *The Sounds of English*, *6 Minute English*) → được phép **ghép phần mở đầu/giải thích tiếng Việt tự sản xuất** quanh video embed để tổng đủ ~10', nhưng không cắt/sửa video gốc.
4. **Không có video đạt chuẩn → tự sản xuất** video 10' (kịch bản AI soạn → người duyệt → giọng đọc TTS → dựng bằng HyperFrames). Ưu tiên cách này cho Chặng 1–2 vì cần giảng tiếng Việt.

### 4.3. Template kịch bản video tự sản xuất (10 phút)
| Mốc | Phần | Nội dung |
| :--- | :--- | :--- |
| 0:00–0:30 | Mục tiêu | "Hôm nay bạn sẽ học được…" (1 câu) + bạn sẽ làm gì sau video |
| 0:30–6:30 | Dạy chính | Tối đa **3 ý**; mỗi ý: giải thích → 2 ví dụ → nhắc lại |
| 6:30–8:30 | Lỗi người Việt hay mắc | So sánh SAI vs ĐÚNG, có audio mẫu |
| 8:30–9:30 | Thử nhanh | 2 câu hỏi checkpoint (dừng video) |
| 9:30–10:00 | Tóm tắt + nhiệm vụ | 3 gạch đầu dòng + "Giờ hãy vào phần luyện tập" |

Video Speaking/phát âm phải có: khẩu hình/vị trí lưỡi, từ ví dụ có IPA, cặp tối thiểu (minimal pairs), phần nhại theo (repeat after me).

---

## 5. Quy tắc điểm danh & nhắc lịch

- **Điểm danh = hoàn thành buổi** (đủ 7 bước, tối thiểu phải nộp sản phẩm đầu ra). Chỉ mở app **không** tính là điểm danh.
- Ngày tính theo múi giờ người dùng (mặc định `Asia/Ho_Chi_Minh`), **ranh giới ngày 03:00**. Unique `(user_id, local_date)`.
- **Chủ nhật & ngày nghỉ đã khai báo:** không nhắc, không gãy streak.
- **Nhắc trong ngày:** giờ học đã chọn (mặc định 20:00) và lần 2 lúc 21:30 nếu chưa học — ưu tiên nổ chuông qua **Native Android Local Notifications / FCM Push** trên điện thoại để người học luôn nhận được kể cả khi chưa bật máy tính Windows.
- **Lỡ 1 ngày → bắt buộc nhắc** lúc 07:30 sáng hôm sau qua thông báo Native Android + Email, kèm nút **"Học bù 20'"** (video tóm tắt 5' + 1 bài luyện ngắn 15' làm được ngay trên điện thoại Android hoặc trên Windows) có hạn đến 23:59 hôm đó để khôi phục streak mà **không làm mất hay nhảy qua** bài học chính 60' đang chờ trên máy tính.
- Lỡ 2 ngày → email đề xuất dời lịch. Lỡ ≥ 3 ngày → chế độ "Quay lại nhẹ nhàng" (3 buổi 30').
- Tối đa **3 thông báo/ngày**, giờ yên lặng **22:30–07:00**, mọi thông báo ghi vào `notifications_log` để **chống gửi trùng** (job cron phải idempotent).
- Giọng văn nhắc: **thân thiện, động viên, không trách móc**, luôn nêu cụ thể tên bài + kỹ năng + streak hiện tại.

---

## 6. Quy tắc thiết kế giao diện (Phân vai Web Windows & APK Android)

- **Ngôn ngữ & Typography chung:** giao diện **tiếng Việt**; font **Be Vietnam Pro**; IPA hiển thị bằng **Noto Sans**; số liệu/phím tắt dùng **JetBrains Mono**.
- **Màu kỹ năng cố định trên mọi nền tảng:** Speaking `#F97316` · Writing `#8B5CF6` · Listening `#0EA5E9` · Reading `#22C55E`. Không dùng màu khác cho kỹ năng.
- **💻 Quy tắc riêng cho App Web trên Windows (Trạm học chính 60' · Desktop-first `≥ 1024px`):**
  - Hỗ trợ cài đặt làm **Desktop PWA** trên Windows Taskbar.
  - **Không bắt người dùng cuộn dọc qua lại khi vừa học vừa ghi bài:** Bước Video dạy trước chia 2 cột song song (**trái 60% Video + Checkpoint · phải 40% Khung Ghi chú Cornell cố định**).
  - **Mô phỏng chuẩn giao diện Thi IELTS trên máy tính (Computer-Delivered IELTS):** Writing Lab, Reading Room và Listening Dictation luôn chia 2 cột (đề/bài đọc/audio bên trái — vùng làm bài/chấm chữa/bảng Paraphrase bên phải), tối ưu cho gõ bàn phím cứng.
  - Hỗ trợ phím tắt bàn phím Windows: `Enter` (bắt đầu buổi học), `Space` (dừng/phát video hoặc lật câu Tự kiểm tra), `N` (chèn mốc giờ `▶ mm:ss` vào ghi chú), `←/→` (tua 5 giây), `C` (bật/đổi phụ đề).
- **📱 Quy tắc riêng cho App Android (`.apk` cài trực tiếp · Trợ lý di động gọn nhẹ):**
  - **Tinh gọn tuyệt đối — chỉ đúng 4 tab dưới cùng:** **📅 Điểm danh · 🎙️ Thu âm · 🃏 Ôn thẻ · 📝 Ghi chú**. Không nhồi bài đọc dài hay khung viết luận dài lên điện thoại.
  - Hoạt động mượt cả khi **Offline** đối với Ôn thẻ SRS đến hạn, xem lại Sổ ghi chú Cornell và lịch báo thức nhắc học cục bộ; tự đồng bộ lên Supabase ngay khi có mạng.
  - Có chế độ **Mic không dây đồng bộ trực tiếp** với bài Speaking đang mở trên Web Windows, và nút **📷 Chụp ảnh vở tay** đính thẳng vào trang ghi chú của bài.
- Mọi audio có nút phát lại & tốc độ 0.75×/1×; mọi từ tiếng Anh chạm/click vào → IPA + nghĩa Việt + phát âm.
- Đạt **WCAG AA**, hỗ trợ Dark mode, nút chạm trên Android ≥ 48px, không animation quá 1 giây.
- Empty state & lỗi luôn bằng tiếng Việt, có hướng dẫn bước tiếp theo.

---

## 7. Quy tắc kỹ thuật

- Stack chung 1 codebase: **Next.js (App Router) + TypeScript strict + Tailwind + shadcn/ui · Capacitor (`@capacitor/core`, `@capacitor/android`) để xuất file `.apk` cài trực tiếp · Supabase (Postgres, Auth, Storage, Realtime, Edge Functions, pg_cron) · Gemini API · Android Local Notifications / FCM + Web Push · Resend · Vercel.**
- **Bảo mật cho bản `.apk` Android:** Tuyệt đối **không nhúng `GEMINI_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY` hay bất kỳ secret server nào vào client bundle** đóng gói trong `.apk`. Mọi tác vụ AI, chấm phát âm, gửi mail phải gọi qua HTTPS API đã xác thực JWT người dùng trên Vercel / Supabase Edge Functions.
- Bật **Row Level Security** cho mọi bảng chứa dữ liệu người dùng; ghi âm & ảnh chụp vở lưu bucket **private**, chia sẻ bằng signed URL.
- **Đồng bộ đa thiết bị:** sử dụng **Supabase Realtime** + optimistic UI để mọi ghi chú Cornell, mốc video, bản thu Speaking từ Android và trạng thái điểm danh cập nhật tức thì giữa Windows và Android mà không bị ghi đè dữ liệu (`updated_at` / conflict guard).
- **Không hard-code API key**; mọi khóa trong biến môi trường (`.env.local`, không commit). Không commit/push nếu chưa được yêu cầu.
- Tên model AI đặt trong biến môi trường (`GEMINI_MODEL`), không viết cứng.
- Prompt chấm điểm AI: lưu trong `/prompts`, có version, trả về **JSON schema cố định** (`scores{}, band_estimate, top_errors[≤3], corrected_version, encouragement`).
- Nội dung bài học lưu dạng dữ liệu (JSON/MDX seed trong `/content/stage-{n}/lesson-{order}.json`), **không** nhúng trong code component.
- Mỗi bài seed phải qua validator: tổng thời lượng ≤ 60', có đúng 1 video 8–12', CEFR khớp chặng, có ≥ 1 sản phẩm đầu ra, nguồn có `url` + `tier`.
- Viết test cho: tính streak (qua 03:00, Chủ nhật, freeze, học bù từ Android), lập lịch nhắc (múi giờ, giờ yên lặng, chống trùng giữa Android Local Alarm & Push), đồng bộ PC ↔ Android, và lịch nhắc ôn ghi chú (`1, 3, 7, 14, 30` ngày).

---

## 8. Checklist trước khi giao bất kỳ bài học / tính năng nào
- [ ] Bám đúng hồ sơ năng lực (Speaking 1.0 / Writing 2.0 ưu tiên, CEFR đúng chặng)?
- [ ] Đúng phân vai thiết bị: học chính 60' thoải mái trên màn rộng **Web Windows** (2 cột + phím tắt), còn **APK Android** giữ đúng sự gọn nhẹ 4 tab (*Điểm danh · Thu âm · Ôn thẻ · Ghi chú*)?
- [ ] Bài ≤ 60', chỉ 1 kỹ năng, có video 8–12' đã duyệt, có sản phẩm đầu ra?
- [ ] Nguồn thuộc whitelist, link sống, có ghi nguồn, không vi phạm bản quyền?
- [ ] Ngôn ngữ giải thích đúng tỉ lệ Việt/Anh của chặng?
- [ ] Ghi chú Cornell gõ song song cạnh video trên Windows gắn được mốc `▶ mm:ss`, đồng bộ sang Android để xem lại / *🙈 Tự kiểm tra* / chụp vở tay?
- [ ] Điểm danh, streak, báo thức Native Android nhắc lỡ ngày & học bù 20' hoạt động đúng quy tắc §5 và không lộ secret trong `.apk`?
