require("dotenv").config();
const mongoose = require("mongoose");
const User = require("../src/models/User");
const Car = require("../src/models/Car");
const Branch = require("../src/models/Branch");
const { USER_ROLES } = require("../src/constants");

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log("MongoDB Connected");
  } catch (error) {
    console.error("Database connection error:", error);
    process.exit(1);
  }
};

const seedDatabase = async () => {
  try {
    await connectDB();

    // Clear existing data
    await User.deleteMany({});
    await Car.deleteMany({});
    await Branch.deleteMany({});

    console.log("Cleared existing data");

    // Create branches
    const branches = await Branch.insertMany([
      {
        name: "Chi nhánh Hà Nội",
        code: "BH_HN",
        email: "hanoi@carshop.com",
        phone: "024-3456-7890",
        address: {
          street: "123 Đường Lý Thái Tổ",
          city: "Hà Nội",
          state: "Hà Nội",
          postalCode: "100000",
          country: "Vietnam",
        },
        isActive: true,
      },
      {
        name: "Chi nhánh TP.HCM",
        code: "BH_HCM",
        email: "hcm@carshop.com",
        phone: "028-1234-5678",
        address: {
          street: "456 Đường Nguyễn Hữu Cảnh",
          city: "TP.HCM",
          state: "TP.HCM",
          postalCode: "700000",
          country: "Vietnam",
        },
        isActive: true,
      },
    ]);

    console.log("Created branches");

    // Create admin user
    const admin = await User.create({
      firstName: "Admin",
      lastName: "CarShop",
      email: "admin@carshop.com",
      password: "Admin@123456",
      phone: "0901234567",
      role: USER_ROLES.ADMIN,
      status: "active",
      emailVerified: true,
    });

    // Create staff user
    const staff = await User.create({
      firstName: "Staff",
      lastName: "CarShop",
      email: "staff@carshop.com",
      password: "Staff@123456",
      phone: "0987654321",
      role: USER_ROLES.STAFF,
      status: "active",
      emailVerified: true,
    });

    // Create regular user
    const user = await User.create({
      firstName: "User",
      lastName: "CarShop",
      email: "user@carshop.com",
      password: "User@123456",
      phone: "0912345678",
      role: USER_ROLES.USER,
      status: "active",
      emailVerified: true,
    });

    console.log("Created users");

    // Create sample cars
    const cars = await Car.insertMany([
      {
        make: "Toyota",
        model: "Camry",
        year: 2024,
        vin: "JTEBD362X0123456",
        color: "Trắng",
        fuelType: "petrol",
        transmission: "automatic",
        bodyType: "sedan",
        driveType: "fwd",
        doors: 4,
        seats: 5,
        mileage: 0,
        engineCapacity: "2.5L",
        horsepower: 178,
        originalPrice: 1200000000,
        salePrice: 1150000000,
        status: "new",
        branch: branches[0]._id,
        createdBy: staff._id,
        isFeatured: true,
        description: "Xe Camry 2024 với công nghệ mới nhất",
      },
      {
        make: "Honda",
        model: "Civic",
        year: 2023,
        vin: "JHMGK5C32CU123456",
        color: "Xanh",
        fuelType: "petrol",
        transmission: "automatic",
        bodyType: "sedan",
        driveType: "fwd",
        doors: 4,
        seats: 5,
        mileage: 15000,
        engineCapacity: "1.8L",
        horsepower: 158,
        originalPrice: 800000000,
        salePrice: 750000000,
        discount: 50000000,
        status: "used",
        branch: branches[0]._id,
        createdBy: staff._id,
      },
      {
        make: "BMW",
        model: "X5",
        year: 2024,
        vin: "WBADT43452G912345",
        color: "Đen",
        fuelType: "diesel",
        transmission: "automatic",
        bodyType: "suv",
        driveType: "awd",
        doors: 4,
        seats: 7,
        mileage: 0,
        engineCapacity: "3.0L",
        horsepower: 335,
        originalPrice: 3500000000,
        salePrice: 3300000000,
        status: "new",
        branch: branches[1]._id,
        createdBy: staff._id,
        isFeatured: true,
      },
    ]);

    console.log("Created sample cars");

    // Update branch manager
    branches[0].manager = staff._id;
    await branches[0].save();

    console.log("Database seeded successfully!");
    process.exit(0);
  } catch (error) {
    console.error("Seeding error:", error);
    process.exit(1);
  }
};

seedDatabase();
