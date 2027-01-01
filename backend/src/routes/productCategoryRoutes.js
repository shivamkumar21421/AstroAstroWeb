import { Router } from "express";
import mongoose from "mongoose";
import ProductCategory from "../models/ProductCategory.js";
import { requireAdmin } from "../middleware/auth.js";

const router = Router();

// GET /api/product-categories (public)
router.get("/", async (_req, res, next) => {
  try {
    const categories = await ProductCategory.find().sort({ name: 1 });
    return res.status(200).json({
      success: true,
      data: categories,
    });
  } catch (err) {
    return next(err);
  }
});

// POST /api/product-categories (admin only)
router.post("/", requireAdmin, async (req, res, next) => {
  try {
    const name =
      typeof req.body?.name === "string" ? req.body.name.trim() : "";

    if (!name) {
      return res.status(400).json({
        success: false,
        message: "Category name is required",
      });
    }

    const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const existing = await ProductCategory.findOne({
      name: new RegExp(`^${escaped}$`, "i"),
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        message: `Category "${existing.name}" already exists`,
      });
    }

    const created = await ProductCategory.create({ name });
    return res.status(201).json({
      success: true,
      data: created,
    });
  } catch (err) {
    return next(err);
  }
});

// DELETE /api/product-categories/:id (admin only)
router.delete("/:id", requireAdmin, async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid category ID",
      });
    }

    const deleted = await ProductCategory.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Product category not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: { id: deleted._id },
    });
  } catch (err) {
    return next(err);
  }
});

export default router;
