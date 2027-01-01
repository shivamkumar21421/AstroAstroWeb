import { Router } from "express";
import mongoose from "mongoose";
import Product from "../models/Product.js";
import { requireAdmin } from "../middleware/auth.js";

const router = Router();

const ALLOWED_PRODUCT_FIELDS = [
  "id",
  "name",
  "category",
  "productType",
  "subCategory",
  "gender",
  "price",
  "oldPrice",
  "taxNote",
  "gstPercent",
  "description",
  "divinity",
  "region",
  "material",
  "sizeRange",
  "availability",
  "featured",
  "rating",
  "reviewCount",
  "image",
  "sourceUrl",
  "specs",
];

function pickProductFields(body) {
  const payload = {};
  if (!body || typeof body !== "object") return payload;

  for (const field of ALLOWED_PRODUCT_FIELDS) {
    if (Object.prototype.hasOwnProperty.call(body, field)) {
      payload[field] = body[field];
    }
  }
  return payload;
}

// GET /api/products (public)
router.get("/", async (req, res, next) => {
  try {
    const filter = {};
    const { category, productType, subCategory, featured, search } = req.query;

    if (typeof category === "string" && category.trim()) {
      filter.category = category.trim();
    }
    if (typeof productType === "string" && productType.trim()) {
      filter.productType = productType.trim();
    }
    if (typeof subCategory === "string" && subCategory.trim()) {
      filter.subCategory = subCategory.trim();
    }
    if (featured === "true") {
      filter.featured = true;
    } else if (featured === "false") {
      filter.featured = false;
    }
    if (typeof search === "string" && search.trim()) {
      const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const regex = new RegExp(escaped, "i");
      filter.$or = [
        { name: regex },
        { category: regex },
        { productType: regex },
        { subCategory: regex },
        { description: regex },
      ];
    }

    const products = await Product.find(filter).sort({ createdAt: -1 });
    return res.status(200).json({
      success: true,
      data: products,
    });
  } catch (err) {
    return next(err);
  }
});

// GET /api/products/:id (public)
router.get("/:id", async (req, res, next) => {
  try {
    const isNumeric = /^\d+$/.test(req.params.id);
    const query = isNumeric
      ? { id: Number(req.params.id) }
      : mongoose.isValidObjectId(req.params.id)
        ? { _id: req.params.id }
        : null;

    if (!query) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid product ID" });
    }

    const product = await Product.findOne(query);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: product,
    });
  } catch (err) {
    return next(err);
  }
});

// POST /api/products (admin only)
router.post("/", requireAdmin, async (req, res, next) => {
  try {
    const data = pickProductFields(req.body);
    const product = await Product.create(data);

    return res.status(201).json({
      success: true,
      data: product,
    });
  } catch (err) {
    return next(err);
  }
});

// PUT /api/products/:id (admin only)
router.put("/:id", requireAdmin, async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    const updates = pickProductFields(req.body);
    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid product fields provided for update",
      });
    }

    const product = await Product.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: product,
    });
  } catch (err) {
    return next(err);
  }
});

// DELETE /api/products/:id (admin only)
router.delete("/:id", requireAdmin, async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    const deleted = await Product.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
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
