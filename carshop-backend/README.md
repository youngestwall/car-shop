# CarShop Backend

Hệ thống quản lý cửa hàng xe hơi toàn diện

## Tính năng chính

1. **Quản lý người dùng & Phân quyền**

   - Đăng ký/Đăng nhập (Email, Mạng xã hội, OTP)
   - Phân quyền: Admin, Nhân viên, Người dùng
   - Profile người dùng với lịch sử tương tác

2. **Quản lý sản phẩm (Xe)**

   - CRUD thông tin xe: hãng, model, năm, giá, nhiên liệu
   - Đa phương tiện: ảnh 360°, video, brochure
   - Trạng thái xe: mới/cũ, tồn kho/đã bán
   - Lọc nâng cao: giá, năm, hãng, tính năng

3. **Tìm kiếm & Lọc**

   - Full-text search
   - Lọc theo 20+ tiêu chí
   - Gợi ý tìm kiếm thông minh

4. **Quản lý đơn hàng & Giao dịch**

   - Giỏ hàng, yêu cầu mua xe
   - Xử lý đặt cọc, thanh toán
   - Lịch sử giao dịch
   - Tích hợp cổng thanh toán

5. **Hẹn lịch & Tư vấn**

   - Đặt lịch lái thử
   - Đặt lịch xem xe
   - Yêu cầu báo giá, tư vấn tài chính

6. **Quản lý kho & Chi nhánh**

   - Quản lý số lượng xe tại các chi nhánh
   - Theo dõi tình trạng kho
   - Chuyển xe giữa các chi nhánh

7. **Marketing & Khuyến mãi**

   - Mã giảm giá, chương trình khuyến mãi
   - Xe nổi bật, xe đề xuất
   - Thông báo giá tốt, xe mới về

8. **Bài viết & Nội dung**

   - Tin tức ô tô, đánh giá xe
   - Hướng dẫn sử dụng, bảo dưỡng
   - Blog chuyên ngành

9. **Thông báo & Liên hệ**

   - Push notification, email marketing
   - Chat trực tuyến
   - Form liên hệ, gọi lại tư vấn

10. **Báo cáo & Thống kê**
    - Doanh số theo thời gian, chi nhánh
    - Hiệu quả marketing
    - Dashboard quản trị

## Cấu trúc thư mục

```
carshop-backend/
├── src/
│   ├── config/              # Cấu hình ứng dụng
│   ├── models/              # Mongoose schemas
│   ├── controllers/         # Logic xử lý request
│   ├── routes/              # API routes
│   ├── middleware/          # Custom middleware
│   ├── services/            # Business logic
│   ├── utils/               # Utility functions
│   ├── validators/          # Input validation
│   ├── constants/           # Constants & enums
│   └── index.js             # Entry point
├── scripts/                 # Database seeding, migrations
├── tests/                   # Unit & integration tests
├── uploads/                 # File uploads
├── .env.example             # Environment variables template
├── .gitignore
├── package.json
└── README.md
```

## Cài đặt

1. Clone repository
2. Cài đặt dependencies: `npm install`
3. Copy `.env.example` thành `.env` và cấu hình
4. Chạy development: `npm run dev`
5. Chạy production: `npm start`

## Technologies Used

- **Framework:** Express.js
- **Database:** MongoDB (Atlas)
- **Authentication:** JWT, OAuth2
- **Payment:** VNPay, Momo, Stripe
- **Email:** Nodemailer
- **SMS:** Twilio
- **File Upload:** Cloudinary
- **Search:** Elasticsearch
- **Cache:** Redis
- **Real-time:** Socket.io
- **Job Queue:** Bull
