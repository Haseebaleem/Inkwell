import { MongoMemoryServer } from "mongodb-memory-server";

process.env.NODE_ENV = "test";
process.env.JWT_ACCESS_SECRET =
  process.env.JWT_ACCESS_SECRET || "test_access_secret_at_least_32_characters_long_xx";
process.env.JWT_REFRESH_SECRET =
  process.env.JWT_REFRESH_SECRET || "test_refresh_secret_at_least_32_characters_long_xx";
process.env.ACCESS_TOKEN_TTL = "15m";
process.env.REFRESH_TOKEN_TTL = "7d";
process.env.BCRYPT_ROUNDS = "4";
process.env.CORS_ORIGIN = "http://localhost:5173";
process.env.LOG_LEVEL = "error";

let mongo: MongoMemoryServer | undefined;

export async function startMemoryMongo(): Promise<string> {
  mongo = await MongoMemoryServer.create();
  const uri = mongo.getUri();
  process.env.MONGODB_URI = uri;
  return uri;
}

export async function stopMemoryMongo(): Promise<void> {
  if (mongo) {
    await mongo.stop();
    mongo = undefined;
  }
}
