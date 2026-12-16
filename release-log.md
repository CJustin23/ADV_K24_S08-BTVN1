# Nhật ký bản 0.1

Link chạy:
Dịch vụ dùng:
Commit gắn tag v0.1:

## Từng task trong plan

| Task | Lời giao (tóm tắt) | Bạn kiểm bằng cách | Kết quả | Chỗ agent làm lệch |
|---|---|---|---|---|
| Task 1 (`server/duration.js`) | Thực hiện đúng Task 1 trong `docs/plans/duration-limit.md`: thêm `getMaxMinutes(roomName)` (Phòng Mai = 240 phút, phòng khác/mặc định = 120 phút, tối thiểu 15 phút) và cập nhật `checkDuration(startTime, endTime, roomName)` trả lời báo lỗi tiếng Việt nêu rõ giới hạn phòng; chỉ sửa `server/duration.js`. | Chạy script Node gọi trực tiếp `getMaxMinutes` và `checkDuration` trên 15 ca biên: 14, 15, 120, 121 phút (Phòng Sen, Phòng Trúc, Phòng Đào, không tên phòng) và 14, 15, 240, 241 phút (Phòng Mai). | Đạt (15/15 ca biên khớp đúng chuỗi thông báo trong spec). | Không lệch phạm vi; giữ nguyên export `MAX_MINUTES` cũ để tương thích ngược, chỉ sửa đúng `server/duration.js`. |

## Tiêu chí nghiệm thu của spec

| Tiêu chí | Ở máy | Trên mạng |
|---|---|---|
| | | |

## Cách quay lại bản trước

## Giới hạn người dùng thử cần biết
