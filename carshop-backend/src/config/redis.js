const redis = require("redis");

let redisClient;

const connectRedis = async () => {
  try {
    redisClient = redis.createClient({
      host: process.env.REDIS_HOST || "localhost",
      port: process.env.REDIS_PORT || 6379,
      password: process.env.REDIS_PASSWORD || undefined,
    });

    redisClient.on("error", (error) => {
      console.error("Redis error:", error);
    });

    redisClient.on("connect", () => {
      console.log("Redis connected successfully");
    });

    await redisClient.connect();
    return redisClient;
  } catch (error) {
    console.error("Error connecting to Redis:", error);
  }
};

const getRedisClient = () => redisClient;

module.exports = {
  connectRedis,
  getRedisClient,
};
