import { Heart, Star } from "lucide-react";
import "./ProductCard.css";
import { resolveImageUrl } from "../api/productApi";

const BUY_NOW_URL = "https://www.astrosanatanilifestyle.com/login";

function ProductCard({
  product,
  isWishlisted,
  onToggleWishlist,
  onViewDetails,
}) {
  const hasDiscount = product.oldPrice && product.oldPrice > product.price;
  const discountPercent = hasDiscount
    ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100)
    : null;
  const isOutOfStock = product.availability === "Out of Stock";
  const hasRating = typeof product.rating === "number" && product.rating > 0;

  function formatINR(amount) {
    return `₹${amount.toLocaleString("en-IN")}`;
  }

  function handleBuyNow() {
    if (isOutOfStock) return;
    window.open(BUY_NOW_URL, "_blank", "noopener,noreferrer");
  }

  return (
    <article
      className={`shop-product-card ${isOutOfStock ? "is-out-of-stock" : ""}`}
    >
      <div className="shop-product-image">
        <img src={resolveImageUrl(product.image)} alt={product.name} loading="lazy" />

        {discountPercent ? (
          <span className="shop-discount-badge">{discountPercent}% OFF</span>
        ) : null}

        <button
          type="button"
          className={`shop-wishlist-btn ${isWishlisted ? "saved" : ""}`}
          onClick={() => onToggleWishlist(product.id)}
          aria-label={
            isWishlisted
              ? `Remove ${product.name} from wishlist`
              : `Add ${product.name} to wishlist`
          }
          title={isWishlisted ? "Remove from Wishlist" : "Add to Wishlist"}
        >
          <Heart
            size={15}
            strokeWidth={1.9}
            fill={isWishlisted ? "#6f1d24" : "none"}
          />
        </button>
      </div>

      <div className="shop-product-info">
        <div className="shop-product-meta">
          <span className="shop-meta-cat">
            {product.category} &bull; {product.productType}
          </span>
          {isOutOfStock && (
            <span className="shop-stock-tag">Out of Stock</span>
          )}
        </div>

        <h3 title={product.name}>{product.name}</h3>

        {hasRating && (
          <div className="shop-product-rating">
            <Star size={12} fill="#e8b23c" stroke="#e8b23c" aria-hidden="true" />
            <strong>{product.rating.toFixed(1)}</strong>
            {typeof product.reviewCount === "number" && (
              <span>({product.reviewCount})</span>
            )}
          </div>
        )}

        <div className="shop-price-wrap">
          <div className="shop-product-price">
            <strong className="shop-current-price">
              {formatINR(product.price)}
            </strong>
            {hasDiscount && (
              <del className="shop-old-price">
                {formatINR(product.oldPrice)}
              </del>
            )}
          </div>
          {product.taxNote && (
            <span className="shop-tax-note">{product.taxNote}</span>
          )}
        </div>

        <div className="shop-card-actions">
          <button
            type="button"
            className="shop-buy-btn"
            onClick={handleBuyNow}
            disabled={isOutOfStock}
          >
            {isOutOfStock ? "Out of Stock" : "BUY NOW"}
          </button>

          <button
            type="button"
            className="shop-details-btn"
            onClick={() => onViewDetails(product)}
            aria-label={`View details for ${product.name}`}
          >
            View Details
          </button>
        </div>
      </div>
    </article>
  );
}

export default ProductCard;
