import React from 'react';
import './ProductList.css';

/**
 * ProductList Component
 * Displays filtered products (Observer - reacts to state changes)
 */
function ProductList({ products, loading, error, query, currentPage, totalPages, totalResults, onPageChange }) {
  if (loading) {
    return (
      <div className="product-list">
        <div className="loading">
          <div className="spinner"></div>
          <p>Searching...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="product-list">
        <div className="error">
          <span className="error-icon">⚠️</span>
          <p>{error}</p>
          <p className="error-hint">Make sure the backend server is running on port 5000</p>
        </div>
      </div>
    );
  }

  return (
    <div className="product-list">
      <div className="results-header">
        <h3>
          {totalResults} {totalResults === 1 ? 'Product' : 'Products'} Found
          {totalPages > 1 && ` (Page ${currentPage} of ${totalPages})`}
        </h3>
        {query && query.length >= 2 && (
          <p className="search-query">Searching for: "{query}"</p>
        )}
      </div>

      {products.length === 0 ? (
        <div className="empty-state">
          <span className="empty-icon">📦</span>
          <h4>No products found</h4>
          <p>Try adjusting your search or filters</p>
        </div>
      ) : (
        <>
          <div className="products-grid">
            {products.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
          
          {totalPages > 1 && (
            <Pagination 
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={onPageChange}
            />
          )}
        </>
      )}
    </div>
  );
}

/**
 * ProductCard Component
 * Individual product display card
 */
function ProductCard({ product }) {
  // Generate emoji based on category
  const getCategoryEmoji = (category) => {
    const emojiMap = {
      'Electronics': '📱',
      'Food': '🍎',
      'Clothing': '👕',
      'Books': '📚',
      'Toys': '🎮',
      'Home': '🏠',
      'Sports': '⚽',
      'Beauty': '💄',
      'Other': '📦'
    };
    return emojiMap[category] || '📦';
  };

  return (
    <div className="product-card">
      <div className="product-image-placeholder">
        <span>{getCategoryEmoji(product.category)}</span>
      </div>
      
      <div className="product-content">
        <div className="product-header">
          <h4 className="product-name">{product.name}</h4>
          <span className={`availability-badge ${product.available ? 'in-stock' : 'out-of-stock'}`}>
            {product.available ? '✓ In Stock' : '✗ Out'}
          </span>
        </div>
        
        <div className="product-category">
          <span className="label">Category:</span>
          <span className="category-badge">{product.category}</span>
        </div>
        
        <div className="product-price">
          <span className="price">${product.price.toFixed(2)}</span>
        </div>
      </div>

      <div className="product-footer">
        <span className="product-id">ID: {product.id}</span>
      </div>
    </div>
  );
}

/**
 * Pagination Component
 * Handles page navigation
 */
function Pagination({ currentPage, totalPages, onPageChange }) {
  const getPageNumbers = () => {
    const pages = [];
    const maxVisible = 5;
    
    if (totalPages <= maxVisible) {
      // Show all pages if total is small
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      // Show first, last, current, and nearby pages
      if (currentPage <= 3) {
        for (let i = 1; i <= 4; i++) pages.push(i);
        pages.push('...');
        pages.push(totalPages);
      } else if (currentPage >= totalPages - 2) {
        pages.push(1);
        pages.push('...');
        for (let i = totalPages - 3; i <= totalPages; i++) pages.push(i);
      } else {
        pages.push(1);
        pages.push('...');
        pages.push(currentPage - 1);
        pages.push(currentPage);
        pages.push(currentPage + 1);
        pages.push('...');
        pages.push(totalPages);
      }
    }
    
    return pages;
  };

  return (
    <div className="pagination">
      <button
        className="pagination-btn"
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
      >
        « Previous
      </button>

      {getPageNumbers().map((page, index) => (
        page === '...' ? (
          <span key={`ellipsis-${index}`} className="pagination-ellipsis">...</span>
        ) : (
          <button
            key={page}
            className={`pagination-btn ${currentPage === page ? 'active' : ''}`}
            onClick={() => onPageChange(page)}
          >
            {page}
          </button>
        )
      ))}

      <button
        className="pagination-btn"
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
      >
        Next »
      </button>
    </div>
  );
}

export default ProductList;
