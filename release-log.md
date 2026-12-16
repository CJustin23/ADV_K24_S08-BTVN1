# Nhật ký bản 0.1

Link chạy:
Dịch vụ dùng: Render (Web Service — gói Free)
Commit gắn tag v0.1:

## Từng task trong plan

| Task | Lời giao (tóm tắt) | Bạn kiểm bằng cách | Kết quả | Chỗ agent làm lệch |
|---|---|---|---|---|
| Task 1 (`server/duration.js`) | Thực hiện đúng Task 1 trong `docs/plans/duration-limit.md`: thêm `getMaxMinutes(roomName)` (Phòng Mai = 240 phút, phòng khác/mặc định = 120 phút, tối thiểu 15 phút) và cập nhật `checkDuration(startTime, endTime, roomName)` trả lời báo lỗi tiếng Việt nêu rõ giới hạn phòng; chỉ sửa `server/duration.js`. | Chạy script Node gọi trực tiếp `getMaxMinutes` và `checkDuration` trên 15 ca biên: 14, 15, 120, 121 phút (Phòng Sen, Phòng Trúc, Phòng Đào, không tên phòng) và 14, 15, 240, 241 phút (Phòng Mai). | Đạt (15/15 ca biên khớp đúng chuỗi thông báo trong spec). | Không lệch phạm vi; giữ nguyên export `MAX_MINUTES` cũ để tương thích ngược, chỉ sửa đúng `server/duration.js`. |
| Task 2 (`server/index.js`) | Thực hiện đúng Task 2 trong plan: tra tên phòng theo `roomId` ở `POST /api/bookings` và join tên phòng ở `PATCH /api/bookings/:id/reschedule` để gọi `checkDuration` trước bước kiểm trùng lịch và giao dịch hủy/thêm; giữ nguyên lịch cũ trong DB. | Khởi chạy `npm run server` + `npm run dev` (`http://localhost:5190`), chèn thêm 1 lịch cũ 3 giờ (`Workshop cũ 3 tiếng`), thao tác trực tiếp trên giao diện Đặt phòng và Lịch của tôi cho cả 13 ca kiểm thử, rồi đối chiếu bảng SQLite bằng `npm run show:bookings`. | Đạt (13/13 ca UI đúng lời báo tiếng Việt; DB xác nhận lịch bị từ chối không lưu, đổi giờ đạt ghi `cancelled_at` ở dòng cũ và tạo dòng mới, lịch cũ 3 giờ giữ nguyên `cancelled_at = null`). | Không lệch phạm vi; bổ sung kiểm tra `roomId` số nguyên dương và trả HTTP 404 (`Không tìm thấy phòng`) nếu `roomId` không tồn tại trong bảng `rooms` để tránh lỗi khóa ngoại SQLite. |
| Task 3 (Build & đối chiếu spec) | Thực hiện Task 3 trong plan: không sửa thêm mã nguồn tính năng, chạy `npm run build` kiểm tra đóng gói frontend sạch lỗi và đối chiếu toàn bộ 6 tiêu chí nghiệm thu của `docs/specs/duration-limit.md`. | Chạy `npm run build` (Vite 7.1.5) và tổng hợp kết quả tự bấm từng tiêu chí nghiệm thu 1–6 trên `http://localhost:5190` + DB SQLite. | Đạt (`vite build` thành công sau 1.81s, 6/6 tiêu chí nghiệm thu đạt ở máy). | Không có chỗ lệch; không sửa mã ngoài phạm vi Task 3. |
| Chuẩn bị bản chạy thật (`prompt-deploy.txt`) | Dùng đúng câu trong `prompt-deploy.txt`: gộp giao diện + API chạy trong 1 tiến trình Node duy nhất (`npm run build` rồi `npm start`, đọc cổng từ `PORT`), viết `docs/deploy.md` gồm các bước đưa lên Render Free, cách quay lại bản trước và giới hạn SQLite; tự chạy thử ở máy. | Xóa `server/data.db`, chạy `npm run build`, chạy `$env:PORT=4190; npm start`, kiểm `/api/health`, giao diện desktop (`1280×800`) và mobile (`390×844`), kiểm đặt mới + đổi giờ + xác nhận hủy lịch trên cùng 1 tiến trình Node. | Đạt (`/api/health` trả `{"ok":true}`, giao diện & API chạy tốt trên `PORT=4190`, không vỡ khung ngang trên mobile, toàn bộ ca a–g đạt). | Agent thêm `.node-version` (`22.15.0`) + `engines.node`, endpoint `/api/health`, CSS responsive cho màn hình nhỏ và dòng lưu ý dữ liệu v0.1 cuối trang để hợp với Render Free và yêu cầu thông báo người dùng thử; đã rà soát đúng quy ước `AGENTS.md`. |

## Tiêu chí nghiệm thu của spec

| Tiêu chí | Ở máy | Trên mạng |
|---|---|---|
| 1. Phòng Mai — đặt mới (giới hạn trên): 08:00–12:00 (4 giờ) thành công; 08:00–12:01 bị từ chối và báo rõ giới hạn 4 giờ | Đạt (`Đã đặt phòng` / `Mỗi lịch ở Phòng Mai dài tối đa 4 giờ`) | Chờ kiểm sau khi deploy |
| 2. Phòng Sen / Phòng Trúc — đặt mới (giới hạn trên): 09:00–11:00 (2 giờ) thành công; 09:00–11:01 bị từ chối và báo rõ giới hạn 2 giờ | Đạt (`Đã đặt phòng` / `Mỗi lịch ở Phòng Sen dài tối đa 2 giờ` & `Phòng Trúc`) | Chờ kiểm sau khi deploy |
| 3. Mọi phòng — giới hạn dưới: 09:00–09:15 (15 phút) thành công; 09:00–09:14 (14 phút) bị từ chối và báo tối thiểu 15 phút (kể cả Phòng Mai) | Đạt (`Đã đặt phòng` / `Mỗi lịch cần dài ít nhất 15 phút`) | Chờ kiểm sau khi deploy |
| 4. Phòng Sen / Phòng Trúc — đổi giờ: 2 giờ 1 phút hoặc 4 giờ bị từ chối và giữ nguyên lịch cũ; đổi sang 2 giờ thành công (hủy cũ, tạo mới) | Đạt (`09:00–11:01` và `08:00–12:00` bị từ chối, lịch cũ giữ nguyên; `09:00–11:00` thành công, ghi `cancelled_at` dòng cũ) | Chờ kiểm sau khi deploy |
| 5. Phòng Mai — đổi giờ: 4 giờ (13:00–17:00) thành công; 4 giờ 1 phút (13:00–17:01) bị từ chối và giữ nguyên lịch cũ | Đạt (`13:00–17:01` báo lỗi 4 giờ; `13:00–17:00` lưu thành công) | Chờ kiểm sau khi deploy |
| 6. Lịch dài > 2 giờ có sẵn từ trước: giữ nguyên không tự động sửa/hủy; đổi giờ vượt giới hạn phòng bị từ chối và lịch cũ giữ nguyên | Đạt (`Workshop cũ 3 tiếng` 08:00–11:00 hiển thị bình thường; đổi sang 08:00–10:30 bị từ chối và giữ nguyên `cancelled_at = null`) | Chờ kiểm sau khi deploy |

## Cách quay lại bản trước

Chi tiết xem thêm trong `docs/deploy.md` (mục 5). Có 2 cách thực hiện:

1. **Quay lại ngay trên Render Dashboard (khi cần khôi phục gấp):**
   - Vào dịch vụ trên Render → mở tab **Deploys** → chọn bản deploy thành công gần nhất trước bản lỗi (gói Free của Render lưu sẵn **2 bản deploy trước gần nhất**) → bấm **Rollback** → xác nhận **Rollback to this deploy**.
   - Lưu ý: Render sẽ tự động tắt **Auto-Deploy** sau khi rollback để tránh bản lỗi bị đẩy đè lại; cần vào **Settings** bật lại Auto-Deploy sau khi đã khắc phục mã nguồn.
2. **Quay lại bằng Git và tag `v0.1` (đồng bộ lịch sử mã nguồn):**
   - Đảo ngược commit lỗi: `git revert <ma-commit-loi>` rồi `git push origin main`.
   - Hoặc khôi phục đúng trạng thái bản ổn định `v0.1`: `git checkout v0.1 -- .` → `git commit -m "revert: restore stable v0.1"` → `git push origin main` (và bấm **Manual Deploy** trên Render nếu Auto-Deploy đang tắt).

## Giới hạn người dùng thử cần biết

- **Dịch vụ tự ngủ sau 15 phút không dùng:** Bản 0.1 chạy trên gói miễn phí của Render; sau khoảng 15 phút không có truy cập máy chủ sẽ tạm ngủ, lần mở kế tiếp cần chờ khoảng **1 phút** để khởi động lại.
- **Dữ liệu SQLite tự quay về mẫu:** Gói miễn phí dùng hệ thống tệp tạm thời (không có ổ đĩa bền vững), nên tệp `server/data.db` bị xóa mỗi khi dịch vụ ngủ, khởi động lại hoặc deploy lại. Mọi lịch người dùng tạo/sửa/hủy sẽ mất và quay về 3 phòng cùng 3 lịch mẫu ban đầu (lưu ý này cũng được hiển thị ngay cuối trang web).
- **Điều kiện dịch vụ có thể thay đổi:** Cần xem lại tài liệu gói miễn phí mới nhất tại `https://render.com/docs/free` trước khi dùng cho môi trường lâu dài; ở bản nâng cấp sau cần chuyển sang cơ sở dữ liệu tách rời (như PostgreSQL) thay vì tệp SQLite cục bộ.
