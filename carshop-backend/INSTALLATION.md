# Hướng Dẫn Cài Đặt & Chạy CarShop Backend

## Yêu Cầu Hệ Thống

- Node.js >= 16
- npm >= 8
- MongoDB Atlas (hoặc MongoDB local)
- Git

## Bước 1: Clone Repository

```bash
cd d:\training-code\car-shop\carshop-backend
```

## Bước 2: Cài Đặt Dependencies

```bash
npm install
```

Nếu gặp lỗi, hãy thử:

```bash
npm install --legacy-peer-deps
npm cache clean --force
```

## Bước 3: Cấu Hình Environment

File `.env` đã được tạo sẵn với MongoDB connection:

```
MONGODB_URI=mongodb+srv://phainie03_db_user:J2uhhT89YgEQDhTD@cluster0.i0orvqp.mongodb.net/?appName=Cluster0
```

Bạn có thể tùy chỉnh các biến khác nếu cần.

## Bước 4: Khởi Tạo Database (Optional)

Để tạo dữ liệu mẫu:

```bash
npm run seed
```

Điều này sẽ tạo:

- 1 Admin user (admin@carshop.com)
- 1 Staff user (staff@carshop.com)
- 1 Regular user (user@carshop.com)
- 2 Branches
- 3 Sample cars

**Tất cả mật khẩu mẫu đều có format: `[Role]@123456`**

## Bước 5: Chạy Server

### Development Mode (với auto-reload)

```bash
npm run dev
```

Server sẽ chạy tại: `http://localhost:5000`

### Production Mode

```bash
npm start
```

## Cấu Trúc Project

```
carshop-backend/
├── src/
│   ├── config/
│   │   ├── database.js         # MongoDB connection
│   │   └── redis.js            # Redis connection
│   ├── models/                 # Mongoose schemas
│   │   ├── User.js
│   │   ├── Car.js
│   │   ├── Order.js
│   │   ├── Appointment.js
│   │   ├── Notification.js
│   │   ├── Branch.js
│   │   ├── Review.js
│   │   ├── Coupon.js
│   │   ├── Favorite.js
│   │   └── AdminDashboard.js
│   ├── controllers/            # (Có thể thêm sau)
│   ├── routes/                 # API endpoints
│   │   ├── authRoutes.js
│   │   ├── carRoutes.js
│   │   ├── orderRoutes.js
│   │   ├── appointmentRoutes.js
│   │   ├── notificationRoutes.js
│   │   ├── miscRoutes.js
│   │   └── contentRoutes.js
│   ├── services/               # Business logic
│   │   ├── authService.js
│   │   ├── carService.js
│   │   ├── orderService.js
│   │   └── emailService.js
│   ├── middleware/             # Custom middleware
│   │   ├── auth.js
│   │   ├── errorHandler.js
│   │   └── rateLimiter.js
│   ├── utils/                  # Utility functions
│   │   └── helpers.js
│   ├── validators/             # Input validation (có thể thêm sau)
│   ├── constants/              # Constants & enums
│   │   └── index.js
│   └── index.js                # Entry point
├── scripts/
│   └── seed.js                 # Database seeding
├── tests/                      # Unit & integration tests (có thể thêm sau)
├── uploads/                    # Uploaded files directory
├── .env                        # Environment variables
├── .env.example                # Template for .env
├── .gitignore
├── package.json
├── README.md
└── API_DOCUMENTATION.md        # API docs
```

## Các Endpoint Chính

### Authentication

- `POST /api/auth/register` - Đăng ký
- `POST /api/auth/login` - Đăng nhập
- `GET /api/auth/me` - Lấy thông tin hiện tại
- `PUT /api/auth/profile` - Cập nhật profile

### Cars

- `GET /api/cars` - Lấy danh sách xe
- `GET /api/cars/:id` - Chi tiết xe
- `POST /api/cars` - Tạo xe (Admin/Staff)
- `PUT /api/cars/:id` - Cập nhật xe (Admin/Staff)
- `DELETE /api/cars/:id` - Xóa xe (Admin)

### Orders

- `POST /api/orders` - Tạo đơn hàng
- `GET /api/orders` - Lấy đơn hàng của user
- `GET /api/orders/:id` - Chi tiết đơn hàng
- `PATCH /api/orders/:id/status` - Cập nhật status (Admin/Staff)

### Appointments

- `POST /api/appointments` - Tạo lịch hẹn
- `GET /api/appointments` - Lấy lịch hẹn của user
- `PATCH /api/appointments/:id/cancel` - Hủy lịch hẹn

### Notifications

- `GET /api/notifications` - Lấy thông báo
- `PATCH /api/notifications/:id/read` - Đánh dấu đã đọc
- `DELETE /api/notifications/:id` - Xóa thông báo

### Content

- `POST /api/reviews` - Tạo đánh giá
- `GET /api/reviews/car/:carId` - Lấy đánh giá xe
- `POST /api/posts` - Tạo bài viết (Admin/Staff)
- `GET /api/posts` - Lấy danh sách bài viết

### Others

- `POST /api/favorites` - Thêm yêu thích
- `GET /api/favorites` - Danh sách yêu thích
- `POST /api/cart` - Thêm giỏ hàng
- `GET /api/cart` - Giỏ hàng của user
- `POST /api/contact` - Gửi form liên hệ

## Testing Postman

Bạn có thể test API bằng Postman. Hãy:

1. Tạo request `POST` tới `http://localhost:5000/api/auth/login`
2. Body (raw JSON):

```json
{
  "email": "admin@carshop.com",
  "password": "Admin@123456"
}
```

3. Copy token từ response
4. Dùng token này trong header `Authorization: Bearer <token>` cho các request khác

## Troubleshooting

### Lỗi: "connect ECONNREFUSED"

- MongoDB không kết nối được
- Kiểm tra MONGODB_URI trong .env
- Kiểm tra internet connection

### Lỗi: "Port 5000 already in use"

```bash
# Tìm process dùng port 5000
netstat -ano | findstr :5000
# Kill process (thay PID)
taskkill /PID <PID> /F
```

### Lỗi: "Cannot find module"

```bash
npm install
```

## Environment Variables Cần Thiết

```bash
# Database
MONGODB_URI=...
DB_NAME=carshop

# JWT
JWT_SECRET=...
JWT_EXPIRE=7d
REFRESH_TOKEN_SECRET=...
REFRESH_TOKEN_EXPIRE=30d

# Server
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

## Tính Năng Khả Dụng

✅ Xác thực & Phân quyền (Auth)
✅ Quản lý người dùng
✅ Quản lý sản phẩm (Xe)
✅ Tìm kiếm & Lọc nâng cao
✅ Quản lý đơn hàng
✅ Lịch hẹn & Tư vấn
✅ Thông báo
✅ Yêu thích & Giỏ hàng
✅ Đánh giá & Bài viết
✅ Liên hệ & Inquiry
✅ Báo cáo (Admin)

⏳ Tính năng sắp tới:

- OAuth (Google, Facebook)
- Thanh toán (VNPay, Momo, Stripe)
- Upload ảnh/video
- Chat trực tuyến
- Email marketing
- Analytics dashboard

## Stack Công Nghệ

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB (Atlas)
- **Authentication**: JWT
- **Email**: Nodemailer
- **Validation**: Express-validator, Joi
- **Security**: Helmet, CORS, Rate Limiting
- **Development**: Nodemon

## Liên Hệ & Hỗ Trợ

Nếu gặp bất kỳ vấn đề nào, vui lòng:

1. Kiểm tra lại tất cả bước cài đặt
2. Xem xét file logs
3. Kiểm tra MongoDB connection
4. Xem API_DOCUMENTATION.md

---

**Chúc bạn phát triển vui vẻ! 🚀**
