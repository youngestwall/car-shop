import dotenv from "dotenv";
import mongoose from "mongoose";
import bcryptjs from "bcryptjs";
import User from "../models/User.js";
import Car from "../models/Car.js";
import Customer from "../models/Customer.js";
import Order from "../models/Order.js";
import Appointment from "../models/Appointment.js";
import Article from "../models/Article.js";
import Review from "../models/Review.js";

dotenv.config();

const seedDatabase = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI, {
      dbName: process.env.DATABASE_NAME,
    });
    console.log("✓ Connected to MongoDB");

    // Clear existing data
    await Promise.all([
      User.deleteMany({}),
      Car.deleteMany({}),
      Customer.deleteMany({}),
      Order.deleteMany({}),
      Appointment.deleteMany({}),
      Article.deleteMany({}),
      Review.deleteMany({}),
    ]);
    console.log("✓ Cleared existing data");

    // ============== CREATE USERS ==============
    const hashedPassword = await bcryptjs.hash("123456", 10);

    const users = await User.insertMany([
      // Admin user
      {
        email: "admin@carshop.com",
        password: hashedPassword,
        fullName: "Admin User",
        phone: "0912345678",
        role: "admin",
        isActive: true,
        isVerified: true,
        createdAt: new Date("2024-01-01"),
      },
      // Manager user
      {
        email: "manager@carshop.com",
        password: hashedPassword,
        fullName: "Manager User",
        phone: "0912345679",
        role: "manager",
        isActive: true,
        isVerified: true,
        createdAt: new Date("2024-01-02"),
      },
      // Sales staff users
      {
        email: "sales1@carshop.com",
        password: hashedPassword,
        fullName: "Nguyễn Văn A",
        phone: "0912345680",
        role: "sales_staff",
        isActive: true,
        isVerified: true,
        createdAt: new Date("2024-01-03"),
      },
      {
        email: "sales2@carshop.com",
        password: hashedPassword,
        fullName: "Trần Thị B",
        phone: "0912345681",
        role: "sales_staff",
        isActive: true,
        isVerified: true,
        createdAt: new Date("2024-01-04"),
      },
      // Customer users
      {
        email: "customer1@example.com",
        password: hashedPassword,
        fullName: "Phạm Văn C",
        phone: "0912345682",
        role: "customer",
        isActive: true,
        isVerified: true,
        createdAt: new Date("2024-01-05"),
      },
      {
        email: "customer2@example.com",
        password: hashedPassword,
        fullName: "Hoàng Thị D",
        phone: "0912345683",
        role: "customer",
        isActive: true,
        isVerified: true,
        createdAt: new Date("2024-01-06"),
      },
      {
        email: "customer3@example.com",
        password: hashedPassword,
        fullName: "Lê Văn E",
        phone: "0912345684",
        role: "customer",
        isActive: true,
        isVerified: true,
        createdAt: new Date("2024-01-07"),
      },
    ]);
    console.log(`✓ Created ${users.length} users`);

    // ============== CREATE CARS ==============
    const cars = await Car.insertMany([
      {
        name: "Toyota Camry 2024",
        brand: "Toyota",
        model: "Camry",
        year: 2024,
        price: 1200000000,
        color: "Trắng",
        fuelType: "Xăng",
        transmission: "Tự động",
        engine: "2.5L",
        mileage: 0,
        description: "Chiếc Camry 2024 mới nhất với công nghệ tiên tiến",
        images: ["https://via.placeholder.com/400x300?text=Camry"],
        status: "available",
        viewCount: 150,
        likeCount: 25,
        createdAt: new Date("2024-01-10"),
      },
      {
        name: "Honda Accord 2024",
        brand: "Honda",
        model: "Accord",
        year: 2024,
        price: 1000000000,
        color: "Đen",
        fuelType: "Xăng",
        transmission: "Tự động",
        engine: "2.0L",
        mileage: 0,
        description: "Honda Accord với thiết kế hiện đại",
        images: ["https://via.placeholder.com/400x300?text=Accord"],
        status: "available",
        viewCount: 200,
        likeCount: 30,
        createdAt: new Date("2024-01-11"),
      },
      {
        name: "Mazda CX-5 2024",
        brand: "Mazda",
        model: "CX-5",
        year: 2024,
        price: 900000000,
        color: "Xám",
        fuelType: "Xăng",
        transmission: "Tự động",
        engine: "2.5L",
        mileage: 0,
        description: "SUV Mazda CX-5 phổ biến",
        images: ["https://via.placeholder.com/400x300?text=CX-5"],
        status: "available",
        viewCount: 180,
        likeCount: 28,
        createdAt: new Date("2024-01-12"),
      },
      {
        name: "BMW 320i 2024",
        brand: "BMW",
        model: "320i",
        year: 2024,
        price: 1800000000,
        color: "Bạc",
        fuelType: "Xăng",
        transmission: "Tự động",
        engine: "2.0L Turbo",
        mileage: 0,
        description: "BMW 320i sang trọng",
        images: ["https://via.placeholder.com/400x300?text=BMW"],
        status: "available",
        viewCount: 250,
        likeCount: 45,
        createdAt: new Date("2024-01-13"),
      },
      {
        name: "Mercedes-Benz C300 2024",
        brand: "Mercedes-Benz",
        model: "C300",
        year: 2024,
        price: 2000000000,
        color: "Trắng",
        fuelType: "Xăng",
        transmission: "Tự động",
        engine: "2.0L Turbo",
        mileage: 0,
        description: "Mercedes-Benz C300 cao cấp",
        images: ["https://via.placeholder.com/400x300?text=Mercedes"],
        status: "available",
        viewCount: 300,
        likeCount: 50,
        createdAt: new Date("2024-01-14"),
      },
    ]);
    console.log(`✓ Created ${cars.length} cars`);

    // ============== CREATE CUSTOMERS ==============
    const customers = await Customer.insertMany([
      {
        userId: users[4]._id,
        interestedCars: [cars[0]._id, cars[1]._id],
        assignedSalesStaffId: users[2]._id,
        notes: [],
        interestLevel: "hot",
        createdAt: new Date("2024-01-15"),
      },
      {
        userId: users[5]._id,
        interestedCars: [cars[2]._id],
        assignedSalesStaffId: users[3]._id,
        notes: [],
        interestLevel: "warm",
        createdAt: new Date("2024-01-16"),
      },
      {
        userId: users[6]._id,
        interestedCars: [cars[3]._id, cars[4]._id],
        assignedSalesStaffId: users[2]._id,
        notes: [],
        interestLevel: "hot",
        createdAt: new Date("2024-01-17"),
      },
    ]);
    console.log(`✓ Created ${customers.length} customers`);

    // ============== CREATE ORDERS ==============
    const orders = await Order.insertMany([
      {
        orderNumber: "ORD-001",
        customerId: users[4]._id,
        carId: cars[0]._id,
        salesStaffId: users[2]._id,
        totalPrice: cars[0].price,
        status: "completed",
        paymentMethod: "credit_card",
        deliveryAddress: "123 Đường Nguyễn Huệ, TPHCM",
        deliveryDate: new Date("2024-02-01"),
        createdAt: new Date("2024-01-20"),
      },
      {
        orderNumber: "ORD-002",
        customerId: users[5]._id,
        carId: cars[2]._id,
        salesStaffId: users[3]._id,
        totalPrice: cars[2].price,
        status: "pending",
        paymentMethod: "bank_transfer",
        deliveryAddress: "456 Đường Lê Lợi, Hà Nội",
        createdAt: new Date("2024-01-21"),
      },
      {
        orderNumber: "ORD-003",
        customerId: users[6]._id,
        carId: cars[4]._id,
        salesStaffId: users[2]._id,
        totalPrice: cars[4].price,
        status: "processing",
        paymentMethod: "credit_card",
        deliveryAddress: "789 Đường Hàm Nghi, Cần Thơ",
        createdAt: new Date("2024-01-22"),
      },
    ]);
    console.log(`✓ Created ${orders.length} orders`);

    // ============== CREATE APPOINTMENTS ==============
    const appointments = await Appointment.insertMany([
      {
        customerId: users[4]._id,
        carId: cars[0]._id,
        salesStaffId: users[2]._id,
        type: "test_drive",
        appointmentDate: new Date("2024-02-05T09:00:00"),
        location: "Showroom TPHCM",
        status: "completed",
        createdAt: new Date("2024-01-20"),
      },
      {
        customerId: users[5]._id,
        carId: cars[2]._id,
        salesStaffId: users[3]._id,
        type: "view_car",
        appointmentDate: new Date("2024-02-10T14:00:00"),
        location: "Showroom Hà Nội",
        status: "scheduled",
        createdAt: new Date("2024-01-21"),
      },
      {
        customerId: users[6]._id,
        carId: cars[4]._id,
        salesStaffId: users[2]._id,
        type: "consultation",
        appointmentDate: new Date("2024-02-15T10:00:00"),
        location: "Showroom TPHCM",
        status: "scheduled",
        createdAt: new Date("2024-01-22"),
      },
    ]);
    console.log(`✓ Created ${appointments.length} appointments`);

    // ============== CREATE ARTICLES ==============
    const articles = await Article.insertMany([
      {
        title: "Hướng dẫn chọn xe hợp với ngân sách",
        slug: "huong-dan-chon-xe-hop-ngan-sach",
        content:
          "Bài viết hướng dẫn chi tiết về cách chọn xe phù hợp với ngân sách của bạn...",
        author: users[1]._id,
        category: "guide",
        isFeatured: true,
        isPublished: true,
        viewCount: 500,
        createdAt: new Date("2024-01-01"),
      },
      {
        title: "Top 5 xe ô tô bán chạy nhất năm 2024",
        slug: "top-5-xe-o-to-ban-chay-nhat-2024",
        content: "Danh sách 5 chiếc xe bán chạy nhất trong năm 2024...",
        author: users[1]._id,
        category: "news",
        isFeatured: true,
        isPublished: true,
        viewCount: 1200,
        createdAt: new Date("2024-01-05"),
      },
      {
        title: "Bảo dưỡng xe định kỳ - Những điều cần biết",
        slug: "bao-duong-xe-dinh-ky",
        content: "Hướng dẫn bảo dưỡng định kỳ cho xe ô tô của bạn...",
        author: users[1]._id,
        category: "maintenance",
        isFeatured: false,
        isPublished: true,
        viewCount: 300,
        createdAt: new Date("2024-01-10"),
      },
    ]);
    console.log(`✓ Created ${articles.length} articles`);

    // ============== CREATE REVIEWS ==============
    const reviews = await Review.insertMany([
      {
        carId: cars[0]._id,
        customerId: users[4]._id,
        rating: 5,
        title: "Xe rất tốt, tui rất hài lòng",
        content:
          "Chiếc xe này có chất lượng rất tốt, dịch vụ bán hàng cũng tuyệt vời.",
        isApproved: true,
        createdAt: new Date("2024-02-05"),
      },
      {
        carId: cars[0]._id,
        customerId: users[5]._id,
        rating: 4,
        title: "Rất tốt nhưng giá hơi cao",
        content: "Xe chất lượng tốt nhưng giá bán hơi cao so với thị trường.",
        isApproved: true,
        createdAt: new Date("2024-02-10"),
      },
      {
        carId: cars[2]._id,
        customerId: users[6]._id,
        rating: 5,
        title: "Giá cạnh tranh, chất lượng đảm bảo",
        content: "Mua xe ở đây rất hài lòng, giá cạnh tranh và chất lượng tốt.",
        isApproved: true,
        createdAt: new Date("2024-02-15"),
      },
    ]);
    console.log(`✓ Created ${reviews.length} reviews`);

    console.log("\n✓ Database seeding completed successfully!");
    console.log("\n📝 Test Credentials:");
    console.log("Admin: admin@carshop.com / 123456");
    console.log("Manager: manager@carshop.com / 123456");
    console.log("Sales: sales1@carshop.com / 123456");
    console.log("Customer: customer1@example.com / 123456");

    await mongoose.connection.close();
  } catch (error) {
    console.error("❌ Error seeding database:", error.message);
    process.exit(1);
  }
};

// Run seed
seedDatabase();
