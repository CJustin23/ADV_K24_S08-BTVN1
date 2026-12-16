# Spec: Giới hạn thời lượng một lịch

## Vấn đề
Có người giữ phòng cả ngày rồi chỉ dùng một tiếng. Tuy nhiên, Phòng Mai thường dùng cho đào tạo nên cần giới hạn dài hơn các phòng họp nhỏ còn lại.

## Phạm vi
- Làm:
  - Áp dụng giới hạn thời lượng khi **đặt mới** và khi **đổi giờ**:
    - **Phòng Mai**: tối thiểu **15 phút**, tối đa **4 giờ** (240 phút).
    - **Phòng Sen**, **Phòng Trúc** (và mặc định cho các phòng khác/mới nếu có): tối thiểu **15 phút**, tối đa **2 giờ** (120 phút).
- Không làm:
  - Hạn mức theo người;
  - Tự động sửa, cắt ngắn hoặc hủy các lịch đã đặt trước đây;
  - Chức năng đổi sang phòng khác khi đổi giờ.

## Hành vi & Trường hợp biên đã chốt
- **Lịch quá ngắn hoặc quá dài**: Không lưu (khi đặt mới) hoặc không hủy lịch cũ / không tạo lịch mới (khi đổi giờ), đồng thời trả về thông báo tiếng Việt nêu rõ giới hạn áp dụng:
  - Ngắn hơn 15 phút: `Mỗi lịch cần dài ít nhất 15 phút`
  - Dài hơn giới hạn phòng: `Mỗi lịch ở <Tên phòng> dài tối đa <2 hoặc 4> giờ` (mặc định `Mỗi lịch dài tối đa <2 hoặc 4> giờ` nếu không có tên phòng).
- **Lịch đã đặt trước khi đổi quy tắc (kể cả lịch dài quá 2 giờ)**: Giữ nguyên trong cơ sở dữ liệu, vẫn hiển thị bình thường, không tự động hủy hay cắt ngắn. Khi người dùng chủ động thao tác **Đổi giờ** cho lịch đó, khung giờ mới phải tuân theo giới hạn hiện hành của phòng; nếu vượt giới hạn thì bị từ chối và lịch cũ vẫn giữ nguyên.
- **Thời lượng tối thiểu cho Phòng Mai**: Giữ nguyên tối thiểu **15 phút** giống các phòng khác.
- **Phòng khác/mới trong tương lai**: Mặc định áp dụng tối thiểu **15 phút**, tối đa **2 giờ** (chỉ Phòng Mai được phép tối đa 4 giờ trừ khi được cấu hình khác).

## Tiêu chí nghiệm thu
1. **Phòng Mai — đặt mới (giới hạn trên)**: Đặt 08:00–12:00 (4 giờ) thì thành công; đặt 08:00–12:01 (4 giờ 1 phút) thì bị từ chối và hiện lời báo nêu rõ giới hạn 4 giờ.
2. **Phòng Sen / Phòng Trúc — đặt mới (giới hạn trên)**: Đặt 09:00–11:00 (2 giờ) thì thành công; đặt 09:00–11:01 (2 giờ 1 phút) thì bị từ chối và hiện lời báo nêu rõ giới hạn 2 giờ.
3. **Mọi phòng — giới hạn dưới**: Đặt 09:00–09:15 (15 phút) thì thành công; đặt 09:00–09:14 (14 phút) thì bị từ chối và hiện lời báo tối thiểu 15 phút (kể cả Phòng Mai).
4. **Phòng Sen / Phòng Trúc — đổi giờ**: Đổi giờ một lịch Phòng Sen thành 2 giờ 1 phút (ví dụ 09:00–11:01) hoặc 08:00–12:00 thì bị từ chối, hiện lời báo giới hạn 2 giờ và lịch cũ giữ nguyên (không bị đánh dấu hủy); đổi thành 2 giờ (09:00–11:00) thì thành công.
5. **Phòng Mai — đổi giờ**: Đổi giờ một lịch Phòng Mai thành 4 giờ (ví dụ 13:00–17:00) thì thành công; đổi thành 4 giờ 1 phút (13:00–17:01) thì bị từ chối, hiện lời báo giới hạn 4 giờ và lịch cũ giữ nguyên.
6. **Lịch dài đã có từ trước**: Lịch > 2 giờ đã có sẵn không bị tự động sửa/hủy; nếu chủ động đổi giờ sang khung giờ vượt giới hạn phòng thì bị từ chối và lịch cũ giữ nguyên.
