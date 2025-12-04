const Car = require("../models/Car");
const { INVENTORY_STATUS } = require("../constants");

class CarService {
  static async getAllCars(filters = {}, options = {}) {
    try {
      const {
        page = 1,
        limit = 20,
        sort = "-createdAt",
        make,
        model,
        year,
        minPrice,
        maxPrice,
        fuelType,
        bodyType,
        transmission,
        search,
      } = { ...filters, ...options };

      const query = {
        inventoryStatus: { $ne: INVENTORY_STATUS.SOLD },
      };

      // Filters
      if (make) query.make = new RegExp(make, "i");
      if (model) query.model = new RegExp(model, "i");
      if (year) query.year = year;
      if (fuelType) query.fuelType = fuelType;
      if (bodyType) query.bodyType = bodyType;
      if (transmission) query.transmission = transmission;

      // Price range
      if (minPrice || maxPrice) {
        query.salePrice = {};
        if (minPrice) query.salePrice.$gte = minPrice;
        if (maxPrice) query.salePrice.$lte = maxPrice;
      }

      // Full text search
      if (search) {
        query.$text = { $search: search };
      }

      const skip = (page - 1) * limit;

      const cars = await Car.find(query)
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .populate("branch");

      const total = await Car.countDocuments(query);

      return {
        data: cars,
        pagination: {
          total,
          page,
          limit,
          pages: Math.ceil(total / limit),
        },
      };
    } catch (error) {
      throw error;
    }
  }

  static async getCarById(id) {
    try {
      const car = await Car.findById(id)
        .populate("branch")
        .populate("createdBy", "firstName lastName email");

      if (!car) {
        throw new Error("Car not found");
      }

      // Increment view count
      car.views += 1;
      await car.save();

      return car;
    } catch (error) {
      throw error;
    }
  }

  static async createCar(carData, userId) {
    try {
      carData.createdBy = userId;

      // Generate slug
      const slug = `${carData.year}-${carData.make}-${carData.model}`
        .toLowerCase()
        .replace(/\s+/g, "-");
      carData.slug = slug;

      const car = new Car(carData);
      await car.save();

      return car;
    } catch (error) {
      throw error;
    }
  }

  static async updateCar(id, updateData, userId) {
    try {
      updateData.updatedBy = userId;
      updateData.updatedAt = new Date();

      const car = await Car.findByIdAndUpdate(id, updateData, {
        new: true,
        runValidators: true,
      });

      if (!car) {
        throw new Error("Car not found");
      }

      return car;
    } catch (error) {
      throw error;
    }
  }

  static async deleteCar(id) {
    try {
      const car = await Car.findByIdAndUpdate(
        id,
        { deletedAt: new Date() },
        { new: true }
      );

      if (!car) {
        throw new Error("Car not found");
      }

      return car;
    } catch (error) {
      throw error;
    }
  }

  static async getFeaturedCars(limit = 6) {
    try {
      const cars = await Car.find({
        isFeatured: true,
        inventoryStatus: INVENTORY_STATUS.IN_STOCK,
      })
        .sort("-featuredUntil")
        .limit(limit)
        .populate("branch");

      return cars;
    } catch (error) {
      throw error;
    }
  }

  static async searchCars(searchTerm) {
    try {
      const cars = await Car.find(
        { $text: { $search: searchTerm } },
        { score: { $meta: "textScore" } }
      )
        .sort({ score: { $meta: "textScore" } })
        .limit(10);

      return cars;
    } catch (error) {
      throw error;
    }
  }

  static async getCarsByBranch(branchId) {
    try {
      const cars = await Car.find({
        branch: branchId,
        inventoryStatus: INVENTORY_STATUS.IN_STOCK,
      }).populate("branch");

      return cars;
    } catch (error) {
      throw error;
    }
  }

  static async updateCarInventory(carId, newQuantity) {
    try {
      const car = await Car.findByIdAndUpdate(
        carId,
        { quantity: newQuantity },
        { new: true }
      );

      if (!car) {
        throw new Error("Car not found");
      }

      return car;
    } catch (error) {
      throw error;
    }
  }
}

module.exports = CarService;
