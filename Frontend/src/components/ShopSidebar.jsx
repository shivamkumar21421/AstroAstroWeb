import { useState } from "react";
import { X, RotateCcw, ChevronDown, SlidersHorizontal } from "lucide-react";
import { countRudrakshaByType } from "../data/rudrakshaGuide";
import "./ShopSidebar.css";

const priceRangeOptions = [
  { value: "all", label: "All Prices" },
  { value: "under-2500", label: "Under ₹2,500" },
  { value: "2500-5000", label: "₹2,500 – ₹5,000" },
  { value: "5000-10000", label: "₹5,000 – ₹10,000" },
  { value: "above-10000", label: "Above ₹10,000" },
];

function FilterAccordion({
  id,
  title,
  isOpen,
  onToggle,
  activeCount = 0,
  children,
}) {
  return (
    <div className="accordion-section">
      <button
        type="button"
        className="accordion-header"
        onClick={onToggle}
        aria-expanded={isOpen}
        aria-controls={`accordion-panel-${id}`}
      >
        <span className="accordion-title">
          {title}
          {activeCount > 0 && (
            <span
              className="accordion-active-dot"
              aria-label={`${activeCount} selected`}
            >
              {activeCount}
            </span>
          )}
        </span>
        <ChevronDown
          size={15}
          className={`accordion-chevron ${isOpen ? "open" : ""}`}
          aria-hidden="true"
        />
      </button>

      <div
        className={`accordion-collapse ${isOpen ? "open" : ""}`}
        id={`accordion-panel-${id}`}
      >
        <div className="accordion-body">{children}</div>
      </div>
    </div>
  );
}

function CheckboxGroup({ options, selectedValues, onToggle, groupName }) {
  return (
    <div className="sidebar-check-list" role="group" aria-label={groupName}>
      {options.map((opt) => {
        const checked = selectedValues.includes(opt.value);
        return (
          <label
            key={opt.value}
            className={`sidebar-check-row ${checked ? "active" : ""}`}
          >
            <input
              type="checkbox"
              checked={checked}
              onChange={() => onToggle(opt.value)}
            />
            <span className="sidebar-option-text">{opt.label}</span>
            <span className="sidebar-option-count">{opt.count}</span>
          </label>
        );
      })}
    </div>
  );
}

function ShopSidebar({
  categories,
  products,
  availableMukhiTypes,
  selectedCategory,
  onCategoryChange,
  selectedMukhi,
  onSelectMukhi,
  priceRange,
  onPriceRangeChange,
  facets,
  selectedSubCategories,
  onToggleSubCategory,
  selectedGenders,
  onToggleGender,
  selectedSizes,
  onToggleSize,
  selectedMaterials,
  onToggleMaterial,
  selectedAvailability,
  onToggleAvailability,
  selectedTaxTypes,
  onToggleTaxType,
  onClearAll,
  hasActiveFilters,
  activeFilterCount,
  resultCount,
  mobileOpen,
  onCloseMobile,
}) {
  // ek time par sirf ek section khula rehta hai
  const [openSection, setOpenSection] = useState("category");

  function toggleSection(key) {
    setOpenSection((prev) => (prev === key ? null : key));
  }

  const categoryList = ["All Products", ...categories.map((cat) => cat.name)];
  const totalRudrakshaCount = products.filter(
    (item) => item.category === "Rudraksha",
  ).length;

  function getCategoryCount(categoryName) {
    if (categoryName === "All Products") return products.length;
    return products.filter((item) => item.category === categoryName).length;
  }

  return (
    <aside
      className={`shop-sidebar ${mobileOpen ? "open" : ""}`}
      aria-label="Product filters"
    >
      {/* Mobile Header */}
      <div className="sidebar-mobile-header">
        <div className="sidebar-mobile-title">
          <SlidersHorizontal size={15} aria-hidden="true" />
          <h3>
            Filters
            {activeFilterCount > 0 && (
              <span className="sidebar-header-badge">{activeFilterCount}</span>
            )}
          </h3>
        </div>
        <button
          type="button"
          className="sidebar-close-btn"
          onClick={onCloseMobile}
          aria-label="Close filters"
        >
          <X size={18} />
        </button>
      </div>

      {/* Desktop Header */}
      <div className="sidebar-desktop-header">
        <span className="sidebar-filter-label">
          <SlidersHorizontal size={13} aria-hidden="true" />
          Filter
          {activeFilterCount > 0 && (
            <span className="sidebar-header-badge">{activeFilterCount}</span>
          )}
        </span>
        {hasActiveFilters && (
          <button
            type="button"
            className="sidebar-inline-reset"
            onClick={onClearAll}
          >
            Clear All
          </button>
        )}
      </div>

      {/* 1. Category */}
      <FilterAccordion
        id="category"
        title="Category"
        isOpen={openSection === "category"}
        onToggle={() => toggleSection("category")}
        activeCount={selectedCategory !== "All Products" ? 1 : 0}
      >
        <ul className="sidebar-category-list">
          {categoryList.map((categoryName) => {
            const isActive = selectedCategory === categoryName;
            return (
              <li key={categoryName}>
                <button
                  type="button"
                  className={`sidebar-category-btn ${
                    isActive ? "active" : ""
                  }`}
                  onClick={() => onCategoryChange(categoryName)}
                >
                  <span>{categoryName}</span>
                  <span className="sidebar-option-count">
                    {getCategoryCount(categoryName)}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </FilterAccordion>

      {/* 2. Mukhi (Face) — Rudraksha only */}
      {selectedCategory === "Rudraksha" && availableMukhiTypes.length > 0 && (
        <FilterAccordion
          id="mukhi"
          title="Mukhi (Face)"
          isOpen={openSection === "mukhi"}
          onToggle={() => toggleSection("mukhi")}
          activeCount={selectedMukhi !== "all" ? 1 : 0}
        >
          <div
            className="sidebar-mukhi-list"
            role="group"
            aria-label="Mukhi filter"
          >
            <button
              type="button"
              className={`sidebar-mukhi-btn ${
                selectedMukhi === "all" ? "active" : ""
              }`}
              onClick={() => onSelectMukhi("all")}
            >
              <span>All Mukhi</span>
              <span className="sidebar-option-count">
                {totalRudrakshaCount}
              </span>
            </button>

            {availableMukhiTypes.map((type) => {
              const count = countRudrakshaByType(products, type.key);
              const isSelected = selectedMukhi === type.key;
              return (
                <button
                  key={type.id}
                  type="button"
                  className={`sidebar-mukhi-btn ${
                    isSelected ? "active" : ""
                  }`}
                  onClick={() => onSelectMukhi(type.key)}
                  title={type.short}
                >
                  <span>{type.label || type.key}</span>
                  <span className="sidebar-option-count">{count}</span>
                </button>
              );
            })}
          </div>
        </FilterAccordion>
      )}

      {/* 3. Price */}
      <FilterAccordion
        id="price"
        title="Price"
        isOpen={openSection === "price"}
        onToggle={() => toggleSection("price")}
        activeCount={priceRange !== "all" ? 1 : 0}
      >
        <div
          className="sidebar-radio-list"
          role="radiogroup"
          aria-label="Price range"
        >
          {priceRangeOptions.map((option) => {
            const checked = priceRange === option.value;
            return (
              <label
                key={option.value}
                className={`sidebar-radio-row ${checked ? "active" : ""}`}
              >
                <input
                  type="radio"
                  name="price-range"
                  value={option.value}
                  checked={checked}
                  onChange={() => onPriceRangeChange(option.value)}
                />
                <span className="sidebar-option-text">{option.label}</span>
              </label>
            );
          })}
        </div>
      </FilterAccordion>

      {/* 4. Sub Category */}
      {facets.subCategory.length > 0 && (
        <FilterAccordion
          id="subCategory"
          title="Sub Category"
          isOpen={openSection === "subCategory"}
          onToggle={() => toggleSection("subCategory")}
          activeCount={selectedSubCategories.length}
        >
          <CheckboxGroup
            options={facets.subCategory}
            selectedValues={selectedSubCategories}
            onToggle={onToggleSubCategory}
            groupName="Sub Category"
          />
        </FilterAccordion>
      )}

      {/* 5. Gender */}
      {facets.gender.length > 0 && (
        <FilterAccordion
          id="gender"
          title="Gender"
          isOpen={openSection === "gender"}
          onToggle={() => toggleSection("gender")}
          activeCount={selectedGenders.length}
        >
          <CheckboxGroup
            options={facets.gender}
            selectedValues={selectedGenders}
            onToggle={onToggleGender}
            groupName="Gender"
          />
        </FilterAccordion>
      )}

      {/* 6. Size Range */}
      {facets.sizeRange.length > 0 && (
        <FilterAccordion
          id="sizeRange"
          title="Size Range"
          isOpen={openSection === "sizeRange"}
          onToggle={() => toggleSection("sizeRange")}
          activeCount={selectedSizes.length}
        >
          <CheckboxGroup
            options={facets.sizeRange}
            selectedValues={selectedSizes}
            onToggle={onToggleSize}
            groupName="Size Range"
          />
        </FilterAccordion>
      )}

      {/* 7. Material */}
      {facets.material.length > 0 && (
        <FilterAccordion
          id="material"
          title="Material"
          isOpen={openSection === "material"}
          onToggle={() => toggleSection("material")}
          activeCount={selectedMaterials.length}
        >
          <CheckboxGroup
            options={facets.material}
            selectedValues={selectedMaterials}
            onToggle={onToggleMaterial}
            groupName="Material"
          />
        </FilterAccordion>
      )}

      {/* 8. Availability */}
      {/* {facets.availability.length > 0 && (
        <FilterAccordion
          id="availability"
          title="Availability"
          isOpen={openSection === "availability"}
          onToggle={() => toggleSection("availability")}
          activeCount={selectedAvailability.length}
        >
          <CheckboxGroup
            options={facets.availability}
            selectedValues={selectedAvailability}
            onToggle={onToggleAvailability}
            groupName="Availability"
          />
        </FilterAccordion>
      )} */}

      {/* Footer Actions */}
      <div className="sidebar-footer-actions">
        <button
          type="button"
          className="sidebar-clear-btn"
          onClick={onClearAll}
          disabled={!hasActiveFilters}
        >
          <RotateCcw size={12} aria-hidden="true" />
          Reset Filters
        </button>

        <button
          type="button"
          className="sidebar-apply-btn"
          onClick={onCloseMobile}
        >
          Show {resultCount} {resultCount === 1 ? "Product" : "Products"}
        </button>
      </div>
    </aside>
  );
}

export default ShopSidebar;
