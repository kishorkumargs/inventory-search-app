import React from 'react';
import './FilterPanel.css';

/**
 * FilterPanel Component
 * Allows users to filter products by category, price range, and availability
 */
function FilterPanel({ filters, onFiltersChange, categories }) {
  const handleFilterChange = (key, value) => {
    onFiltersChange({
      ...filters,
      [key]: value
    });
  };

  const handleReset = () => {
    onFiltersChange({
      category: 'all',
      minPrice: '',
      maxPrice: '',
      available: 'all'
    });
  };

  const hasActiveFilters = 
    filters.category !== 'all' || 
    filters.minPrice !== '' || 
    filters.maxPrice !== '' || 
    filters.available !== 'all';

  return (
    <div className="filter-panel">
      <div className="filter-header">
        <h3>🎛️ Filters</h3>
        {hasActiveFilters && (
          <button className="reset-btn" onClick={handleReset}>
            Reset All
          </button>
        )}
      </div>

      <div className="filter-sections">
        <div className="filter-section">
          <label>Category</label>
          <select
            value={filters.category}
            onChange={(e) => handleFilterChange('category', e.target.value)}
          >
            <option value="all">All Categories</option>
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>

        <div className="filter-section">
          <label>Price Range</label>
          <div className="price-inputs">
            <input
              type="number"
              placeholder="Min"
              value={filters.minPrice}
              onChange={(e) => handleFilterChange('minPrice', e.target.value)}
              min="0"
            />
            <span>—</span>
            <input
              type="number"
              placeholder="Max"
              value={filters.maxPrice}
              onChange={(e) => handleFilterChange('maxPrice', e.target.value)}
              min="0"
            />
          </div>
        </div>

        <div className="filter-section">
          <label>Availability</label>
          <select
            value={filters.available}
            onChange={(e) => handleFilterChange('available', e.target.value)}
          >
            <option value="all">All</option>
            <option value="true">In Stock</option>
            <option value="false">Out of Stock</option>
          </select>
        </div>
      </div>
    </div>
  );
}

export default FilterPanel;
