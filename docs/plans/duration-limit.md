# Plan: Giới hạn thời lượng theo từng phòng (cập nhật)

## Ghi chú sửa lỗi từ bản trước
- Khi kiểm bản hiện tại theo spec cũ, **Tiêu chí 3 không đạt**: route `PATCH /api/bookings/:id/reschedule` trong `server/index.js` chưa gọi `checkDuration`, khiến người dùng đổi giờ một lịch thành 4 giờ vẫn được lưu thành công thay vì bị từ chối.
- Plan mới bổ sung việc kiểm tra thời lượng cho cả **đặt mới** và **đổi giờ**, đồng thời áp dụng giới hạn mới theo từng phòng (Phòng Mai tối đa 4 giờ; Phòng Sen, Phòng Trúc và mặc định các phòng khác tối đa 2 giờ; mọi phòng tối thiểu 15 phút; không tự động sửa/hủy các lịch đã đặt trước đó).

## Các bước thực hiện

| Task | File sẽ sửa | Kết quả mong đợi | Cách kiểm |
|---|---|---|---|
| 1 | `server/duration.js` | Thêm giới hạn theo phòng (`getMaxMinutes(roomName)`: Phòng Mai = 240 phút, phòng khác/mặc định = 120 phút; tối thiểu 15 phút cho mọi phòng) và cập nhật `checkDuration(startTime, endTime, roomName)` trả lời báo lỗi tiếng Việt nêu rõ giới hạn của phòng | Gọi hàm với các mốc biên: 14, 15, 120, 121 phút (Phòng Sen / mặc định) và 14, 15, 240, 241 phút (Phòng Mai) |
| 2 | `server/index.js` | (a) `POST /api/bookings`: tra tên phòng từ bảng `rooms` theo `roomId` và gọi `checkDuration(startTime, endTime, room.name)` trước khi kiểm trùng lịch và lưu.<br>(b) **Sửa lỗi bước 1** tại `PATCH /api/bookings/:id/reschedule`: lấy kèm tên phòng (`rooms.name`) của lịch hiện tại, gọi `checkDuration(startTime, endTime, existing.roomName)` trước bước kiểm trùng lịch và trước giao dịch hủy/thêm; nếu vi phạm thì trả HTTP 400 và giữ nguyên dòng lịch cũ.<br>(c) Không sửa hoặc xóa bất kỳ lịch đã đặt sẵn nào trong DB | Chạy server & web (`http://localhost:5190`), kiểm qua giao diện và `npm run show:bookings`:<br>- Phòng Mai đặt mới 4 giờ (thành công), 4 giờ 1 phút (từ chối), 14 phút (từ chối)<br>- Phòng Sen đặt mới 2 giờ (thành công), 2 giờ 1 phút (từ chối)<br>- Phòng Sen đổi giờ 2 giờ 1 phút & 4 giờ (từ chối, lịch cũ giữ nguyên trong UI và DB)<br>- Phòng Mai đổi giờ 4 giờ (thành công), 4 giờ 1 phút (từ chối, lịch cũ giữ nguyên)<br>- Lịch dài > 2 giờ đã có sẵn không bị mất; khi đổi giờ vẫn kiểm theo giới hạn phòng |
| 3 | không sửa | Frontend build sạch không lỗi | `npm run build` |
