# CarShop API Routes Summary

## Base URL

```
http://localhost:5000/api
```

## Authentication Routes (`/auth`)

| Method | Endpoint                  | Auth Required | Description                       |
| ------ | ------------------------- | ------------- | --------------------------------- |
| POST   | `/register`               | ❌            | Đăng ký tài khoản                 |
| POST   | `/verify-otp`             | ❌            | Xác minh OTP                      |
| POST   | `/login`                  | ❌            | Đăng nhập                         |
| POST   | `/request-password-reset` | ❌            | Yêu cầu đặt lại mật khẩu          |
| POST   | `/reset-password`         | ❌            | Đặt lại mật khẩu                  |
| GET    | `/me`                     | ✅            | Lấy thông tin người dùng hiện tại |
| PUT    | `/profile`                | ✅            | Cập nhật profile                  |
| POST   | `/2fa/enable`             | ✅            | Bật 2FA                           |
| POST   | `/2fa/disable`            | ✅            | Tắt 2FA                           |

## Cars Routes (`/cars`)

| Method | Endpoint      | Auth Required | Role Required | Description      |
| ------ | ------------- | ------------- | ------------- | ---------------- |
| GET    | `/`           | ❌            | -             | Lấy danh sách xe |
| POST   | `/search`     | ❌            | -             | Tìm kiếm xe      |
| GET    | `/:id`        | ❌            | -             | Lấy chi tiết xe  |
| POST   | `/`           | ✅            | Sales_staff+  | Thêm xe mới      |
| PUT    | `/:id`        | ✅            | -             | Cập nhật xe      |
| DELETE | `/:id`        | ✅            | Manager+      | Xóa xe           |
| POST   | `/:id/images` | ✅            | -             | Upload ảnh xe    |
| POST   | `/:id/videos` | ✅            | -             | Upload video xe  |
| POST   | `/:id/like`   | ✅            | -             | Like/Unlike xe   |

## Orders Routes (`/orders`)

| Method | Endpoint                | Auth Required | Role Required | Description         |
| ------ | ----------------------- | ------------- | ------------- | ------------------- |
| POST   | `/`                     | ✅            | -             | Tạo đơn hàng        |
| GET    | `/`                     | ✅            | Manager+      | Lấy danh sách đơn   |
| GET    | `/customer/:customerId` | ✅            | -             | Đơn của khách       |
| GET    | `/staff/:salesStaffId`  | ✅            | Manager+      | Đơn của nhân viên   |
| GET    | `/:id`                  | ✅            | -             | Chi tiết đơn        |
| PATCH  | `/:id/status`           | ✅            | Manager+      | Cập nhật trạng thái |
| POST   | `/:id/cancel`           | ✅            | -             | Hủy đơn             |
| POST   | `/:id/add-payment`      | ✅            | -             | Thêm thanh toán     |

## Payments Routes (`/payments`)

| Method | Endpoint                | Auth Required | Description          |
| ------ | ----------------------- | ------------- | -------------------- |
| POST   | `/`                     | ✅            | Tạo thanh toán       |
| GET    | `/`                     | ✅            | Danh sách thanh toán |
| GET    | `/customer/:customerId` | ✅            | Thanh toán của khách |
| GET    | `/order/:orderId`       | ✅            | Thanh toán của đơn   |
| GET    | `/:id`                  | ✅            | Chi tiết thanh toán  |
| PATCH  | `/:id/status`           | ✅            | Cập nhật trạng thái  |
| POST   | `/:id/refund`           | ✅            | Hoàn tiền            |
| GET    | `/summary/stats`        | ✅            | Thống kê thanh toán  |

## Appointments Routes (`/appointments`)

| Method | Endpoint               | Auth Required | Description         |
| ------ | ---------------------- | ------------- | ------------------- |
| POST   | `/`                    | ✅            | Tạo lịch hẹn        |
| GET    | `/`                    | ✅            | Danh sách lịch hẹn  |
| GET    | `/upcoming/:daysAhead` | ✅            | Lịch sắp tới        |
| GET    | `/:id`                 | ✅            | Chi tiết lịch hẹn   |
| PATCH  | `/:id/status`          | ✅            | Cập nhật trạng thái |
| POST   | `/:id/cancel`          | ✅            | Hủy lịch hẹn        |
| POST   | `/:id/send-reminder`   | ✅            | Gửi nhắc nhở        |
| POST   | `/:id/feedback`        | ✅            | Gửi feedback        |

## Articles Routes (`/articles`)

| Method | Endpoint                       | Auth Required | Description         |
| ------ | ------------------------------ | ------------- | ------------------- |
| GET    | `/featured`                    | ❌            | Bài viết nổi bật    |
| GET    | `/`                            | ❌            | Danh sách bài viết  |
| GET    | `/:slug`                       | ❌            | Chi tiết bài viết   |
| POST   | `/`                            | ✅            | Tạo bài viết        |
| PUT    | `/:id`                         | ✅            | Cập nhật bài viết   |
| POST   | `/:id/publish`                 | ✅            | Công bố bài viết    |
| DELETE | `/:id`                         | ✅            | Xóa bài viết        |
| POST   | `/:id/comments`                | ❌            | Thêm bình luận      |
| POST   | `/:id/comments/:index/approve` | ✅ Admin      | Phê duyệt bình luận |

## Reviews Routes (`/reviews`)

| Method | Endpoint         | Auth Required | Description            |
| ------ | ---------------- | ------------- | ---------------------- |
| POST   | `/`              | ✅            | Thêm đánh giá          |
| GET    | `/`              | ❌            | Danh sách đánh giá     |
| GET    | `/car/:carId`    | ❌            | Đánh giá xe            |
| GET    | `/pending`       | ✅ Admin      | Chờ phê duyệt          |
| GET    | `/:id`           | ❌            | Chi tiết đánh giá      |
| PUT    | `/:id`           | ✅            | Cập nhật đánh giá      |
| POST   | `/:id/approve`   | ✅ Admin      | Phê duyệt              |
| POST   | `/:id/reject`    | ✅ Admin      | Từ chối                |
| POST   | `/:id/response`  | ✅            | Trả lời                |
| POST   | `/:id/helpful`   | ❌            | Đánh dấu hữu ích       |
| POST   | `/:id/unhelpful` | ❌            | Đánh dấu không hữu ích |

## Customers Routes (`/customers`)

| Method | Endpoint                      | Auth Required | Description           |
| ------ | ----------------------------- | ------------- | --------------------- |
| POST   | `/profile`                    | ✅            | Tạo hồ sơ khách       |
| GET    | `/profile`                    | ✅            | Lấy hồ sơ             |
| PUT    | `/profile`                    | ✅            | Cập nhật hồ sơ        |
| POST   | `/interested-cars/:carId`     | ✅            | Thêm xe quan tâm      |
| DELETE | `/interested-cars/:carId`     | ✅            | Xóa xe quan tâm       |
| POST   | `/:customerId/notes`          | ✅ Manager    | Thêm ghi chú          |
| POST   | `/:customerId/assign-staff`   | ✅ Manager    | Gán nhân viên         |
| PATCH  | `/:customerId/interest-level` | ✅ Manager    | Cập nhật mức quan tâm |
| GET    | `/level/:level`               | ✅ Manager    | Khách theo mức        |
| GET    | `/staff/:staffId`             | ✅ Manager    | Khách của nhân viên   |

## Documents Routes (`/documents`)

| Method | Endpoint                | Auth Required | Description        |
| ------ | ----------------------- | ------------- | ------------------ |
| POST   | `/`                     | ✅            | Upload tài liệu    |
| GET    | `/`                     | ✅            | Danh sách tài liệu |
| GET    | `/customer/:customerId` | ✅            | Của khách          |
| GET    | `/order/:orderId`       | ✅            | Của đơn            |
| GET    | `/expired/list`         | ✅ Manager    | Tài liệu hết hạn   |
| GET    | `/:id`                  | ✅            | Chi tiết           |
| POST   | `/:id/verify`           | ✅ Manager    | Xác minh           |
| POST   | `/:id/reject`           | ✅ Manager    | Từ chối            |
| PUT    | `/:id`                  | ✅            | Cập nhật           |
| DELETE | `/:id`                  | ✅ Manager    | Xóa                |

## Notifications Routes (`/notifications`)

| Method | Endpoint       | Auth Required | Description            |
| ------ | -------------- | ------------- | ---------------------- |
| GET    | `/`            | ✅            | Danh sách thông báo    |
| GET    | `/unread`      | ✅            | Chưa đọc               |
| POST   | `/:id/read`    | ✅            | Đánh dấu đã đọc        |
| POST   | `/read-all`    | ✅            | Đánh dấu tất cả đã đọc |
| POST   | `/:id/archive` | ✅            | Lưu trữ                |
| DELETE | `/:id`         | ✅            | Xóa                    |

## Complaints Routes (`/complaints`)

| Method | Endpoint                | Auth Required | Role Required | Description         |
| ------ | ----------------------- | ------------- | ------------- | ------------------- |
| POST   | `/`                     | ✅            | -             | Gửi khiếu nại       |
| GET    | `/`                     | ✅            | Manager+      | Danh sách           |
| GET    | `/open`                 | ✅            | Manager+      | Chưa xử lý          |
| GET    | `/customer/:customerId` | ✅            | -             | Của khách           |
| GET    | `/stats`                | ✅            | Manager+      | Thống kê            |
| GET    | `/:id`                  | ✅            | -             | Chi tiết            |
| PATCH  | `/:id/status`           | ✅            | Manager+      | Cập nhật trạng thái |
| POST   | `/:id/assign`           | ✅            | Manager+      | Gán xử lý           |
| POST   | `/:id/resolve`          | ✅            | Manager+      | Giải quyết          |
| POST   | `/:id/feedback`         | ✅            | -             | Feedback            |

## Role-based Access Control

### Roles

- **customer**: Khách hàng (mặc định)
- **sales_staff**: Nhân viên kinh doanh
- **manager**: Quản lý
- **admin**: Quản trị viên

### Access Hierarchy

```
admin > manager > sales_staff > customer
```

## Error Response Format

```json
{
  "success": false,
  "message": "Error description",
  "errors": []
}
```

## Success Response Format

```json
{
  "success": true,
  "message": "Success message",
  "data": {},
  "pagination": {}
}
```

## Pagination

Các endpoint list hỗ trợ:

- `page`: Số trang (mặc định: 1)
- `limit`: Số item/trang (mặc định: 10)

Response trả về:

```json
{
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 100,
    "pages": 10
  }
}
```
