import "dotenv/config";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { connectDB } from "../config/db.js";
import Admin from "../models/Admin.js";
import Product from "../models/Product.js";
import Category from "../models/Category.js";
import ProductCategory from "../models/ProductCategory.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, "../../data");

async function readJsonFile(filename) {
  const raw = await fs.readFile(path.join(DATA_DIR, filename), "utf-8");
  return JSON.parse(raw);
}

async function seedAdmin() {
  const username = process.env.ADMIN_USERNAME?.trim();
  const password = process.env.ADMIN_PASSWORD;

  if (!username || !password) {
    throw new Error(
      "ADMIN_USERNAME and ADMIN_PASSWORD must be set in environment variables"
    );
  }

  const existing = await Admin.findOne({ username });
  if (existing) {
    console.log(`Admin '${username}' already exists — skipping creation.`);
    return;
  }

  const passwordHash = await bcrypt.hash(password, 10);
  await Admin.create({ username, passwordHash });
  console.log(`Created admin '${username}'.`);
}

async function seedProducts() {
  const products = await readJsonFile("products.json");
  if (!Array.isArray(products) || products.length === 0) {
    console.log("No products found in data/products.json — skipping.");
    return;
  }

  const ops = products.map((product) => ({
  updateOne: {
    filter: { id: product.id },
    update: { $setOnInsert: product },
    upsert: true,
  },
}));



  const result = await Product.bulkWrite(ops);
  console.log(
    `Products seeded: ${result.upsertedCount} inserted, ${
      products.length - result.upsertedCount
    } already existed.`
  );
}

async function seedCategories() {
  const count = await Category.countDocuments();
  if (count > 0) {
    console.log(`Categories already exist (${count}) — skipping creation.`);
    return;
  }

  const categories = await readJsonFile("categories.json");
  if (!Array.isArray(categories) || categories.length === 0) {
    console.log("No categories found in data/categories.json — skipping.");
    return;
  }

  await Category.insertMany(categories);
  console.log(`Categories seeded: ${categories.length} inserted.`);
}

async function seedProductCategories() {
  const defaults = ["Gems", "Rudraksha"];
  const ops = defaults.map((name) => ({
    updateOne: {
      filter: { name },
      update: { $setOnInsert: { name } },
      upsert: true,
    },
  }));

  const result = await ProductCategory.bulkWrite(ops);
  console.log(
    `Product categories seeded: ${result.upsertedCount} inserted, ${
      defaults.length - result.upsertedCount
    } already existed.`
  );
}

async function runSeed() {
  try {
    await connectDB(process.env.MONGODB_URI);
    console.log("Connected to MongoDB");

    await seedAdmin();
    await seedProducts();
    await seedCategories();
    await seedProductCategories();

    console.log("Seed completed successfully.");
  } catch (err) {
    console.error("Seed failed:", err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

runSeed();
