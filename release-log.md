# Nhật ký bản 0.1

Link chạy:
Dịch vụ dùng:
Commit gắn tag v0.1:

## Từng task trong plan

| Task | Lời giao (tóm tắt) | Bạn kiểm bằng cách | Kết quả | Chỗ agent làm lệch |
|---|---|---|---|---|
| Task 1 (`server/duration.js`) | Thực hiện đúng Task 1 trong `docs/plans/duration-limit.md`: thêm `getMaxMinutes(roomName)` (Phòng Mai = 240 phút, phòng khác/mặc định = 120 phút, tối thiểu 15 phút) và cập nhật `checkDuration(startTime, endTime, roomName)` trả lời báo lỗi tiếng Việt nêu rõ giới hạn phòng; chỉ sửa `server/duration.js`. | Chạy script Node gọi trực tiếp `getMaxMinutes` và `checkDuration` trên 15 ca biên: 14, 15, 120, 121 phút (Phòng Sen, Phòng Trúc, Phòng Đào, không tên phòng) và 14, 15, 240, 241 phút (Phòng Mai). | Đạt (15/15 ca biên khớp đúng chuỗi thông báo trong spec). | Không lệch phạm vi; giữ nguyên export `MAX_MINUTES` cũ để tương thích ngược, chỉ sửa đúng `server/duration.js`. |
| Task 2 (`server/index.js`) | Thực hiện đúng Task 2 trong plan: tra tên phòng theo `roomId` ở `POST /api/bookings` và join tên phòng ở `PATCH /api/bookings/:id/reschedule` để gọi `checkDuration` trước bước kiểm trùng lịch và giao dịch hủy/thêm; giữ nguyên lịch cũ trong DB. | Khởi chạy `npm run server` + `npm run dev` (`http://localhost:5190`), chèn thêm 1 lịch cũ 3 giờ (`Workshop cũ 3 tiếng`), thao tác trực tiếp trên giao diện Đặt phòng và Lịch của tôi cho cả 13 ca kiểm thử, rồi đối chiếu bảng SQLite bằng `npm run show:bookings`. | Đạt (13/13 ca UI đúng lời báo tiếng Việt; DB xác nhận lịch bị từ chối không lưu, đổi giờ đạt ghi `cancelled_at` ở dòng cũ và tạo dòng mới, lịch cũ 3 giờ giữ nguyên `cancelled_at = null`). | Không lệch phạm vi; bổ sung kiểm tra `roomId` số nguyên dương và trả HTTP 404 (`Không tìm thấy phòng`) nếu `roomId` không tồn tại trong bảng `rooms` để tránh lỗi khóa ngoại SQLite. |

## Tiêu chí nghiệm thu của spec

| Tiêu chí | Ở máy | Trên mạng |
|---|---|---|
| | | |

## Cách quay lại bản trước

## Giới hạn người dùng thử cần biết
