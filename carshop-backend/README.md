# CarShop Backend API

Backend API cho hệ thống quản lý showroom ô tô hoàn chỉnh với đầy đủ tính năng.

## 🎯 Tính năng chính

### 1. Quản lý Người dùng & Phân quyền

- ✅ Đăng ký, đăng nhập (email, số điện thoại, OTP)
- ✅ Phân quyền: admin, nhân viên kinh doanh, quản lý, khách hàng
- ✅ Xác thực 2 bước, OTP cho giao dịch quan trọng
- ✅ Quản lý profile, lịch sử hoạt động
- ✅ Admin quản lý toàn bộ người dùng hệ thống

### 2. Quản lý Kho xe

- ✅ CRUD thông tin xe (thêm, sửa, xóa, xem)
- ✅ Thuộc tính xe đa dạng (hãng, model, năm, màu, nhiên liệu, giá...)
- ✅ Upload ảnh, video xe
- ✅ Lọc, tìm kiếm nâng cao
- ✅ Like/Favorite xe

### 3. Quản lý Đơn hàng & Giao dịch

- ✅ Tạo đơn hàng khi khách đặt cọc/mua xe
- ✅ Theo dõi trạng thái đơn hàng
- ✅ Kết nối cổng thanh toán (VNPay, MoMo, Stripe)
- ✅ Hỗ trợ thanh toán từng phần, trả góp

### 4. Quản lý Khách hàng tiềm năng (CRM)

- ✅ Lưu thông tin khách hàng quan tâm
- ✅ Ghi nhận yêu cầu tư vấn, lịch hẹn xem xe
- ✅ Phân loại khách theo mức độ quan tâm (hot/warm/cold)
- ✅ Gán nhân viên kinh doanh

### 5. Hẹn lịch Xem xe & Lái thử

- ✅ Đăng ký lịch hẹn xem xe online
- ✅ Quản lý lịch trình nhân viên
- ✅ Nhắc lịch tự động (SMS, email)
- ✅ Feedback từ khách hàng

### 6. Quản lý Bài viết & Tin tức (CMS)

- ✅ Đăng bài giới thiệu xe, tin khuyến mãi
- ✅ SEO, chia sẻ social
- ✅ Quản lý bình luận, đánh giá

### 7. Thống kê & Báo cáo Nâng cao

- ✅ Thống kê doanh thu theo ngày/tháng/năm
- ✅ Phân tích bán hàng (top cars, conversion rate)
- ✅ Phân khúc khách hàng
- ✅ Hiệu suất nhân viên
- ✅ Báo cáo đầy đủ (revenue, sales, customer, product)
- ✅ Dashboard quản trị

- ✅ Doanh thu theo tháng/quý/năm
- ✅ Số lượng xe đã bán, tồn kho
- ✅ Hiệu suất nhân viên

### 8. Hỗ trợ Thủ tục pháp lý

- ✅ Tính phí trước bạ, đăng ký, bảo hiểm
- ✅ Lưu trữ thông tin pháp lý xe
- ✅ Quản lý giấy tờ, hợp đồng

### 9. Quản lý Kho ảnh & Tài liệu

- ✅ Lưu ảnh xe, hợp đồng, biên lai
- ✅ Upload đa file, phân loại thư mục
- ✅ Xác minh tài liệu

### 10. Hệ thống Thông báo

- ✅ Thông báo đơn hàng, khách hàng tiềm năng
- ✅ Push notification, email, SMS
- ✅ Tùy chỉnh kênh thông báo

### 11. Đánh giá & Khiếu nại

- ✅ Khách hàng đánh giá xe, dịch vụ
- ✅ Hệ thống rating, review
- ✅ Quản lý khiếu nại, compensat ion

## 📦 Công nghệ sử dụng

- **Backend Framework**: Express.js
- **Database**: MongoDB Atlas
- **Authentication**: JWT (JSON Web Tokens)
- **File Upload**: Multer
- **Email**: SendGrid
- **SMS**: Twilio
- **Payment Gateways**: Stripe, VNPay, MoMo
- **Documentation**: Swagger/OpenAPI

## 🚀 Cài đặt

### 1. Clone repository

```bash
git clone <repo_url>
cd carshop-backend
```

### 2. Cài đặt dependencies

```bash
npm install
```

### 3. Cấu hình environment

```bash
cp .env.example .env
# Cập nhật các biến môi trường trong .env
```

### 4. Khởi chạy server

```bash
# Development mode
npm run dev

# Production mode
npm start
```

## 📚 API Documentation

### Authentication Endpoints

#### POST `/api/auth/register`

Đăng ký tài khoản mới

```json
{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@example.com",
  "phone": "0123456789",
  "password": "Password123"
}
```

#### POST `/api/auth/login`

Đăng nhập

```json
{
  "email": "john@example.com",
  "password": "Password123"
}
```

#### POST `/api/auth/verify-otp`

Xác minh OTP

```json
{
  "email": "john@example.com",
  "otp": "123456"
}
```

### Cars Endpoints

#### GET `/api/cars`

Lấy danh sách xe với phân trang và lọc

```
Query params:
- page: số trang (default: 1)
- limit: số item/trang (default: 10)
- brand: hãng xe
- model: model xe
- year: năm sản xuất
- status: trạng thái (in_stock/sold/on_hold/trading)
- fuelType: loại nhiên liệu
- minPrice, maxPrice: khoảng giá
- search: tìm kiếm toàn văn
```

#### POST `/api/cars`

Thêm xe mới (yêu cầu auth, quyền sales_staff)

```json
{
  "title": "Honda Civic 2023",
  "brand": "Honda",
  "model": "Civic",
  "year": 2023,
  "color": "Trắng",
  "fuelType": "petrol",
  "transmission": "automatic",
  "price": 700000000,
  "seats": 5,
  "engineCapacity": "1.5L",
  "features": ["ABS", "Power steering", "Air conditioning"]
}
```

### Orders Endpoints

#### POST `/api/orders`

Tạo đơn hàng mới

```json
{
  "customerId": "user_id",
  "carId": "car_id",
  "totalPrice": 700000000,
  "depositAmount": 100000000,
  "paymentMethod": "bank_transfer",
  "deliveryMethod": "delivery"
}
```

#### GET `/api/orders`

Lấy danh sách đơn hàng (yêu cầu auth, quyền manager)

#### GET `/api/orders/:id`

Lấy chi tiết đơn hàng

### Payments Endpoints

#### POST `/api/payments`

Tạo thanh toán mới

#### GET `/api/payments`

Lấy danh sách thanh toán

#### PATCH `/api/payments/:id/status`

Cập nhật trạng thái thanh toán

### Appointments Endpoints

#### POST `/api/appointments`

Đặt lịch hẹn xem xe

```json
{
  "customerId": "user_id",
  "carId": "car_id",
  "appointmentType": "view_car",
  "appointmentDate": "2024-12-20T10:00:00Z",
  "startTime": "10:00",
  "endTime": "10:30",
  "location": "Showroom"
}
```

#### GET `/api/appointments`

Lấy danh sách lịch hẹn

### Articles Endpoints

#### POST `/api/articles`

Đăng bài viết mới (yêu cầu auth)

#### GET `/api/articles`

Lấy danh sách bài viết

#### GET `/api/articles/:slug`

Lấy chi tiết bài viết

### Reviews Endpoints

#### POST `/api/reviews`

Thêm đánh giá

```json
{
  "carId": "car_id",
  "customerId": "user_id",
  "rating": 5,
  "title": "Xe tuyệt vời",
  "content": "Chất lượng tốt, dịch vụ chu đáo"
}
```

### Customers Endpoints

#### POST `/api/customers/profile`

Tạo hồ sơ khách hàng (yêu cầu auth)

#### GET `/api/customers/profile`

Lấy hồ sơ khách hàng (yêu cầu auth)

#### PUT `/api/customers/profile`

Cập nhật hồ sơ khách hàng (yêu cầu auth)

### Documents Endpoints

#### POST `/api/documents`

Upload tài liệu (yêu cầu auth)

#### GET `/api/documents`

Lấy danh sách tài liệu (yêu cầu auth)

### Notifications Endpoints

#### GET `/api/notifications`

Lấy thông báo (yêu cầu auth)

#### GET `/api/notifications/unread`

Lấy thông báo chưa đọc (yêu cầu auth)

#### POST `/api/notifications/:id/read`

Đánh dấu thông báo đã đọc (yêu cầu auth)

### Complaints Endpoints

#### POST `/api/complaints`

Gửi khiếu nại (yêu cầu auth)

#### GET `/api/complaints`

Lấy danh sách khiếu nại (yêu cầu auth, quyền manager)

## 🔐 Authentication

API sử dụng JWT tokens. Gửi token trong header:

```
Authorization: Bearer <token>
```

## 🛠️ Admin Dashboard & Management

### Admin Routes (`/api/admin/*`)

**Quản lý người dùng:**

- `GET /api/admin/users` - Lấy danh sách người dùng (với lọc, phân trang)
- `GET /api/admin/users/:userId` - Chi tiết người dùng
- `PUT /api/admin/users/:userId/role` - Cập nhật vai trò
- `PUT /api/admin/users/:userId/status` - Cập nhật trạng thái hoạt động
- `DELETE /api/admin/users/:userId` - Xóa người dùng
- `GET /api/admin/users/role/:role` - Lọc người dùng theo vai trò

**Dashboard & Thống kê:**

- `GET /api/admin/dashboard` - Tổng hợp thông tin dashboard (users, cars, orders, revenue, complaints)
- `GET /api/admin/revenue` - Thống kê doanh thu theo khoảng ngày
- `GET /api/admin/sales-performance` - Hiệu suất bán hàng của từng nhân viên
- `GET /api/admin/orders/analytics` - Phân tích trạng thái đơn hàng
- `GET /api/admin/complaints/analytics` - Phân tích khiếu nại

**Hệ thống:**

- `GET /api/admin/health` - Kiểm tra sức khỏe hệ thống
- `GET /api/admin/logs` - Xem logs hệ thống
- `POST /api/admin/notification/system` - Gửi thông báo hệ thống cho nhân viên

### Ví dụ sử dụng Admin API

```bash
# Lấy tất cả người dùng với phân trang
curl -X GET "http://localhost:5000/api/admin/users?page=1&limit=20" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"

# Cập nhật vai trò người dùng thành manager
curl -X PUT "http://localhost:5000/api/admin/users/USER_ID/role" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
  -d '{"role": "manager"}'

# Lấy dashboard statistics
curl -X GET "http://localhost:5000/api/admin/dashboard" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"

# Lấy thống kê doanh thu
curl -X GET "http://localhost:5000/api/admin/revenue?startDate=2024-01-01&endDate=2024-01-31" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

## 📊 Advanced Analytics (`/api/analytics/*`)

**Doanh thu:**

- `GET /api/analytics/revenue/monthly/:year` - Doanh thu theo tháng
- `GET /api/analytics/revenue/daily?startDate=&endDate=` - Doanh thu theo ngày
- `GET /api/analytics/revenue/gateway?startDate=&endDate=` - Doanh thu theo payment gateway

**Bán hàng:**

- `GET /api/analytics/sales/top-cars?limit=10` - Top 10 xe bán chạy nhất
- `GET /api/analytics/sales/conversion-rate?startDate=&endDate=` - Tỷ lệ chuyển đổi (views → sales)

**Khách hàng:**

- `GET /api/analytics/customers/segmentation` - Phân khúc khách hàng theo chi phí
- `GET /api/analytics/customers/top?limit=10` - Top 10 khách hàng chi tiêu nhiều nhất
- `GET /api/analytics/customers/new-trend?startDate=&endDate=` - Xu hướng khách hàng mới theo ngày

**Sản phẩm:**

- `GET /api/analytics/products/stats` - Thống kê xe theo hãng
- `GET /api/analytics/products/inventory` - Trạng thái kho (available/sold/reserved)
- `GET /api/analytics/products/most-viewed?limit=10` - Xe được xem nhiều nhất

**Đánh giá:**

- `GET /api/analytics/ratings/average` - Đánh giá trung bình
- `GET /api/analytics/ratings/distribution` - Phân bố sao (1-5 stars)
- `GET /api/analytics/ratings/top-cars?limit=10` - Top 10 xe có rating cao nhất

**Nhân viên:**

- `GET /api/analytics/staff/:staffId?startDate=&endDate=` - Hiệu suất chi tiết của nhân viên

**Báo cáo toàn diện:**

- `GET /api/analytics/report?startDate=&endDate=` - Báo cáo phân tích đầy đủ (revenue, sales, customers, products, ratings)

### Ví dụ sử dụng Analytics API

```bash
# Lấy doanh thu theo ngày
curl -X GET "http://localhost:5000/api/analytics/revenue/daily?startDate=2024-01-01&endDate=2024-01-31" \
  -H "Authorization: Bearer YOUR_TOKEN"

# Lấy 10 xe bán chạy nhất
curl -X GET "http://localhost:5000/api/analytics/sales/top-cars?limit=10" \
  -H "Authorization: Bearer YOUR_TOKEN"

# Lấy tỷ lệ chuyển đổi
curl -X GET "http://localhost:5000/api/analytics/sales/conversion-rate?startDate=2024-01-01&endDate=2024-01-31" \
  -H "Authorization: Bearer YOUR_TOKEN"

# Lấy báo cáo đầy đủ
curl -X GET "http://localhost:5000/api/analytics/report?startDate=2024-01-01&endDate=2024-12-31" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## ⏰ Scheduled Jobs & Automated Notifications

Hệ thống tự động chạy các công việc định kỳ để gửi thông báo:

**Appointment Reminders** (Mỗi 6 giờ):

- Gửi email & SMS nhắc nhở lịch hẹn 24 giờ trước
- Tạo notification trong ứng dụng

**Document Expiry Check** (Mỗi 24 giờ):

- Kiểm tra tài liệu sắp hết hạn
- Gửi thông báo cảnh báo đến người dùng

**Order Status Notifications** (Mỗi 1 giờ):

- Gửi thông báo khi trạng thái đơn hàng thay đổi
- Thông báo đến khách hàng về cập nhật đơn hàng

**Complaint Follow-up** (Mỗi 12 giờ):

- Kiểm tra khiếu nại chưa giải quyết quá 3 ngày
- Gửi thông báo theo dõi đến khách hàng

Jobs được khởi động tự động khi server chạy và chạy định kỳ theo lịch trình.

## 🔄 Database Seeding

Để populate dữ liệu test vào database:

```bash
npm run seed
```

Dữ liệu được tạo:

- 7 users (1 admin, 1 manager, 2 sales staff, 3 customers)
- 5 cars với đầy đủ thông tin
- 3 customer profiles
- 3 orders (various statuses)
- 3 appointments
- 3 articles/blog posts
- 3 reviews/ratings

**Test Credentials** (sau khi seed):

```
Admin: admin@carshop.com / 123456
Manager: manager@carshop.com / 123456
Sales Staff: sales1@carshop.com / 123456
Customer: customer1@example.com / 123456
```

## 📖 API Documentation (Swagger/OpenAPI)

Xem tài liệu API tương tác:

```
http://localhost:5000/api-docs
```

Swagger UI cung cấp:

- Interactive API documentation
- Try-it-out functionality (test các endpoints)
- Request/Response examples
- Authentication setup
- Schema definitions cho tất cả models

## 📋 Database Models

- **User**: Thông tin người dùng, quản lý xác thực
- **Car**: Thông tin xe, hình ảnh, video
- **Order**: Đơn hàng, tracking
- **Payment**: Thanh toán, phương thức thanh toán
- **Appointment**: Lịch hẹn xem xe
- **Customer**: Hồ sơ khách hàng, CRM
- **Article**: Bài viết, tin tức
- **Review**: Đánh giá, rating
- **Document**: Tài liệu pháp lý
- **Notification**: Thông báo
- **Complaint**: Khiếu nại

## 🛡️ Bảo mật

- Password hashing với bcryptjs
- JWT token authentication
- Rate limiting
- CORS configuration
- Helmet.js cho HTTP headers
- Input validation & sanitization
- Role-based access control (RBAC)

## 🚀 Deployment

### Production build

## 📋 Available NPM Scripts

```bash
# Development
npm run dev                    # Chạy server với nodemon (auto-reload)

# Production
npm start                      # Chạy server bình thường

# Database
npm run seed                   # Populate test data vào database

# Code Quality
npm run lint                   # Kiểm tra code style với ESLint
npm run test                   # Chạy unit tests
```

### Production build

```bash
npm start
```

### Environment variables cần thiết

- MONGODB_URI
- JWT_SECRET
- SENDGRID_API_KEY
- TWILIO_ACCOUNT_SID
- STRIPE_SECRET_KEY
- Các API key khác

## 📝 Logs

Logs được lưu trong thư mục `/logs`

## 🤝 Contribution

Tạo pull request với mô tả chi tiết các thay đổi.

## 📄 License

MIT

## 📞 Support

Email: support@carshop.com
