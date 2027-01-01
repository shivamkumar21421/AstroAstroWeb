import mongoose from "mongoose";

const categorySchema = new mongoose.Schema(
  {
    label: {
      type: String,
      required: [true, "Category label is required"],
      trim: true,
    },
    category: {
      type: String,
      required: [true, "Category name is required"],
      trim: true,
    },
    type: {
      type: String,
      default: "",
      trim: true,
    },
    order: {
      type: Number,
      required: true,
      default: 0,
    },
  },
  { timestamps: true }
);

const Category = mongoose.model("Category", categorySchema);

export default Category;
