import { useState, useEffect, useMemo, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { categories } from "../data/products";
import {
  rudrakshaTypes,
  getRudrakshaType,
  countRudrakshaByType,
} from "../data/rudrakshaGuide";
import ShopSidebar from "./ShopSidebar";
import ShopProducts from "./ShopProducts";
import "./Shop.css";

const PRICE_LABELS = {
  "under-2500": "Under ₹2,500",
  "2500-5000": "₹2,500 – ₹5,000",
  "5000-10000": "₹5,000 – ₹10,000",
  "above-10000": "Above ₹10,000",
};

// Filter metadata resolver — original product objects ko chhedta nahi
function getProductAttributes(item) {
  if (item.category === "Rudraksha") {
    return {
      subCategory: item.subCategory || "Rudraksha",
      gender: item.gender || "Unisex",
      sizeRange: item.sizeRange || "Medium (9–14 mm)",
      material: item.material || "Natural Bead",
      availability: item.availability || "In Stock",
      taxType: item.taxNote || "",
    };
  }

  return {
    subCategory: item.productType || "Gemstone",
    gender: "Unisex",
    sizeRange:
      item.productType === "Ring"
        ? "Adjustable Ring"
        : item.productType === "Bracelet"
          ? "Free Size"
          : "Standard Loose Gem",
    material:
      item.productType === "Ring"
        ? "Stone with Ring"
        : item.productType === "Bracelet"
          ? "Natural Beaded Bracelet"
          : "Natural Gemstone",
    availability: "In Stock",
    taxType: item.taxNote || "GST inclusive",
  };
}

function buildFacetOptions(list, key) {
  const counts = new Map();
  list.forEach((item) => {
    const val = getProductAttributes(item)[key];
    if (!val) return;
    counts.set(val, (counts.get(val) || 0) + 1);
  });
  return Array.from(counts.entries()).map(([value, count]) => ({
    value,
    label: value,
    count,
  }));
}

function toggleArrayValue(list, value) {
  return list.includes(value)
    ? list.filter((item) => item !== value)
    : [...list, value];
}

function Shop({
  products = [],
  initialCategory,
  selectedCategory: controlledCategory,
  onCategoryChange: setControlledCategory,
  selectedType,
  onTypeChange,
  searchQuery,
  onSearchChange: setSearchQuery,
  wishlistIds,
  onToggleWishlist,
}) {
  const navigate = useNavigate();
  const selectedCategory =
    controlledCategory || initialCategory || "All Products";
  const [selectedMukhi, setSelectedMukhi] = useState("all");
  const [priceRange, setPriceRange] = useState("all");
  const [selectedSubCategories, setSelectedSubCategories] = useState([]);
  const [selectedGenders, setSelectedGenders] = useState([]);
  const [selectedSizes, setSelectedSizes] = useState([]);
  const [selectedMaterials, setSelectedMaterials] = useState([]);
  const [selectedAvailability, setSelectedAvailability] = useState([]);
  const [selectedTaxTypes, setSelectedTaxTypes] = useState([]);
  const [sortBy, setSortBy] = useState("featured");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const skipTypeSyncRef = useRef(false);

  // Sync navbar selectedType -> sidebar Sub Category checkboxes
  useEffect(() => {
    if (skipTypeSyncRef.current) {
      skipTypeSyncRef.current = false;
      return;
    }
    setSelectedSubCategories(selectedType ? [selectedType] : []);
  }, [selectedType]);

  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === "Escape") setMobileFiltersOpen(false);
    }

    if (mobileFiltersOpen) {
      window.addEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "hidden";
    }

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [mobileFiltersOpen]);

  function resetAttributeFilters() {
    setSelectedSubCategories([]);
    setSelectedGenders([]);
    setSelectedSizes([]);
    setSelectedMaterials([]);
    setSelectedAvailability([]);
    setSelectedTaxTypes([]);
  }

  function handleCategoryChange(categoryName) {
    if (categoryName === selectedCategory) return;
    setControlledCategory(categoryName);
  }

  function handleSelectMukhi(mukhiKey) {
    setControlledCategory("Rudraksha");
    setSelectedMukhi(mukhiKey);
  }

  function handleToggleSubCategory(val) {
    if (selectedType) {
      skipTypeSyncRef.current = true;
      onTypeChange("");
    }
    setSelectedSubCategories((prev) => toggleArrayValue(prev, val));
  }

  function handleRemoveSubCategory(val) {
    if (selectedType === val) {
      onTypeChange("");
    }
    setSelectedSubCategories((prev) => prev.filter((v) => v !== val));
  }

  function handleClearAll() {
    setControlledCategory("All Products");
    onTypeChange("");
    setSelectedMukhi("all");
    setPriceRange("all");
    resetAttributeFilters();
    setSearchQuery("");
  }

  // View Details -> usi tab me product page
  function handleViewDetails(product) {
    navigate(`/productDetails/${product.id}`);
  }

  // Sidebar me sirf ye 4 Mukhi, Isha ke order me
  const MUKHI_FILTERS = [
    { key: "5 Mukhi", label: "Panchamukhi Rudraksha" },
    { key: "2 Mukhi", label: "Dwimukhi Rudraksha" },
    { key: "6 Mukhi", label: "Shanmukhi Rudraksha" },
    { key: "Gauri Shankar", label: "Gauri Shankar" },
  ];

  const availableMukhiTypes = useMemo(
    () =>
      MUKHI_FILTERS.map((item) => {
        const type = getRudrakshaType(item.key);
        return {
          id: type?.id || item.key,
          key: item.key,
          label: item.label,
          short: type?.short || "",
        };
      }),
    [],
  );

  // Scope 1: category
  const categoryScopeProducts = useMemo(() => {
    if (selectedCategory === "All Products") return products;
    return products.filter((item) => item.category === selectedCategory);
  }, [products, selectedCategory]);

  // Scope 2: Mukhi (Rudraksha only)
  const scopedProducts = useMemo(() => {
    if (selectedCategory === "Rudraksha" && selectedMukhi !== "all") {
      return categoryScopeProducts.filter(
        (item) => item.productType === selectedMukhi,
      );
    }
    return categoryScopeProducts;
  }, [categoryScopeProducts, selectedCategory, selectedMukhi]);

  // Scope 3: sub-category filtering is handled once in filteredProducts via selectedSubCategories
  const typeScopeProducts = scopedProducts;

  // Sidebar facets — hamesha poori category se bante hain
  const filterFacets = useMemo(() => {
    return {
      subCategory: buildFacetOptions(categoryScopeProducts, "subCategory"),
      gender: buildFacetOptions(categoryScopeProducts, "gender"),
      sizeRange: buildFacetOptions(categoryScopeProducts, "sizeRange"),
      material: buildFacetOptions(categoryScopeProducts, "material"),
      availability: buildFacetOptions(categoryScopeProducts, "availability"),
      taxType:
        selectedCategory === "Gems"
          ? buildFacetOptions(categoryScopeProducts, "taxType")
          : [],
    };
  }, [categoryScopeProducts, selectedCategory]);

  // Scope 4: saare active filters
  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return typeScopeProducts.filter((item) => {
      const attrs = getProductAttributes(item);

      const matchesPrice =
        priceRange === "all" ||
        (priceRange === "under-2500" && item.price < 2500) ||
        (priceRange === "2500-5000" &&
          item.price >= 2500 &&
          item.price <= 5000) ||
        (priceRange === "5000-10000" &&
          item.price > 5000 &&
          item.price <= 10000) ||
        (priceRange === "above-10000" && item.price > 10000);

      const matchesSubCategory =
        selectedSubCategories.length === 0 ||
        selectedSubCategories.includes(attrs.subCategory);

      const matchesGender =
        selectedGenders.length === 0 || selectedGenders.includes(attrs.gender);

      const matchesSize =
        selectedSizes.length === 0 || selectedSizes.includes(attrs.sizeRange);

      const matchesMaterial =
        selectedMaterials.length === 0 ||
        selectedMaterials.includes(attrs.material);

      const matchesAvailability =
        selectedAvailability.length === 0 ||
        selectedAvailability.includes(attrs.availability);

      const matchesTax =
        selectedCategory !== "Gems" ||
        selectedTaxTypes.length === 0 ||
        selectedTaxTypes.includes(attrs.taxType);

      const matchesSearch =
        !query ||
        item.name.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query) ||
        (item.productType && item.productType.toLowerCase().includes(query)) ||
        attrs.subCategory.toLowerCase().includes(query) ||
        attrs.material.toLowerCase().includes(query) ||
        (item.description && item.description.toLowerCase().includes(query));

      return (
        matchesPrice &&
        matchesSubCategory &&
        matchesGender &&
        matchesSize &&
        matchesMaterial &&
        matchesAvailability &&
        matchesTax &&
        matchesSearch
      );
    });
  }, [
    typeScopeProducts,
    priceRange,
    selectedSubCategories,
    selectedGenders,
    selectedSizes,
    selectedMaterials,
    selectedAvailability,
    selectedTaxTypes,
    selectedCategory,
    searchQuery,
  ]);

  // Scope 5: sort
  const sortedProducts = useMemo(() => {
    return [...filteredProducts].sort((a, b) => {
      if (sortBy === "price-low") return a.price - b.price;
      if (sortBy === "price-high") return b.price - a.price;
      if (sortBy === "name-az") return a.name.localeCompare(b.name);
      return Number(b.featured) - Number(a.featured);
    });
  }, [filteredProducts, sortBy]);

  const activeMukhiInfo =
    selectedCategory === "Rudraksha" && selectedMukhi !== "all"
      ? getRudrakshaType(selectedMukhi)
      : null;

  const hasActiveFilters =
    selectedType !== "" ||
    selectedCategory !== "All Products" ||
    selectedMukhi !== "all" ||
    priceRange !== "all" ||
    selectedSubCategories.length > 0 ||
    selectedGenders.length > 0 ||
    selectedSizes.length > 0 ||
    selectedMaterials.length > 0 ||
    selectedAvailability.length > 0 ||
    selectedTaxTypes.length > 0 ||
    searchQuery.trim() !== "";

  // Removable active filter chips
  const activeChips = [];
  if (selectedType && !selectedSubCategories.includes(selectedType)) {
    activeChips.push({
      id: "type",
      label: selectedType,
      onRemove: () => onTypeChange(""),
    });
  }
  if (selectedCategory !== "All Products") {
    activeChips.push({
      id: "cat",
      label: selectedCategory,
      onRemove: () => handleCategoryChange("All Products"),
    });
  }
  if (selectedCategory === "Rudraksha" && selectedMukhi !== "all") {
    const mukhiLabel =
      MUKHI_FILTERS.find((m) => m.key === selectedMukhi)?.label ||
      selectedMukhi;
    activeChips.push({
      id: "mukhi",
      label: mukhiLabel,
      onRemove: () => setSelectedMukhi("all"),
    });
  }
  if (priceRange !== "all") {
    activeChips.push({
      id: "price",
      label: PRICE_LABELS[priceRange],
      onRemove: () => setPriceRange("all"),
    });
  }
  for (const val of selectedSubCategories) {
    activeChips.push({
      id: `sub-${val}`,
      label: val,
      onRemove: () => handleRemoveSubCategory(val),
    });
  }
  selectedGenders.forEach((val) => {
    activeChips.push({
      id: `gen-${val}`,
      label: val,
      onRemove: () =>
        setSelectedGenders((prev) => prev.filter((v) => v !== val)),
    });
  });
  selectedSizes.forEach((val) => {
    activeChips.push({
      id: `size-${val}`,
      label: val,
      onRemove: () => setSelectedSizes((prev) => prev.filter((v) => v !== val)),
    });
  });
  selectedMaterials.forEach((val) => {
    activeChips.push({
      id: `mat-${val}`,
      label: val,
      onRemove: () =>
        setSelectedMaterials((prev) => prev.filter((v) => v !== val)),
    });
  });
  selectedAvailability.forEach((val) => {
    activeChips.push({
      id: `avail-${val}`,
      label: val,
      onRemove: () =>
        setSelectedAvailability((prev) => prev.filter((v) => v !== val)),
    });
  });
  selectedTaxTypes.forEach((val) => {
    activeChips.push({
      id: `tax-${val}`,
      label: val,
      onRemove: () =>
        setSelectedTaxTypes((prev) => prev.filter((v) => v !== val)),
    });
  });
  if (searchQuery.trim() !== "") {
    activeChips.push({
      id: "search",
      label: `"${searchQuery.trim()}"`,
      onRemove: () => setSearchQuery(""),
    });
  }

  const totalLiveGems = products.filter((p) => p.category === "Gems").length;
  const totalRudrakshaItems = products.filter(
    (p) => p.category === "Rudraksha",
  ).length;

  return (
    <section className="shop-page" id="store">
      {/* Store header — page ke saath scroll ho jata hai */}
      <div className="shop-header">
  <div className="shop-header-inner">
    <div className="shop-header-row">
      <div className="section-header-container">
        <span className="section-header__subtitle">Explore Sacred Wisdom</span>

        <h2 className="section-header__title">
          {selectedCategory === "Rudraksha"
            ? activeMukhiInfo
              ? `${activeMukhiInfo.key} Rudraksha`
              : "Sacred Rudraksha"
            : selectedCategory === "Gems"
              ? "Natural Jyotish Gems"
              : "Divine Collections"}
        </h2>
      </div>

      <div className="shop-header-stats">
        <div className="shop-total-pill">
          <strong>{totalLiveGems}</strong> Live Gems
        </div>
        <div className="shop-total-pill muted">
          <strong>{totalRudrakshaItems}</strong> Rudraksha
        </div>
      </div>
    </div>
  </div>
</div>


      {/* Sticky shop area: sidebar + toolbar + scrollable cards */}
      <div className="shop-layout">
        {mobileFiltersOpen && (
          <div
            className="sidebar-backdrop"
            onClick={() => setMobileFiltersOpen(false)}
          />
        )}

        <ShopSidebar
          categories={categories}
          products={products}
          availableMukhiTypes={availableMukhiTypes}
          selectedCategory={selectedCategory}
          onCategoryChange={handleCategoryChange}
          selectedMukhi={selectedMukhi}
          onSelectMukhi={handleSelectMukhi}
          priceRange={priceRange}
          onPriceRangeChange={setPriceRange}
          facets={filterFacets}
          selectedSubCategories={selectedSubCategories}
          onToggleSubCategory={handleToggleSubCategory}
          selectedGenders={selectedGenders}
          onToggleGender={(val) =>
            setSelectedGenders((prev) => toggleArrayValue(prev, val))
          }
          selectedSizes={selectedSizes}
          onToggleSize={(val) =>
            setSelectedSizes((prev) => toggleArrayValue(prev, val))
          }
          selectedMaterials={selectedMaterials}
          onToggleMaterial={(val) =>
            setSelectedMaterials((prev) => toggleArrayValue(prev, val))
          }
          selectedAvailability={selectedAvailability}
          onToggleAvailability={(val) =>
            setSelectedAvailability((prev) => toggleArrayValue(prev, val))
          }
          selectedTaxTypes={selectedTaxTypes}
          onToggleTaxType={(val) =>
            setSelectedTaxTypes((prev) => toggleArrayValue(prev, val))
          }
          onClearAll={handleClearAll}
          hasActiveFilters={hasActiveFilters}
          activeFilterCount={activeChips.length}
          resultCount={sortedProducts.length}
          mobileOpen={mobileFiltersOpen}
          onCloseMobile={() => setMobileFiltersOpen(false)}
        />

        <ShopProducts
          products={sortedProducts}
          scopedCount={typeScopeProducts.length}
          selectedCategory={selectedCategory}
          activeMukhiInfo={activeMukhiInfo}
          onSelectMukhi={handleSelectMukhi}
          sortBy={sortBy}
          onSortChange={setSortBy}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          activeChips={activeChips}
          onOpenMobileFilters={() => setMobileFiltersOpen(true)}
          onClearAll={handleClearAll}
          hasActiveFilters={hasActiveFilters}
          wishlistIds={wishlistIds}
          onToggleWishlist={onToggleWishlist}
          onViewDetails={handleViewDetails}
        />
      </div>
    </section>
  );
}

export default Shop;
