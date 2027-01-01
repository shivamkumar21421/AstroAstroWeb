# AstroSanatani Backend

REST API built with Node.js, Express, and MongoDB (Mongoose).

## Setup

1. Install dependencies:
   ```bash
   cd backend
   npm install
   ```

2. Create your `.env` file from the example:
   ```bash
   cp .env.example .env
   ```
   Fill in your `MONGODB_URI`, `PORT` (default `5000`), `JWT_SECRET`, `ADMIN_USERNAME`, and `ADMIN_PASSWORD`. Never commit `.env`.

3. Seed the database (creates the admin account, imports 30 products from `data/products.json`, and seeds navbar categories from `data/categories.json` if empty):
   ```bash
   npm run seed
   ```
   > Note: Product `image` values are URL strings. The frontend's original `products.js` used local Vite asset imports, so seeded products start with `image: ""`. Admins can set hosted image URLs using `PUT /api/products/:id`.

## Running

- Development (auto-restarts with `node --watch`):
  ```bash
  npm run dev
  ```
- Production:
  ```bash
  npm start
  ```

The server listens on `http://localhost:5000` (or `PORT` from `.env`) and allows CORS from `http://localhost:5173`.

## Response Format

All endpoints return JSON with a consistent shape:

- Success: `{ "success": true, "data": ... }`
- Error: `{ "success": false, "message": "..." }`

Admin-only routes require the header:
```
Authorization: Bearer <token>
```

## Endpoints

### Health
| Method | Path | Access | Description |
|--------|------|--------|-------------|
| GET | `/api/health` | Public | Server health check |

### Admin Auth
| Method | Path | Access | Description |
|--------|------|--------|-------------|
| POST | `/api/admin/login` | Public | Login with `{ username, password }`, returns `{ token, admin }` |

Admin creation is handled via `npm run seed` using `ADMIN_USERNAME` and `ADMIN_PASSWORD` from `.env`.

### Products
| Method | Path | Access | Description |
|--------|------|--------|-------------|
| GET | `/api/products` | Public | List products (supports optional query filters: `category`, `productType`, `subCategory`, `featured`, `search`) |
| GET | `/api/products/:id` | Public | Get a single product by MongoDB ID |
| POST | `/api/products` | Admin | Create a product |
| PUT | `/api/products/:id` | Admin | Update a product by MongoDB ID |
| DELETE | `/api/products/:id` | Admin | Delete a product by MongoDB ID |

Product fields:
`name`, `category`, `productType`, `subCategory`, `price`, `oldPrice`, `taxNote`, `gstPercent`, `description`, `divinity`, `region`, `material`, `sizeRange`, `availability`, `featured`, `rating`, `reviewCount`, `image` (URL string), `specs` (array of `{ label, value }`).

### Navbar Categories
| Method | Path | Access | Description |
|--------|------|--------|-------------|
| GET | `/api/categories` | Public | Get ordered navbar categories |
| PUT | `/api/categories` | Admin | Replace the full ordered category list. Accepts an array `[{ label, category, type, order }]` or `{ categories: [...] }`. |

Category fields:
`label`, `category`, `type`, `order`.
