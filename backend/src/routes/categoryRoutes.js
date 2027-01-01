import { Router } from "express";
import Category from "../models/Category.js";
import { requireAdmin } from "../middleware/auth.js";

const router = Router();

// GET /api/categories (public)
router.get("/", async (_req, res, next) => {
  try {
    const categories = await Category.find().sort({ order: 1, createdAt: 1 });
    return res.status(200).json({
      success: true,
      data: categories,
    });
  } catch (err) {
    return next(err);
  }
});

// PUT /api/categories (admin only) — replaces the ordered list
router.put("/", requireAdmin, async (req, res, next) => {
  try {
    const inputList = Array.isArray(req.body)
      ? req.body
      : req.body?.categories;

    if (!Array.isArray(inputList)) {
      return res.status(400).json({
        success: false,
        message:
          "Request body must be an array of categories or { categories: [...] }",
      });
    }

    const normalized = [];
    for (let i = 0; i < inputList.length; i += 1) {
      const item = inputList[i];
      if (!item || typeof item !== "object") {
        return res.status(400).json({
          success: false,
          message: `Category at index ${i} must be an object`,
        });
      }

      const label = typeof item.label === "string" ? item.label.trim() : "";
      const category =
        typeof item.category === "string" ? item.category.trim() : "";
      const type = typeof item.type === "string" ? item.type.trim() : "";
      const order =
        typeof item.order === "number" && Number.isFinite(item.order)
          ? item.order
          : i;

      if (!label || !category) {
        return res.status(400).json({
          success: false,
          message: `Category at index ${i} requires non-empty 'label' and 'category'`,
        });
      }

      normalized.push({ label, category, type, order });
    }

    normalized.sort((a, b) => a.order - b.order);

    await Category.deleteMany({});
    const saved =
      normalized.length > 0 ? await Category.insertMany(normalized) : [];

    return res.status(200).json({
      success: true,
      data: saved,
    });
  } catch (err) {
    return next(err);
  }
});

export default router;
