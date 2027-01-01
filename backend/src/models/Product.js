import mongoose from "mongoose";

const specSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true },
    value: { type: String, required: true, trim: true },
  },
  { _id: false },
);

const productSchema = new mongoose.Schema(
  {
    id: {
      type: Number,
      required: [true, "Product id is required"],
      unique: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, "Product name is required"],
      trim: true,
    },
    category: {
      type: String,
      required: [true, "Product category is required"],
      trim: true,
    },
    productType: { type: String, default: "", trim: true },
    subCategory: { type: String, default: "", trim: true },
    gender: { type: String, default: "Unisex", trim: true }, 
    price: {
      type: Number,
      required: [true, "Product price is required"],
      min: [0, "Price cannot be negative"],
    },
    oldPrice: {
      type: Number,
      default: null,
      min: [0, "Old price cannot be negative"],
    },
    taxNote: { type: String, default: "GST inclusive", trim: true },
    gstPercent: {
      type: Number,
      default: 18,
      min: [0, "GST percent cannot be negative"],
      max: [100, "GST percent cannot exceed 100"],
    },
    description: { type: String, default: "", trim: true },
    divinity: { type: String, default: "", trim: true },
    region: { type: String, default: "", trim: true },
    material: { type: String, default: "", trim: true },
    sizeRange: { type: String, default: "", trim: true },
    availability: { type: String, default: "In Stock", trim: true },
    featured: { type: Boolean, default: false },
    rating: {
      type: Number,
      default: 0,
      min: [0, "Rating cannot be less than 0"],
      max: [5, "Rating cannot exceed 5"],
    },
    reviewCount: {
      type: Number,
      default: 0,
      min: [0, "Review count cannot be negative"],
    },
    image: { type: String, default: "", trim: true },
    sourceUrl: { type: String, default: "", trim: true }, 
    specs: {
      type: [specSchema],
      default: [],
    },
  },
  { timestamps: true },
);

const Product = mongoose.model("Product", productSchema);

export default Product;
