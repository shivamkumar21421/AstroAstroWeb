import "dotenv/config";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import mongoose from "mongoose";
import { connectDB } from "../src/config/db.js";
import Category from "../src/models/Category.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const file = path.resolve(__dirname, "../data/categories.json");

const raw = await fs.readFile(file, "utf-8");
const list = JSON.parse(raw);

await connectDB(process.env.MONGODB_URI);
await Category.deleteMany({});
await Category.insertMany(list);
console.log("Categories reset:", list.length);

await mongoose.disconnect();
