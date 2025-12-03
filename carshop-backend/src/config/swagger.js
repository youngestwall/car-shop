import swaggerJsdoc from "swagger-jsdoc";
import swaggerUi from "swagger-ui-express";

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "CarShop Backend API",
      version: "1.0.0",
      description: "Complete API documentation for CarShop Management System",
      contact: {
        name: "CarShop Team",
        email: "support@carshop.com",
      },
    },
    servers: [
      {
        url: "http://localhost:5000/api",
        description: "Development server",
      },
      {
        url: "https://api.carshop.com",
        description: "Production server",
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
          description: "JWT Authorization header using the Bearer scheme",
        },
      },
      schemas: {
        User: {
          type: "object",
          properties: {
            _id: { type: "string" },
            email: { type: "string" },
            fullName: { type: "string" },
            phone: { type: "string" },
            role: {
              type: "string",
              enum: ["customer", "sales_staff", "manager", "admin"],
            },
            isActive: { type: "boolean" },
            isVerified: { type: "boolean" },
            createdAt: { type: "string", format: "date-time" },
          },
        },
        Car: {
          type: "object",
          properties: {
            _id: { type: "string" },
            name: { type: "string" },
            brand: { type: "string" },
            model: { type: "string" },
            year: { type: "number" },
            price: { type: "number" },
            color: { type: "string" },
            fuelType: { type: "string" },
            transmission: { type: "string" },
            status: { type: "string", enum: ["available", "sold", "reserved"] },
            viewCount: { type: "number" },
            likeCount: { type: "number" },
          },
        },
        Order: {
          type: "object",
          properties: {
            _id: { type: "string" },
            orderNumber: { type: "string" },
            customerId: { type: "string" },
            carId: { type: "string" },
            totalPrice: { type: "number" },
            status: { type: "string" },
            createdAt: { type: "string", format: "date-time" },
          },
        },
        Appointment: {
          type: "object",
          properties: {
            _id: { type: "string" },
            customerId: { type: "string" },
            carId: { type: "string" },
            appointmentDate: { type: "string", format: "date-time" },
            type: {
              type: "string",
              enum: ["view_car", "test_drive", "consultation", "inspection"],
            },
            status: {
              type: "string",
              enum: ["scheduled", "completed", "cancelled"],
            },
          },
        },
        Review: {
          type: "object",
          properties: {
            _id: { type: "string" },
            carId: { type: "string" },
            customerId: { type: "string" },
            rating: { type: "number", minimum: 1, maximum: 5 },
            title: { type: "string" },
            content: { type: "string" },
            isApproved: { type: "boolean" },
          },
        },
        Error: {
          type: "object",
          properties: {
            success: { type: "boolean" },
            message: { type: "string" },
          },
        },
      },
    },
    security: [
      {
        bearerAuth: [],
      },
    ],
  },
  apis: ["./src/routes/*.js"],
};

const swaggerSpec = swaggerJsdoc(options);

export { swaggerSpec, swaggerUi };
