import { X, Heart, ShoppingBag, Trash2 } from "lucide-react";
import "./Drawer.css";

function WishlistDrawer({
  isOpen,
  onClose,
  wishlistItems,
  onToggleWishlist,
  onAddToCart,
  onBrowseShop,
}) {
  if (!isOpen) return null;

  return (
    <div className="drawer-overlay" onClick={onClose}>
      <aside
        className="drawer-panel"
        onClick={(e) => e.stopPropagation()}
        aria-label="Wishlist"
      >
        <div className="drawer-header">
          <div className="drawer-title">
            <Heart size={20} />
            <h3>Wishlist ({wishlistItems.length})</h3>
          </div>
          <button
            type="button"
            className="drawer-close-btn"
            onClick={onClose}
            aria-label="Close wishlist"
          >
            <X size={22} />
          </button>
        </div>

        <div className="drawer-body">
          {wishlistItems.length === 0 ? (
            <div className="drawer-empty">
              <Heart size={36} />
              <p>You have not saved any items yet.</p>
              <button
                type="button"
                className="drawer-cta-link"
                onClick={() => {
                  onClose();
                  if (onBrowseShop) onBrowseShop();
                }}
              >
                Explore Store
              </button>
            </div>
          ) : (
            wishlistItems.map((item) => (
              <div className="drawer-item" key={item.id}>
                <img src={item.image} alt={item.name} />
                <div className="drawer-item-info">
                  <h4>{item.name}</h4>
                  <span className="drawer-item-price">
                    {item.category} • ₹{item.price}
                  </span>
                  <button
                    type="button"
                    className="drawer-move-btn"
                    onClick={() => onAddToCart(item)}
                  >
                    <ShoppingBag size={14} /> Add to Bag
                  </button>
                </div>

                <button
                  type="button"
                  className="drawer-remove-btn"
                  onClick={() => onToggleWishlist(item.id)}
                  aria-label={`Remove ${item.name} from wishlist`}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))
          )}
        </div>
      </aside>
    </div>
  );
}

export default WishlistDrawer;
