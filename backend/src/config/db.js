import mongoose from "mongoose";

export async function connectDB(uri) {
  if (!uri) {
    throw new Error("MONGODB_URI is missing in environment variables");
  }

  await mongoose.connect(uri);
  return mongoose.connection;
}
