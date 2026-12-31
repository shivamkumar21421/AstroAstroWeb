import { useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ShieldCheck,
  Sparkles,
  Truck,
  Heart,
  Star,
  ArrowLeft,
} from "lucide-react";
import { products } from "../data/products";
import "./ProductDetails.css";

const BUY_NOW_URL = "https://www.astrosanatanilifestyle.com/login";

const CARE_BY_CATEGORY = {
  Gems: [
    "Handle with clean hands during prayer sessions.",
    "Store in its original sacred velvet pouch.",
    "Periodically cleanse with Ganga Jal spray.",
  ],
  Rudraksha: [
    "Handle with clean hands during prayer sessions.",
    "Store in its original sacred velvet pouch.",
    "Cleanse weekly with clean water and a soft cloth.",
  ],
};

function formatINR(amount) {
  return `₹${amount.toLocaleString("en-IN")}`;
}

function ProductDetails({ wishlistIds, onToggleWishlist }) {
  const { id } = useParams();
  const navigate = useNavigate();

  const product = products.find((item) => String(item.id) === String(id));

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  if (!product) {
    return (
      <section className="pd-page">
        <div className="pd-inner pd-missing">
          <h1>Product not found</h1>
          <p>The product you are looking for is not available.</p>
          <button type="button" className="pd-back-btn" onClick={() => navigate("/")}>
            Back to Shop
          </button>
        </div>
      </section>
    );
  }

  const hasDiscount = product.oldPrice && product.oldPrice > product.price;
  const isWishlisted = wishlistIds.includes(product.id);
  const isOutOfStock = product.availability === "Out of Stock";

  const gstPercent = product.gstPercent ?? 18;
  const gstIncluded = /inclusive/i.test(product.taxNote || "");
  const gstAmount = gstIncluded
    ? 0
    : Math.round((product.price * gstPercent) / 100);
  const totalAmount = product.price + gstAmount;

  const specs = [
    { label: "Material", value: product.material || "Natural Gemstone" },
    { label: "Region", value: product.region || "Himalayan Foothills" },
    { label: "Certification", value: "Sanatani Trust Certified" },
    { label: "Vibration", value: "Positive / High-Frequency" },
  ];

  const care = CARE_BY_CATEGORY[product.category] || CARE_BY_CATEGORY.Gems;

  function handleBuyNow() {
    if (isOutOfStock) return;
    window.open(BUY_NOW_URL, "_blank", "noopener,noreferrer");
  }

  return (
    <section className="pd-page">
      <div className="pd-inner">
        <button
          type="button"
          className="pd-back"
          onClick={() => navigate("/")}
        >
          <ArrowLeft size={15} aria-hidden="true" />
          Back to Shop
        </button>

        <div className="pd-grid">
          <div className="pd-gallery">
            <img src={product.image} alt={product.name} />
          </div>

          <div className="pd-info">
            <span className="pd-badge">Energized</span>

            {typeof product.rating === "number" && product.rating > 0 && (
              <div className="pd-rating">
                <Star size={14} fill="#e8b23c" stroke="#e8b23c" />
                <strong>{product.rating.toFixed(1)}</strong>
                {typeof product.reviewCount === "number" && (
                  <span>({product.reviewCount}+)</span>
                )}
              </div>
            )}

            <h1>{product.name}</h1>

            <div className="pd-price-row">
              <strong className="pd-price">{formatINR(product.price)}</strong>
              {hasDiscount && (
                <del className="pd-old-price">
                  {formatINR(product.oldPrice)}
                </del>
              )}
              {product.taxNote && (
                <span className="pd-tax">{product.taxNote}</span>
              )}
            </div>

            {!gstIncluded && (
              <div className="pd-gst">
                <span>
                  GST amount {formatINR(gstAmount)} ({gstPercent}%)
                </span>
                <span>
                  Selected amount <b>{formatINR(totalAmount)}</b>
                </span>
              </div>
            )}

            <ul className="pd-trust">
              <li>
                <ShieldCheck size={18} aria-hidden="true" />
                <div>
                  <strong>Authenticity Guaranteed</strong>
                  <span>Lab Certified Sanatani Quality</span>
                </div>
              </li>
              <li>
                <Sparkles size={18} aria-hidden="true" />
                <div>
                  <strong>Vedic Energization</strong>
                  <span>Activated through Prana Pratishtha</span>
                </div>
              </li>
              <li>
                <Truck size={18} aria-hidden="true" />
                <div>
                  <strong>Priority Shipping</strong>
                  <span>Secure global express delivery</span>
                </div>
              </li>
            </ul>

            <div className="pd-actions">
              <button
                type="button"
                className="pd-buy-btn"
                onClick={handleBuyNow}
                disabled={isOutOfStock}
              >
                {isOutOfStock ? "OUT OF STOCK" : "BUY NOW"}
              </button>

              <button
                type="button"
                className={`pd-wish-btn ${isWishlisted ? "saved" : ""}`}
                onClick={() => onToggleWishlist(product.id)}
              >
                <Heart
                  size={16}
                  fill={isWishlisted ? "#6f1d24" : "none"}
                />
                {isWishlisted ? "Saved" : "Wishlist"}
              </button>
            </div>
          </div>
        </div>

        <div className="pd-section">
          <h2>The Spiritual Divinity</h2>
          <p>
            {product.divinity ||
              "In the Sanatani tradition, this sacred item is not merely a physical object but a vessel for divine energy, energized through traditional Vedic processes to resonate with your inner chakras."}
          </p>
        </div>

        <div className="pd-section">
          <h2>Specifications</h2>
          <table className="pd-specs">
            <tbody>
              {specs.map((spec) => (
                <tr key={spec.label}>
                  <th>{spec.label}</th>
                  <td>{spec.value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="pd-section">
          <h2>Care Instructions</h2>
          <ul className="pd-care">
            {care.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

export default ProductDetails;
