# Nhật ký bản 0.1

Link chạy:
Dịch vụ dùng:
Commit gắn tag v0.1:

## Từng task trong plan

| Task | Lời giao (tóm tắt) | Bạn kiểm bằng cách | Kết quả | Chỗ agent làm lệch |
|---|---|---|---|---|
| Task 1 (`server/duration.js`) | Thực hiện đúng Task 1 trong `docs/plans/duration-limit.md`: thêm `getMaxMinutes(roomName)` (Phòng Mai = 240 phút, phòng khác/mặc định = 120 phút, tối thiểu 15 phút) và cập nhật `checkDuration(startTime, endTime, roomName)` trả lời báo lỗi tiếng Việt nêu rõ giới hạn phòng; chỉ sửa `server/duration.js`. | Chạy script Node gọi trực tiếp `getMaxMinutes` và `checkDuration` trên 15 ca biên: 14, 15, 120, 121 phút (Phòng Sen, Phòng Trúc, Phòng Đào, không tên phòng) và 14, 15, 240, 241 phút (Phòng Mai). | Đạt (15/15 ca biên khớp đúng chuỗi thông báo trong spec). | Không lệch phạm vi; giữ nguyên export `MAX_MINUTES` cũ để tương thích ngược, chỉ sửa đúng `server/duration.js`. |
| Task 2 (`server/index.js`) | Thực hiện đúng Task 2 trong plan: tra tên phòng theo `roomId` ở `POST /api/bookings` và join tên phòng ở `PATCH /api/bookings/:id/reschedule` để gọi `checkDuration` trước bước kiểm trùng lịch và giao dịch hủy/thêm; giữ nguyên lịch cũ trong DB. | Khởi chạy `npm run server` + `npm run dev` (`http://localhost:5190`), chèn thêm 1 lịch cũ 3 giờ (`Workshop cũ 3 tiếng`), thao tác trực tiếp trên giao diện Đặt phòng và Lịch của tôi cho cả 13 ca kiểm thử, rồi đối chiếu bảng SQLite bằng `npm run show:bookings`. | Đạt (13/13 ca UI đúng lời báo tiếng Việt; DB xác nhận lịch bị từ chối không lưu, đổi giờ đạt ghi `cancelled_at` ở dòng cũ và tạo dòng mới, lịch cũ 3 giờ giữ nguyên `cancelled_at = null`). | Không lệch phạm vi; bổ sung kiểm tra `roomId` số nguyên dương và trả HTTP 404 (`Không tìm thấy phòng`) nếu `roomId` không tồn tại trong bảng `rooms` để tránh lỗi khóa ngoại SQLite. |
| Task 3 (Build & đối chiếu spec) | Thực hiện Task 3 trong plan: không sửa thêm mã nguồn tính năng, chạy `npm run build` kiểm tra đóng gói frontend sạch lỗi và đối chiếu toàn bộ 6 tiêu chí nghiệm thu của `docs/specs/duration-limit.md`. | Chạy `npm run build` (Vite 7.1.5) và tổng hợp kết quả tự bấm từng tiêu chí nghiệm thu 1–6 trên `http://localhost:5190` + DB SQLite. | Đạt (`vite build` thành công sau 1.81s, 6/6 tiêu chí nghiệm thu đạt ở máy). | Không có chỗ lệch; không sửa mã ngoài phạm vi Task 3. |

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

## Giới hạn người dùng thử cần biết
