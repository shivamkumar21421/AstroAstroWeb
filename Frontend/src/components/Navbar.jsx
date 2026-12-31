import { useState, useEffect } from "react";
import { ShoppingBag, Heart, Search, X, Menu } from "lucide-react";
import "./Navbar.css";
import logo from "../assets/AstroSanataniOfficialLogo.png";
import { useNavigate, useLocation } from "react-router-dom";
import { lockScroll, unlockScroll } from "../utils/scrollLock";

import { createPortal } from "react-dom";

const CATEGORIES = [
  { label: "RUDRAKSHA", category: "Rudraksha", type: "" },
  { label: "GEMS", category: "Gems", type: "" },
  { label: "PENDANT", category: "Rudraksha", type: "Pendant" },
  { label: "SINGLE BEADS", category: "Rudraksha", type: "Single Beads" },
  { label: "MALA", category: "Rudraksha", type: "Mala" },
  { label: "BRACELET", category: "Gems", type: "Bracelet" },
  { label: "RING", category: "Gems", type: "Ring" },
];

function Navbar({
  onNavigate,
  cartCount,
  wishlistCount,
  onOpenCart,
  onOpenWishlist,
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  selectedType,
  onTypeChange,
}) {
  const PLACEHOLDERS = [
    "Search Rudraksha, Gems & Products...",
    "Search 5 Mukhi Rudraksha...",
    "Search Yellow Sapphire...",
    "Search Malas & Bracelets...",
  ];

  const [typedPlaceholder, setTypedPlaceholder] = useState("");
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isHidden, setIsHidden] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  // scroll par navbar chhupe / wapas aaye
  useEffect(() => {
    let lastY = window.scrollY;

    function handleScroll() {
      const y = window.scrollY;
      setIsScrolled(y > 12);

      if (menuOpen) return;

      if (y > lastY && y > 120) setIsHidden(true);
      else if (y < lastY) setIsHidden(false);

      lastY = y;
    }

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [menuOpen]);

  // menu khula ho to page scroll band
  useEffect(() => {
    if (!menuOpen) return;
    lockScroll();
    return () => unlockScroll();
  }, [menuOpen]);

  // page change par menu band
  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  // typewriter placeholder
  useEffect(() => {
    if (isSearchFocused) return;

    let wordIndex = 0;
    let charIndex = 0;
    let deleting = false;
    let timer;

    function tick() {
      const word = PLACEHOLDERS[wordIndex];

      if (!deleting) {
        charIndex++;
        setTypedPlaceholder(word.slice(0, charIndex));
        if (charIndex === word.length) {
          deleting = true;
          timer = setTimeout(tick, 1500);
          return;
        }
        timer = setTimeout(tick, 70);
      } else {
        charIndex--;
        setTypedPlaceholder(word.slice(0, charIndex));
        if (charIndex === 0) {
          deleting = false;
          wordIndex = (wordIndex + 1) % PLACEHOLDERS.length;
          timer = setTimeout(tick, 300);
          return;
        }
        timer = setTimeout(tick, 35);
      }
    }

    timer = setTimeout(tick, 300);
    return () => clearTimeout(timer);
  }, [isSearchFocused]);

  function scrollToStore() {
    const store = document.getElementById("store");

    if (store) {
      const scrollPosition =
        store.getBoundingClientRect().top + window.scrollY + 50;

      window.scrollTo({ top: scrollPosition, behavior: "smooth" });
    }
  }

  function selectCategory(category, type = "") {
    onCategoryChange(category);
    onTypeChange(type);
    setMenuOpen(false);

    if (location.pathname !== "/") {
      navigate("/");
      setTimeout(scrollToStore, 120);
    } else {
      scrollToStore();
    }
  }

  function handleSearchSubmit(event) {
    event.preventDefault();

    if (location.pathname !== "/") {
      navigate("/");
      setTimeout(scrollToStore, 120);
    } else {
      scrollToStore();
    }
  }

  function handleSearchChange(event) {
    const nextQuery = event.target.value;

    if (!searchQuery.trim() && nextQuery.trim()) {
      const store = document.getElementById("store");
      const bounds = store?.getBoundingClientRect();
      const stickyHeaderEdge = 180;
      const storeIsVisible =
        bounds &&
        bounds.top <= stickyHeaderEdge &&
        bounds.bottom > stickyHeaderEdge;

      if (!storeIsVisible) scrollToStore();
    }

    onSearchChange(nextQuery);
  }

  function renderSearch(variantClass) {
    return (
      <form
        className={`nav-search ${variantClass}`}
        role="search"
        onSubmit={handleSearchSubmit}>
        <button
          type="submit"
          className="nav-search-submit"
          aria-label="Search products">
          <Search size={19} strokeWidth={1.8} />
        </button>

        <input
          type="search"
          value={searchQuery}
          onChange={handleSearchChange}
          onFocus={() => setIsSearchFocused(true)}
          onBlur={() => setIsSearchFocused(false)}
          placeholder={typedPlaceholder}
          aria-label="Search Rudraksha, Gems and products"
        />

        {searchQuery && (
          <button
            type="button"
            className="nav-search-clear"
            onClick={() => onSearchChange("")}
            aria-label="Clear search">
            <X size={15} />
          </button>
        )}
      </form>
    );
  }

  function renderCategories(linkClass) {
    return CATEGORIES.map((item) => {
      const isActive =
        selectedCategory === item.category && selectedType === item.type;

      return (
        <button
          key={`${item.category}-${item.type}`}
          type="button"
          className={`${linkClass} ${isActive ? "active" : ""}`}
          onClick={() => selectCategory(item.category, item.type)}
          aria-pressed={isActive}>
          <span>{item.label}</span>
        </button>
      );
    });
  }

  return (
    <header
      className={`navbar-wrapper ${isScrolled ? "scrolled" : ""} ${
        isHidden ? "hidden" : ""
      }`}>
      <nav className="navbar" aria-label="Main navigation">
        <a
          href="/"
          className="nav-logo"
          onClick={(e) => {
            e.preventDefault();
            window.location.href = "/";
          }}>
          <img src={logo} alt="AstroSanatani Logo" />

          <div className="brand__text notranslate" translate="no">
            <span className="brand__name">ASTROSANATANI</span>

            <div className="brand__sub-wrap">
              <span className="brand__line"></span>
              <span className="brand__sub">LIFESTYLE</span>
              <span className="brand__line"></span>
            </div>
          </div>
        </a>

        {renderSearch("nav-search-desktop")}

        <div className="nav-icons">
          <button
            type="button"
            className="nav-icon-btn"
            onClick={onOpenWishlist}
            aria-label={`Open wishlist (${wishlistCount} saved)`}
            title="Wishlist">
            <Heart size={21} strokeWidth={1.7} />

            {wishlistCount > 0 && (
              <span className="nav-badge">{wishlistCount}</span>
            )}
          </button>

          <button
            type="button"
            className="nav-icon-btn"
            onClick={onOpenCart}
            aria-label={`Open shopping bag (${cartCount} items)`}
            title="Shopping Bag">
            <ShoppingBag size={21} strokeWidth={1.7} />

            {cartCount > 0 && <span className="nav-badge">{cartCount}</span>}
          </button>

          <button
            type="button"
            className="nav-icon-btn nav-menu-btn"
            onClick={() => {
              setMenuOpen((prev) => !prev);
              setIsHidden(false);
            }}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}>
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </nav>

      {renderSearch("nav-search-mobile")}

      {/* Desktop category nav */}
      <nav className="category-nav" aria-label="Shop categories">
        {renderCategories("category-nav-link")}
      </nav>

      {/* Mobile left drawer */}
      {menuOpen &&
        createPortal(
          <div
            className="nav-drawer-overlay"
            onClick={() => setMenuOpen(false)}>
            <aside
              className="nav-drawer"
              onClick={(e) => e.stopPropagation()}
              aria-label="Shop categories">
              <div className="nav-drawer-head">
                <span>Shop by Category</span>
                <button
                  type="button"
                  className="nav-drawer-close"
                  onClick={() => setMenuOpen(false)}
                  aria-label="Close menu">
                  <X size={18} />
                </button>
              </div>

              <div className="nav-drawer-list">
                {renderCategories("nav-drawer-link")}
              </div>
            </aside>
          </div>,
          document.body,
        )}
    </header>
  );
}

export default Navbar;
