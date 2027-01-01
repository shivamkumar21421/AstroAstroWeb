import { useState, useEffect } from "react";
import { Routes, Route, useNavigate } from "react-router-dom";
import { products as staticProducts } from "./data/products";
import { fetchProducts } from "./api/productApi";

import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import Footer from "./components/Footer";
import Shop from "./components/Shop";
import ProductDetails from "./components/ProductDetails";
import CartDrawer from "./components/CartDrawer";
import WishlistDrawer from "./components/WishlistDrawer";
import AdminPage from "./components/admin/AdminPage";

import { lockScroll, unlockScroll } from "./utils/scrollLock";
import { useLocation } from "react-router-dom";

function App() {
  const navigate = useNavigate();
  const location = useLocation();
  const [products, setProducts] = useState(staticProducts);
  const [currentPage, setCurrentPage] = useState("home");
  const [shopInitialCategory, setShopInitialCategory] =
    useState("All Products");
  const [shopKey, setShopKey] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState("All Products");
  const [searchQuery, setSearchQuery] = useState("");
  const [cartItems, setCartItems] = useState([]);
  const [selectedType, setSelectedType] = useState("");
  const [wishlistIds, setWishlistIds] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);

  const isAdminRoute = location.pathname.startsWith("/admin");
  useEffect(() => {
    let active = true;
    fetchProducts()
      .then((data) => {
        if (active && Array.isArray(data) && data.length > 0) {
          setProducts(data);
        }
      })
      .catch(() => {
        // Keep static fallback data if the API is unreachable
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!isCartOpen && !isWishlistOpen) return;
    lockScroll();
    return () => unlockScroll();
  }, [isCartOpen, isWishlistOpen]);


  // Navbar / Footer se navigate — home par le jata hai aur section par scroll karta hai
  function handleNavigate(page, sectionId) {
    setIsCartOpen(false);
    setIsWishlistOpen(false);

    setCurrentPage("home");
    navigate("/");

    setTimeout(() => {
      if (sectionId) {
        const target = document.getElementById(sectionId);
        if (target) {
          target.scrollIntoView({ behavior: "smooth" });
          return;
        }
      }
      window.scrollTo({ top: 0, behavior: "smooth" });
    }, 60);
  }
  function handleFooterCategory(category, type = "") {
  setSelectedCategory(category);
  setSelectedType(type);
  setShopKey((prev) => prev + 1);
  setCurrentPage("shop");
  navigate("/");

  setTimeout(() => {
    const store = document.getElementById("store");
    if (!store) return;
    window.scrollTo({
      top: store.getBoundingClientRect().top + window.scrollY - 150,
      behavior: "smooth",
    });
  }, 60);
}


  // Hero se category select karne par shop section par scroll
  function handleOpenShopCategory(categoryName) {
    setShopInitialCategory(categoryName || "All Products");
    setSelectedCategory(categoryName || "All Products");
    setSelectedType("");
    setShopKey((prev) => prev + 1);
    setCurrentPage("shop");

    navigate("/");

    setTimeout(() => {
      const store = document.getElementById("store");
      if (!store) return;
      window.scrollTo({
        top: store.getBoundingClientRect().top + window.scrollY - 150,
        behavior: "smooth",
      });
    }, 60);
  }

  function handleAddToCart(product) {
    setCartItems((prevItems) => {
      const existing = prevItems.find((item) => item.id === product.id);
      if (existing) {
        return prevItems.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        );
      }
      return [...prevItems, { ...product, quantity: 1 }];
    });
  }

  function handleUpdateQuantity(productId, change) {
    setCartItems((prevItems) =>
      prevItems
        .map((item) =>
          item.id === productId
            ? { ...item, quantity: item.quantity + change }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  }

  function handleRemoveFromCart(productId) {
    setCartItems((prevItems) =>
      prevItems.filter((item) => item.id !== productId),
    );
  }

  function handleClearCart() {
    setCartItems([]);
  }

  function handleToggleWishlist(productId) {
    setWishlistIds((prevIds) =>
      prevIds.includes(productId)
        ? prevIds.filter((id) => id !== productId)
        : [...prevIds, productId],
    );
  }

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const wishlistItems = products.filter((item) =>
    wishlistIds.includes(item.id),
  );

  useEffect(() => {
  const locked = isCartOpen || isWishlistOpen;
  document.body.style.overflow = locked ? "hidden" : "";

  return () => {
    document.body.style.overflow = "";
  };
}, [isCartOpen, isWishlistOpen]);


  return (
    <>{!isAdminRoute && ( 
      <Navbar
        currentPage={currentPage}
        onNavigate={handleNavigate}
        selectedType={selectedType}
        onTypeChange={setSelectedType}
        cartCount={cartCount}
        wishlistCount={wishlistIds.length}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedCategory={selectedCategory}
        onCategoryChange={setSelectedCategory}
        onOpenCart={() => {
          setIsWishlistOpen(false);
          setIsCartOpen(true);
        }}
        onOpenWishlist={() => {
          setIsCartOpen(false);
          setIsWishlistOpen(true);
        }}
      />
     )}
      

      <Routes>
        <Route
          path="/"
          element={
            <>
              <Hero onOpenShopCategory={handleOpenShopCategory} />

              <Shop
                key={`${shopKey}-${selectedCategory}`}
                products={products}
                initialCategory={shopInitialCategory}
                selectedType={selectedType}
                onTypeChange={setSelectedType}
                selectedCategory={selectedCategory}
                onCategoryChange={setSelectedCategory}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                wishlistIds={wishlistIds}
                onToggleWishlist={handleToggleWishlist}
                onAddToCart={handleAddToCart}
              />

              <Footer
  onNavigate={handleNavigate}
  onSelectCategory={handleFooterCategory}
/>

            </>
          }
        />

        <Route
          path="/productDetails/:id"
          element={
            <ProductDetails
              products={products}
              wishlistIds={wishlistIds}
              onToggleWishlist={handleToggleWishlist}
            />
          }
        />

        <Route path="/admin" element={<AdminPage />} />
      </Routes>

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cartItems}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveFromCart}
        onClearCart={handleClearCart}
        onBrowseShop={() => handleNavigate("shop")}
      />

      <WishlistDrawer
        isOpen={isWishlistOpen}
        onClose={() => setIsWishlistOpen(false)}
        wishlistItems={wishlistItems}
        onToggleWishlist={handleToggleWishlist}
        onAddToCart={handleAddToCart}
        onBrowseShop={() => handleNavigate("shop")}
      />
    </>
  );
}

export default App;
