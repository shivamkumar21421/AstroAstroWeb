import express from "express";
import cors from "cors";
import path from "node:path";
import { fileURLToPath } from "node:url";
import adminRoutes from "./routes/adminRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import categoryRoutes from "./routes/categoryRoutes.js";
import productCategoryRoutes from "./routes/productCategoryRoutes.js";
import { notFoundHandler, errorHandler } from "./middleware/errorHandler.js";

const app = express();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const uploadsDir = path.resolve(__dirname, "../uploads");

const allowedOrigins = (process.env.CORS_ORIGIN || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim().replace(/\/+$/, ""))
  .filter(Boolean);

const originsToAllow =
  allowedOrigins.length > 0 ? allowedOrigins : ["http://localhost:5173"];

app.use(
  cors({
    origin(requestOrigin, callback) {
      if (!requestOrigin) return callback(null, true);
      const normalized = requestOrigin.replace(/\/+$/, "");
      if (originsToAllow.includes(normalized)) {
        return callback(null, true);
      }
      return callback(null, false);
    },
    credentials: true,
  })
);
app.use(express.json());
app.use("/uploads", express.static(uploadsDir));
app.get("/", (req, res) => {
  res.redirect("https://spiffy-narwhal-d29328.netlify.app/");
});


app.get("/api/health", (_req, res) => {
  res.status(200).json({
    success: true,
    data: { status: "ok" },
  });
});

app.use("/api/admin", adminRoutes);
app.use("/api/products", productRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/product-categories", productCategoryRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
