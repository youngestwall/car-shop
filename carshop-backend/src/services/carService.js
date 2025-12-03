import Car from "../models/Car.js";

export const createCar = async (carData, userId) => {
  try {
    const car = await Car.create({
      ...carData,
      addedBy: userId,
    });
    return car;
  } catch (error) {
    throw error;
  }
};

export const getCars = async (filters = {}, pagination = {}) => {
  try {
    const { page = 1, limit = 10, skip = (page - 1) * limit } = pagination;
    const query = {};

    if (filters.brand) query.brand = filters.brand;
    if (filters.model) query.model = filters.model;
    if (filters.year) query.year = filters.year;
    if (filters.status) query.status = filters.status;
    if (filters.fuelType) query.fuelType = filters.fuelType;
    if (filters.minPrice || filters.maxPrice) {
      query.price = {};
      if (filters.minPrice) query.price.$gte = filters.minPrice;
      if (filters.maxPrice) query.price.$lte = filters.maxPrice;
    }
    if (filters.search) {
      query.$text = { $search: filters.search };
    }

    const cars = await Car.find(query)
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    const total = await Car.countDocuments(query);

    return {
      data: cars,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  } catch (error) {
    throw error;
  }
};

export const getCarById = async (carId) => {
  try {
    const car = await Car.findByIdAndUpdate(
      carId,
      { $inc: { viewCount: 1 } },
      { new: true }
    );
    if (!car) throw new Error("Car not found");
    return car;
  } catch (error) {
    throw error;
  }
};

export const updateCar = async (carId, updates, userId) => {
  try {
    const car = await Car.findById(carId);
    if (!car) throw new Error("Car not found");

    // Check if user is the one who added the car or is admin
    if (car.addedBy.toString() !== userId && req.userRole !== "admin") {
      throw new Error("Unauthorized to update this car");
    }

    const allowedFields = [
      "title",
      "description",
      "brand",
      "model",
      "year",
      "color",
      "fuelType",
      "transmission",
      "mileage",
      "price",
      "status",
      "features",
      "location",
    ];

    const fieldsToUpdate = {};
    allowedFields.forEach((field) => {
      if (updates[field] !== undefined) {
        fieldsToUpdate[field] = updates[field];
      }
    });

    const updatedCar = await Car.findByIdAndUpdate(carId, fieldsToUpdate, {
      new: true,
      runValidators: true,
    });

    return updatedCar;
  } catch (error) {
    throw error;
  }
};

export const deleteCar = async (carId, userId) => {
  try {
    const car = await Car.findById(carId);
    if (!car) throw new Error("Car not found");

    await Car.findByIdAndDelete(carId);
    return { success: true, message: "Car deleted successfully" };
  } catch (error) {
    throw error;
  }
};

export const addCarImages = async (carId, imageUrls) => {
  try {
    const car = await Car.findById(carId);
    if (!car) throw new Error("Car not found");

    const newImages = imageUrls.map((url, index) => ({
      url,
      isPrimary: index === 0,
    }));

    car.images.push(...newImages);
    await car.save();

    return car;
  } catch (error) {
    throw error;
  }
};

export const addCarVideos = async (carId, videoUrls) => {
  try {
    const car = await Car.findById(carId);
    if (!car) throw new Error("Car not found");

    const newVideos = videoUrls.map((url, index) => ({
      url,
      title: `Video ${index + 1}`,
    }));

    car.videos.push(...newVideos);
    await car.save();

    return car;
  } catch (error) {
    throw error;
  }
};

export const likeCar = async (carId, userId) => {
  try {
    const car = await Car.findById(carId);
    if (!car) throw new Error("Car not found");

    const isLiked = car.liked.includes(userId);
    if (isLiked) {
      car.liked = car.liked.filter((id) => id.toString() !== userId);
    } else {
      car.liked.push(userId);
    }

    await car.save();
    return car;
  } catch (error) {
    throw error;
  }
};

export const searchCars = async (searchParams) => {
  try {
    const {
      keyword,
      minPrice,
      maxPrice,
      brands,
      fuelTypes,
      transmission,
      page = 1,
      limit = 10,
    } = searchParams;

    const query = {};

    if (keyword) {
      query.$text = { $search: keyword };
    }

    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = minPrice;
      if (maxPrice) query.price.$lte = maxPrice;
    }

    if (brands && brands.length > 0) {
      query.brand = { $in: brands };
    }

    if (fuelTypes && fuelTypes.length > 0) {
      query.fuelType = { $in: fuelTypes };
    }

    if (transmission) {
      query.transmission = transmission;
    }

    query.status = "in_stock";

    const skip = (page - 1) * limit;
    const cars = await Car.find(query)
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    const total = await Car.countDocuments(query);

    return {
      data: cars,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  } catch (error) {
    throw error;
  }
};
