import { Router } from "express";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import multer from "multer";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import Admin from "../models/Admin.js";
import { requireAdmin } from "../middleware/auth.js";

const router = Router();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PRODUCT_UPLOAD_DIR = path.resolve(__dirname, "../../uploads/products");
const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5 MB
const ALLOWED_MIME_TYPES = new Map([
  ["image/jpeg", ".jpg"],
  ["image/png", ".png"],
  ["image/webp", ".webp"],
]);
const ALLOWED_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp"]);

fs.mkdirSync(PRODUCT_UPLOAD_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination(_req, _file, cb) {
    fs.mkdirSync(PRODUCT_UPLOAD_DIR, { recursive: true });
    cb(null, PRODUCT_UPLOAD_DIR);
  },
  filename(_req, file, cb) {
    const rawExt = path.extname(file.originalname || "").toLowerCase();
    const ext = ALLOWED_EXTENSIONS.has(rawExt)
      ? rawExt
      : ALLOWED_MIME_TYPES.get(file.mimetype) || "";
    const uniqueName = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${ext}`;
    cb(null, uniqueName);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: MAX_IMAGE_SIZE },
  fileFilter(_req, file, cb) {
    if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
      const err = new Error("Only JPG, PNG, and WebP images are allowed");
      err.statusCode = 400;
      return cb(err);
    }
    return cb(null, true);
  },
});

// POST /api/admin/login
router.post("/login", async (req, res, next) => {
  try {
    const { username, password } = req.body ?? {};

    if (
      typeof username !== "string" ||
      !username.trim() ||
      typeof password !== "string" ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: "Username and password are required",
      });
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      return res.status(500).json({
        success: false,
        message: "JWT_SECRET is not configured on the server",
      });
    }

    const admin = await Admin.findOne({ username: username.trim() }).select(
      "+passwordHash"
    );

    if (!admin) {
      return res.status(401).json({
        success: false,
        message: "Invalid username or password",
      });
    }

    const isMatch = await bcrypt.compare(password, admin.passwordHash);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid username or password",
      });
    }

    const token = jwt.sign(
      { id: admin._id.toString(), username: admin.username, role: "admin" },
      secret,
      { expiresIn: "7d" }
    );

    return res.status(200).json({
      success: true,
      data: {
        token,
        admin: {
          id: admin._id,
          username: admin.username,
        },
      },
    });
  } catch (err) {
    return next(err);
  }
});

// POST /api/admin/upload (admin only)
router.post("/upload", requireAdmin, (req, res) => {
  upload.single("image")(req, res, (err) => {
    if (err) {
      if (err instanceof multer.MulterError) {
        if (err.code === "LIMIT_FILE_SIZE") {
          return res.status(400).json({
            success: false,
            message: "Image must be 5 MB or smaller",
          });
        }
        return res.status(400).json({
          success: false,
          message: err.message || "Invalid file upload",
        });
      }

      return res.status(err.statusCode || 400).json({
        success: false,
        message: err.message || "Invalid image file",
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select an image file to upload (field name: 'image')",
      });
    }

    return res.status(201).json({
      success: true,
      data: {
        image: `/uploads/products/${req.file.filename}`,
      },
    });
  });
});

export default router;
