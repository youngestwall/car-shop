# CarShop Backend - API Documentation

## Tổng Quan

Đây là tài liệu API cho hệ thống quản lý cửa hàng xe hơi CarShop. API được xây dựng với Node.js + Express + MongoDB.

## Base URL

```
http://localhost:5000/api
```

## Authentication

Hầu hết các endpoint đều yêu cầu JWT token trong header:

```
Authorization: Bearer <token>
```

## Response Format

Mỗi response đều có format:

```json
{
  "success": true/false,
  "message": "...",
  "data": {...},
  "pagination": {...}
}
```

---

## 1. Authentication (Auth)

### Đăng ký

```
POST /auth/register
Body: {
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@example.com",
  "password": "Password123",
  "phone": "0912345678"
}
Response: { user, token, refreshToken }
```

### Đăng nhập

```
POST /auth/login
Body: {
  "email": "john@example.com",
  "password": "Password123"
}
Response: { user, token, refreshToken }
```

### Xin OTP

```
POST /auth/request-otp
Body: { "email": "john@example.com" }
```

### Xác minh OTP

```
POST /auth/verify-otp
Body: { "email": "john@example.com", "otp": "123456" }
```

### Xác minh Email

```
GET /auth/verify-email/:token
```

### Làm mới Token

```
POST /auth/refresh-token
Body: { "refreshToken": "..." }
```

### Lấy thông tin người dùng hiện tại

```
GET /auth/me
Headers: Authorization: Bearer <token>
```

### Cập nhật Profile

```
PUT /auth/profile
Headers: Authorization: Bearer <token>
Body: {
  "firstName": "Jane",
  "lastName": "Smith",
  "phone": "0987654321",
  "avatar": "...",
  "gender": "female",
  "dateOfBirth": "1990-01-01"
}
```

### Đổi Mật khẩu

```
POST /auth/change-password
Headers: Authorization: Bearer <token>
Body: {
  "currentPassword": "OldPass123",
  "newPassword": "NewPass123"
}
```

---

## 2. Cars (Sản phẩm)

### Lấy danh sách xe

```
GET /cars?page=1&limit=20&make=Toyota&minPrice=800000000&maxPrice=2000000000
Query Parameters:
  - page: số trang (mặc định 1)
  - limit: số lượng trên trang (mặc định 20)
  - make: hãng xe (Toyota, Honda, ...)
  - model: model xe
  - year: năm sản xuất
  - minPrice, maxPrice: khoảng giá
  - fuelType: loại nhiên liệu (petrol, diesel, electric, hybrid, lpg)
  - bodyType: loại xe (sedan, suv, coupe, hatchback, wagon, van, truck)
  - transmission: số tay hoặc tự động
  - search: tìm kiếm toàn văn
```

### Lấy xe nổi bật

```
GET /cars/featured
```

### Lấy chi tiết xe

```
GET /cars/:id
```

### Tạo xe (Admin/Staff)

```
POST /cars
Headers: Authorization: Bearer <token>
Body: {
  "make": "Toyota",
  "model": "Camry",
  "year": 2024,
  "vin": "...",
  "color": "Trắng",
  "fuelType": "petrol",
  "transmission": "automatic",
  "bodyType": "sedan",
  "driveType": "fwd",
  "doors": 4,
  "seats": 5,
  "mileage": 0,
  "engineCapacity": "2.5L",
  "horsepower": 178,
  "originalPrice": 1200000000,
  "salePrice": 1150000000,
  "status": "new",
  "branch": "...",
  "description": "..."
}
```

### Cập nhật xe (Admin/Staff)

```
PUT /cars/:id
Headers: Authorization: Bearer <token>
Body: { ...same as create... }
```

### Xóa xe (Admin)

```
DELETE /cars/:id
Headers: Authorization: Bearer <token>
```

### Tìm kiếm xe

```
GET /cars/search/:term
Example: /cars/search/Toyota Camry 2024
```

---

## 3. Orders (Đơn hàng)

### Tạo đơn hàng

```
POST /orders
Headers: Authorization: Bearer <token>
Body: {
  "car": "carId",
  "quantity": 1,
  "carPrice": 1150000000,
  "discount": 0,
  "totalAmount": 1150000000,
  "shippingAddress": {
    "street": "123 Đường ABC",
    "city": "Hà Nội",
    "state": "Hà Nội",
    "postalCode": "100000",
    "country": "Vietnam"
  }
}
```

### Lấy đơn hàng của người dùng

```
GET /orders?page=1&limit=10&status=pending
Query: page, limit, status
```

### Lấy chi tiết đơn hàng

```
GET /orders/:id
Headers: Authorization: Bearer <token>
```

### Lấy tất cả đơn hàng (Admin)

```
GET /orders/admin/all?page=1&limit=20&status=pending
```

### Cập nhật trạng thái đơn (Admin/Staff)

```
PATCH /orders/:id/status
Headers: Authorization: Bearer <token>
Body: { "status": "confirmed" }
Status: pending, confirmed, processing, completed, cancelled, refunded
```

### Cập nhật trạng thái thanh toán (Admin)

```
PATCH /orders/:id/payment-status
Headers: Authorization: Bearer <token>
Body: {
  "paymentStatus": "completed",
  "transactionId": "..."
}
```

### Hủy đơn hàng

```
PATCH /orders/:id/cancel
Headers: Authorization: Bearer <token>
Body: { "reason": "..." }
```

### Thống kê đơn hàng (Admin)

```
GET /orders/stats/overview
Headers: Authorization: Bearer <token>
```

---

## 4. Appointments (Lịch hẹn)

### Tạo lịch hẹn

```
POST /appointments
Headers: Authorization: Bearer <token>
Body: {
  "type": "test_drive|viewing|consultation",
  "appointmentDate": "2024-12-10",
  "startTime": "09:00",
  "endTime": "10:00",
  "carId": "...",
  "branch": "...",
  "purpose": "...",
  "notes": "..."
}
```

### Lấy lịch hẹn của người dùng

```
GET /appointments?page=1&limit=10&status=pending
Query: page, limit, status
```

### Lấy chi tiết lịch hẹn

```
GET /appointments/:id
Headers: Authorization: Bearer <token>
```

### Lấy tất cả lịch hẹn (Admin/Staff)

```
GET /appointments/admin/all?page=1&limit=20&status=pending
```

### Cập nhật lịch hẹn (Admin/Staff)

```
PUT /appointments/:id
Headers: Authorization: Bearer <token>
Body: {
  "status": "confirmed|completed|cancelled",
  "assignedStaff": "userId",
  "internalNotes": "..."
}
```

### Hủy lịch hẹn

```
PATCH /appointments/:id/cancel
Headers: Authorization: Bearer <token>
Body: { "reason": "..." }
```

### Đánh giá lịch hẹn

```
PATCH /appointments/:id/rate
Headers: Authorization: Bearer <token>
Body: {
  "rating": 5,
  "feedback": "..."
}
```

---

## 5. Notifications (Thông báo)

### Lấy thông báo

```
GET /notifications?page=1&limit=20&isRead=false
Query: page, limit, isRead
```

### Đếm chưa đọc

```
GET /notifications/count/unread
Headers: Authorization: Bearer <token>
```

### Đánh dấu đã đọc

```
PATCH /notifications/:id/read
Headers: Authorization: Bearer <token>
```

### Đánh dấu tất cả đã đọc

```
PATCH /notifications/mark-all/read
Headers: Authorization: Bearer <token>
```

### Xóa thông báo

```
DELETE /notifications/:id
Headers: Authorization: Bearer <token>
```

### Gửi thông báo (Admin/Staff)

```
POST /notifications/send
Headers: Authorization: Bearer <token>
Body: {
  "userId": "...",
  "type": "order|appointment|promotion|reminder|price_drop|new_car",
  "title": "...",
  "message": "...",
  "icon": "...",
  "relatedModel": "Order|Appointment",
  "relatedId": "..."
}
```

---

## 6. Favorites (Yêu thích)

### Thêm yêu thích

```
POST /favorites
Headers: Authorization: Bearer <token>
Body: { "carId": "..." }
```

### Lấy danh sách yêu thích

```
GET /favorites?page=1&limit=20
Headers: Authorization: Bearer <token>
```

### Xóa yêu thích

```
DELETE /favorites/:carId
Headers: Authorization: Bearer <token>
```

---

## 7. Shopping Cart (Giỏ hàng)

### Thêm vào giỏ

```
POST /cart
Headers: Authorization: Bearer <token>
Body: { "carId": "...", "quantity": 1, "carPrice": 1150000000 }
```

### Lấy giỏ hàng

```
GET /cart
Headers: Authorization: Bearer <token>
```

### Cập nhật sản phẩm trong giỏ

```
PATCH /cart/:carId
Headers: Authorization: Bearer <token>
Body: { "quantity": 2, "notes": "..." }
```

### Xóa khỏi giỏ

```
DELETE /cart/:carId
Headers: Authorization: Bearer <token>
```

### Xóa giỏ

```
DELETE /cart
Headers: Authorization: Bearer <token>
```

---

## 8. Reviews & Content (Đánh giá & Nội dung)

### Tạo review

```
POST /reviews
Headers: Authorization: Bearer <token>
Body: {
  "car": "carId",
  "rating": 5,
  "title": "...",
  "comment": "..."
}
```

### Lấy review xe

```
GET /reviews/car/:carId?page=1&limit=10
```

### Lấy tất cả review (Admin)

```
GET /reviews?page=1&limit=20&status=pending
```

### Cập nhật status review (Admin)

```
PATCH /reviews/:id/status
Headers: Authorization: Bearer <token>
Body: {
  "status": "approved|rejected",
  "adminComment": "...",
  "rejectionReason": "..."
}
```

### Tạo bài viết (Admin/Staff)

```
POST /posts
Headers: Authorization: Bearer <token>
Body: {
  "title": "...",
  "content": "...",
  "excerpt": "...",
  "category": "news|review|tutorial|maintenance|buying-guide|comparison",
  "tags": ["tag1", "tag2"],
  "featuredImage": "...",
  "metaTitle": "...",
  "metaDescription": "...",
  "metaKeywords": ["key1", "key2"]
}
```

### Lấy bài viết

```
GET /posts?page=1&limit=10&category=news
```

### Lấy chi tiết bài viết

```
GET /posts/:slug
```

### Cập nhật bài viết (Admin/Staff)

```
PUT /posts/:id
Headers: Authorization: Bearer <token>
Body: { ...same as create... }
```

### Xóa bài viết (Admin)

```
DELETE /posts/:id
Headers: Authorization: Bearer <token>
```

---

## 9. Contact & Inquiries (Liên hệ)

### Gửi form liên hệ

```
POST /contact
Body: {
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "0912345678",
  "subject": "...",
  "message": "..."
}
```

### Lấy danh sách liên hệ (Admin)

```
GET /contacts?page=1&limit=20&status=new
Headers: Authorization: Bearer <token>
```

---

## Error Codes

- `200` - OK
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `500` - Internal Server Error

## Environment Variables

```
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://...
JWT_SECRET=...
FRONTEND_URL=http://localhost:3000
```

---

## Installation & Running

```bash
# Install dependencies
npm install

# Copy .env file
cp .env.example .env

# Seed database
npm run seed

# Development
npm run dev

# Production
npm start
```

---

Để biết thêm chi tiết, xem README.md
