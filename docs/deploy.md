# Hướng dẫn đưa ứng dụng Đặt phòng họp (v0.1) lên mạng

Ứng dụng chạy bằng **một tiến trình Node.js duy nhất** (`server/index.js`): vừa phục vụ API `/api/*`, vừa phục vụ giao diện React đã build trong thư mục `dist/` trên cổng lấy từ biến môi trường `PORT`.

## 1. Yêu cầu môi trường

- **Node.js `>= 22.13.0` và `< 25.0.0`** (dùng `node:sqlite` tích hợp sẵn, không cần cài thư viện SQLite rời).
- Repo có sẵn tệp `.node-version` (`22.15.0`) và khai báo `engines.node` trong `package.json` để dịch vụ web tự chọn đúng phiên bản Node.
- Không đưa khóa API, mật khẩu, token hay tệp `.env` chứa thông tin nhạy cảm vào repo.

## 2. Chạy thử bản chạy thật ở máy

```bash
npm install
npm run build
```

Sau khi build xong thư mục `dist/`, chạy ứng dụng trên một cổng bất kỳ qua biến môi trường `PORT`:

- **Windows PowerShell**:
  ```powershell
  $env:PORT = 3000
  npm start
  ```
- **macOS / Linux / Git Bash**:
  ```bash
  PORT=3000 npm start
  ```

Kiểm tra nhanh:
- Mở `http://localhost:3000` trên trình duyệt: tải được danh sách phòng, đặt phòng và xem/đổi giờ/hủy ở tab **Lịch của tôi**.
- Kiểm tra endpoint sức khỏe: `GET http://localhost:3000/api/health` trả về `{"ok":true}`.
- Muốn đưa dữ liệu thử ở máy về dữ liệu mẫu ban đầu: dừng server, xóa tệp `server/data.db` rồi chạy lại `npm start`.

## 3. Các bước đưa lên Render (gói miễn phí)

1. Đẩy mã nguồn đầy đủ lên repository GitHub công khai (ví dụ `https://github.com/CJustin23/ADV_K24_S08-BTVN1`), nhánh `main`.
2. Tự tạo tài khoản miễn phí tại [render.com](https://render.com) và kết nối tài khoản GitHub.
3. Trong Render Dashboard, chọn **New +** → **Web Service** → chọn repo GitHub của dự án.
4. Điền cấu hình dịch vụ:
   - **Name**: tên dễ nhớ (ví dụ `meeting-room-booking-v01`).
   - **Region**: chọn vùng gần nhất (ví dụ `Singapore`).
   - **Branch**: `main`.
   - **Root Directory**: để trống (ứng dụng nằm ngay thư mục gốc repo).
   - **Runtime / Language**: `Node`.
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npm start`
   - **Instance Type**: `Free`.
   - **Health Check Path** (trong phần *Advanced*): `/api/health`.
   - **Environment Variables**: Render tự cấp biến `PORT` nên **không cần** tự đặt `PORT`. Phiên bản Node được tự đọc từ `.node-version` (`22.15.0`); nếu muốn khóa tường minh trên dashboard có thể thêm `NODE_VERSION=22.15.0`.
5. Bấm **Create Web Service** và chờ quá trình build + deploy chuyển sang trạng thái **Live**.
6. Mở địa chỉ `https://<ten-dich-vu>.onrender.com` để kiểm tra (lần đầu hoặc sau khi ngủ có thể chờ khoảng 1 phút).
7. Gắn tag `v0.1` cho đúng commit đã đưa lên và đẩy tag lên GitHub:
   ```bash
   git tag -a v0.1 -m "Release v0.1"
   git push origin v0.1
   ```

## 4. Giới hạn dữ liệu SQLite và gói miễn phí

> Tham khảo tài liệu gói Free của Render (`https://render.com/docs/free`). Điều kiện gói miễn phí có thể thay đổi theo thời điểm — cần đọc lại trước khi dùng.

- **Tự ngủ khi không có người dùng**: Dịch vụ web gói Free trên Render tự tạm ngủ sau khoảng **15 phút** không có truy cập; lần mở tiếp theo có thể mất khoảng **1 phút** để khởi động lại.
- **Không giữ tệp SQLite trên đĩa (ephemeral filesystem)**: Gói Free không gắn ổ đĩa bền vững. Tệp `server/data.db` sẽ bị xóa mỗi khi dịch vụ tạm ngủ, khởi động lại hoặc deploy bản mới.
- **Hệ quả với bản v0.1**: Khi máy chủ bật lại, `server/db.js` sẽ tạo mới `server/data.db` với dữ liệu mẫu ban đầu (3 phòng: Phòng Sen, Phòng Trúc, Phòng Mai và 3 lịch mẫu). Bản 0.1 chấp nhận dữ liệu quay về mẫu và hiển thị thông báo rõ ràng ở cuối giao diện cho người dùng thử.
- Khi nâng lên bản dùng thật lâu dài, cần chuyển sang cơ sở dữ liệu tách rời (ví dụ PostgreSQL được quản lý) hoặc ổ đĩa bền vững trả phí.

## 5. Cách quay lại bản trước (Rollback)

### Cách 1: Quay lại nhanh trên Render Dashboard (ưu tiên khi cần xử lý gấp)

1. Mở dịch vụ trên Render Dashboard → vào mục **Deploys**.
2. Tìm bản deploy thành công gần nhất trước bản lỗi (gói Free của Render lưu sẵn **2 bản deploy trước gần nhất** để rollback ngay).
3. Bấm **Rollback** ở bản muốn quay về → xác nhận **Rollback to this deploy**.
4. **Lưu ý quan trọng**: Khi bấm Rollback trên Render, hệ thống tự động tắt **Auto-Deploy** để tránh commit lỗi tự deploy đè lại. Sau khi đã sửa lỗi trên GitHub, nhớ vào **Settings → Build & Deploy** để bật lại **Auto-Deploy** (hoặc bấm **Manual Deploy**).

### Cách 2: Quay lại bằng Git và tag `v0.1` (khuyến nghị để đồng bộ mã nguồn)

- Nếu muốn đảo ngược một commit lỗi vừa đẩy lên `main`:
  ```bash
  git revert <ma-commit-loi>
  git push origin main
  ```
- Nếu muốn khôi phục toàn bộ mã nguồn về đúng trạng thái ổn định của tag `v0.1` mà không ghi đè lịch sử Git:
  ```bash
  git checkout v0.1 -- .
  git commit -m "revert: restore stable v0.1"
  git push origin main
  ```
- Sau khi push, Render sẽ tự động build và deploy lại bản ổn định (hoặc chọn **Manual Deploy → Deploy latest commit** nếu Auto-Deploy đang tắt).
