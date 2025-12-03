# CarShop Backend - Installation Guide

## 📋 Yêu cầu tiên quyết

- Node.js v16+
- npm hoặc yarn
- MongoDB Atlas account
- SendGrid account (để gửi email)
- Twilio account (để gửi SMS)
- Stripe/VNPay/MoMo account (thanh toán)

## 🔧 Bước cài đặt

### 1. Clone Repository

```bash
git clone <repository-url>
cd carshop-backend
```

### 2. Cài đặt Dependencies

```bash
npm install
```

### 3. Cấu hình Environment Variables

```bash
cp .env.example .env
```

Chỉnh sửa file `.env` và cập nhật các giá trị:

```env
# Database
MONGODB_URI=mongodb+srv://phainie03_db_user:J2uhhT89YgEQDhTD@cluster0.i0orvqp.mongodb.net/?appName=Cluster0
DATABASE_NAME=carshop_db

# Server
PORT=5000
NODE_ENV=development
API_URL=http://localhost:5000

# JWT
JWT_SECRET=your_very_secret_key_change_this
JWT_EXPIRE=7d
JWT_REFRESH_SECRET=your_refresh_secret_key
JWT_REFRESH_EXPIRE=30d

# Email (SendGrid)
SENDGRID_API_KEY=SG.your_sendgrid_key

# SMS (Twilio)
TWILIO_ACCOUNT_SID=AC_your_sid
TWILIO_AUTH_TOKEN=your_auth_token
TWILIO_PHONE_NUMBER=+1234567890

# Stripe
STRIPE_SECRET_KEY=sk_live_your_key
STRIPE_PUBLIC_KEY=pk_live_your_key

# VNPay
VNPAY_TMNCODE=your_tmncode
VNPAY_HASHSECRET=your_hashsecret

# MoMo
MOMO_PARTNER_CODE=your_code
MOMO_ACCESS_KEY=your_key
MOMO_SECRET_KEY=your_secret

# Admin
ADMIN_EMAIL=admin@carshop.com
ADMIN_PHONE=0123456789

# App
APP_NAME=CarShop
APP_URL=http://localhost:3000
SUPPORT_EMAIL=support@carshop.com
```

### 4. Tạo Thư mục Uploads

```bash
mkdir -p uploads
touch uploads/.gitkeep
```

### 5. Khởi chạy Server

#### Development Mode (với auto-reload)

```bash
npm run dev
```

#### Production Mode

```bash
npm start
```

Server sẽ chạy tại `http://localhost:5000`

## ✅ Kiểm tra Cài đặt

### 1. Kiểm tra Health Check

```bash
curl http://localhost:5000/health
```

Kết quả mong đợi:

```json
{
  "success": true,
  "message": "Server is running",
  "timestamp": "2024-01-01T10:00:00.000Z"
}
```

### 2. Kiểm tra Database Connection

Sau khi start server, bạn sẽ thấy log:

```
✓ MongoDB Connected: cluster0.i0orvqp.mongodb.net
```

### 3. Kiểm tra API Endpoints

```bash
# Lấy danh sách xe
curl http://localhost:5000/api/cars

# Đăng ký (POST)
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "phone": "0123456789",
    "password": "Password123"
  }'
```

## 🔑 Cấu hình Các Dịch vụ Bên ngoài

### SendGrid (Email)

1. Đăng ký tại [SendGrid](https://sendgrid.com)
2. Tạo API Key
3. Cập nhật `SENDGRID_API_KEY` trong `.env`

### Twilio (SMS)

1. Đăng ký tại [Twilio](https://www.twilio.com)
2. Lấy Account SID, Auth Token, Phone Number
3. Cập nhật trong `.env`:
   - `TWILIO_ACCOUNT_SID`
   - `TWILIO_AUTH_TOKEN`
   - `TWILIO_PHONE_NUMBER`

### MongoDB Atlas

1. Đăng ký tại [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Tạo cluster
3. Tạo database user
4. Lấy connection string
5. Cập nhật `MONGODB_URI` trong `.env`

### Stripe (Thanh toán)

1. Đăng ký tại [Stripe](https://stripe.com)
2. Lấy Secret Key và Public Key
3. Cập nhật `STRIPE_SECRET_KEY` và `STRIPE_PUBLIC_KEY`

### VNPay (Thanh toán)

1. Đăng ký tại VNPay
2. Cấp TMN Code và Hash Secret
3. Cập nhật trong `.env`:
   - `VNPAY_TMNCODE`
   - `VNPAY_HASHSECRET`

### MoMo (Thanh toán)

1. Đăng ký tại MoMo
2. Lấy Partner Code, Access Key, Secret Key
3. Cập nhật trong `.env`

## 📦 Scripts NPM

```bash
# Khởi chạy server (development)
npm run dev

# Khởi chạy server (production)
npm start

# Chạy tests
npm test

# Chạy linter
npm run lint

# Seed dữ liệu (nếu có)
npm run seed
```

## 🗂️ Cấu trúc Thư mục

```
carshop-backend/
├── src/
│   ├── config/           # Cấu hình (database, env)
│   ├── controllers/      # Controllers (nếu sử dụng MVC)
│   ├── middleware/       # Middleware (auth, upload, error handling)
│   ├── models/          # MongoDB schemas
│   ├── routes/          # API routes
│   ├── services/        # Business logic
│   ├── utils/           # Helper functions, services
│   ├── validators/      # Input validation
│   └── server.js        # Entry point
├── uploads/             # File uploads
├── logs/                # Application logs
├── .env                 # Environment variables
├── .eslintrc.json       # ESLint config
├── .gitignore           # Git ignore rules
├── package.json         # Dependencies
└── README.md            # Documentation
```

## 🚨 Troubleshooting

### Database Connection Error

**Lỗi**: `Cannot connect to MongoDB`

**Giải pháp**:

1. Kiểm tra `MONGODB_URI` trong `.env`
2. Kiểm tra IP whitelist trên MongoDB Atlas
3. Kiểm tra kết nối internet

### Port Already in Use

**Lỗi**: `Error: listen EADDRINUSE :::5000`

**Giải pháp**:

1. Thay đổi PORT trong `.env`
2. Hoặc kill process: `lsof -ti:5000 | xargs kill -9` (Mac/Linux)

### Email Not Sending

**Lỗi**: Email không được gửi

**Giải pháp**:

1. Kiểm tra `SENDGRID_API_KEY`
2. Kiểm tra email address hợp lệ
3. Kiểm tra SendGrid account status

### SMS Not Sending

**Lỗi**: SMS không gửi được

**Giải pháp**:

1. Kiểm tra `TWILIO_ACCOUNT_SID` và `TWILIO_AUTH_TOKEN`
2. Kiểm tra phone number format (+1234567890)
3. Kiểm tra Twilio account balance

## 🔒 Security Best Practices

1. **Mật khẩu mạnh**: Sử dụng mật khẩu phức tạp cho JWT_SECRET
2. **Env variables**: Không commit `.env` file
3. **HTTPS**: Sử dụng HTTPS trong production
4. **CORS**: Cấu hình CORS đúng với frontend URL
5. **Rate Limiting**: Kích hoạt rate limiting
6. **Helmet**: Sử dụng helmet.js để bảo vệ headers

## 📝 Logging

Logs được lưu trong thư mục `/logs`:

- `error.log`: Lỗi hệ thống
- `combined.log`: Tất cả logs

## 🔄 Cập nhật Dependencies

```bash
npm update
npm audit
npm audit fix
```

## 🧪 Testing

```bash
npm test

# Test một file cụ thể
npm test -- src/tests/auth.test.js

# Test với coverage
npm test -- --coverage
```

## 🌐 CORS Configuration

Chỉnh sửa CORS origins trong `src/server.js`:

```javascript
const corsOptions = {
  origin: ["http://localhost:3000", "https://yourdomain.com"],
  credentials: true,
};
```

## 📱 Hỗ trợ

Nếu gặp vấn đề:

1. Kiểm tra logs trong `/logs` folder
2. Xem lại `.env` configuration
3. Kiểm tra MongoDB Atlas status
4. Liên hệ support@carshop.com

## ✨ Bước Tiếp Theo

1. Cài đặt frontend
2. Cấu hình CORS
3. Tạo tài khoản admin
4. Seed dữ liệu test
5. Deploy lên production
