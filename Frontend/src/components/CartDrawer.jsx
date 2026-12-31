import { X, Trash2, Plus, Minus, ShoppingBag } from "lucide-react";
import "./Drawer.css";

function CartDrawer({
  isOpen,
  onClose,
  cartItems,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onBrowseShop,
}) {
  if (!isOpen) return null;

  const subtotal = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  return (
    <div className="drawer-overlay" onClick={onClose}>
      <aside
        className="drawer-panel"
        onClick={(e) => e.stopPropagation()}
        aria-label="Shopping cart"
      >
        <div className="drawer-header">
          <div className="drawer-title">
            <ShoppingBag size={20} />
            <h3>Your Bag ({cartItems.reduce((sum, i) => sum + i.quantity, 0)})</h3>
          </div>
          <button
            type="button"
            className="drawer-close-btn"
            onClick={onClose}
            aria-label="Close cart"
          >
            <X size={22} />
          </button>
        </div>

        <div className="drawer-body">
          {cartItems.length === 0 ? (
            <div className="drawer-empty">
              <ShoppingBag size={36} />
              <p>Your shopping bag is currently empty.</p>
              <button
                type="button"
                className="drawer-cta-link"
                onClick={() => {
                  onClose();
                  if (onBrowseShop) onBrowseShop();
                }}
              >
                Browse Store
              </button>
            </div>
          ) : (
            cartItems.map((item) => (
              <div className="drawer-item" key={item.id}>
                <img src={item.image} alt={item.name} />
                <div className="drawer-item-info">
                  <h4>{item.name}</h4>
                  <span className="drawer-item-price">₹{item.price} each</span>

                  <div className="qty-controls">
                    <button
                      type="button"
                      onClick={() => onUpdateQuantity(item.id, -1)}
                      aria-label={`Decrease quantity of ${item.name}`}
                    >
                      <Minus size={14} />
                    </button>
                    <span>{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() => onUpdateQuantity(item.id, 1)}
                      aria-label={`Increase quantity of ${item.name}`}
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                </div>

                <div className="drawer-item-side">
                  <strong>₹{item.price * item.quantity}</strong>
                  <button
                    type="button"
                    className="drawer-remove-btn"
                    onClick={() => onRemoveItem(item.id)}
                    aria-label={`Remove ${item.name}`}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {cartItems.length > 0 && (
          <div className="drawer-footer">
            <div className="drawer-total-row">
              <span>Total Amount</span>
              <strong>₹{subtotal}</strong>
            </div>
            <p className="drawer-demo-note">
              Demo cart only — checkout &amp; payments are not connected yet.
            </p>
            <button
              type="button"
              className="drawer-secondary-btn"
              onClick={onClearCart}
            >
              Clear Bag
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}

export default CartDrawer;
