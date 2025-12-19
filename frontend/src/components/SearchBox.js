import React from 'react';
import './SearchBox.css';

/**
 * SearchBox Component
 * Part of Observer Pattern - triggers state change that observers (useEffect) react to
 */
function SearchBox({ query, onQueryChange, placeholder }) {
  return (
    <div className="search-box">
      <div className="search-icon">🔍</div>
      <input
        type="text"
        value={query}
        onChange={(e) => onQueryChange(e.target.value)}
        placeholder={placeholder}
        className="search-input"
      />
      {query && (
        <button 
          className="clear-btn"
          onClick={() => onQueryChange('')}
          aria-label="Clear search"
        >
          ✕
        </button>
      )}
      {query.length > 0 && query.length < 2 && (
        <div className="search-hint">Type at least 2 characters to search</div>
      )}
    </div>
  );
}

export default SearchBox;
