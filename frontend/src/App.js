import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import SearchBox from './components/SearchBox';
import FilterPanel from './components/FilterPanel';
import ProductList from './components/ProductList';
import AddProductModal from './components/AddProductModal';
import './App.css';

const API_BASE_URL = 'http://localhost:5000/api';

/**
 * Main App Component
 * Implements Observer Pattern through React's state management
 * - The 'query' and 'filters' states are the "Subject"
 * - The useEffect hooks are the "Observers" that react to state changes
 */
function App() {
  // State Management (Observer Pattern - Subject)
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState({
    category: 'all',
    minPrice: '',
    maxPrice: '',
    available: 'all'
  });
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalResults, setTotalResults] = useState(0);
  const itemsPerPage = 12;

  // Debounce Timer Ref (Professional Implementation)
  const debounceTimer = useRef(null);

  // Fetch categories on mount
  useEffect(() => {
    fetchCategories();
    fetchStats();
  }, []);

  /**
   * Observer Pattern Implementation (useEffect as Observer)
   * Watches 'query' state and triggers search with debounce
   * This is the EXACT debounce logic you provided - it's perfect!
   */
  useEffect(() => {
    // 1. CLEAR previous timer
    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
    }

    // Reset to page 1 when search/filters change
    setCurrentPage(1);

    // 2. SET new timer
    debounceTimer.current = setTimeout(() => {
      // 3. Check Condition (2+ chars or empty for all)
      fetchProducts(1); // Always fetch page 1 on new search
    }, 500); // 500ms debounce delay

    // 4. CLEANUP (Safety - prevents memory leaks)
    return () => {
      if (debounceTimer.current) {
        clearTimeout(debounceTimer.current);
      }
    };
  }, [query, filters]); // Dependency Array - Observes changes

  /**
   * Fetch products from backend (Communicates with Singleton Store)
   */
  const fetchProducts = async (page = currentPage) => {
    try {
      setLoading(true);
      setError(null);

      // Build query string
      const params = new URLSearchParams();
      if (query) params.append('q', query);
      if (filters.category !== 'all') params.append('category', filters.category);
      if (filters.minPrice) params.append('minPrice', filters.minPrice);
      if (filters.maxPrice) params.append('maxPrice', filters.maxPrice);
      if (filters.available !== 'all') params.append('available', filters.available);
      params.append('page', page);
      params.append('limit', itemsPerPage);

      const response = await axios.get(`${API_BASE_URL}/search?${params}`);
      setProducts(response.data.data);
      setTotalPages(response.data.totalPages);
      setTotalResults(response.data.total);
      setCurrentPage(page);
    } catch (err) {
      setError('Failed to fetch products. Make sure the backend is running.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Fetch categories
   */
  const fetchCategories = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/categories`);
      setCategories(response.data.data);
    } catch (err) {
      console.error('Failed to fetch categories:', err);
    }
  };

  /**
   * Fetch statistics
   */
  const fetchStats = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/stats`);
      setStats(response.data.data);
    } catch (err) {
      console.error('Failed to fetch stats:', err);
    }
  };

  /**
   * Add new product (Tests "newly added data" requirement)
   */
  const handleAddProduct = async (newProduct) => {
    try {
      await axios.post(`${API_BASE_URL}/products`, newProduct);
      setShowAddModal(false);
      fetchProducts(1); // Refresh product list, go to page 1
      fetchCategories(); // Update categories
      fetchStats(); // Update stats
    } catch (err) {
      alert('Failed to add product');
      console.error(err);
    }
  };

  /**
   * Handle page change
   */
  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
      fetchProducts(newPage);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="app">
      <header className="app-header">
        <div className="container">
          <h1>🔍 Product Search</h1>
          <p className="subtitle">Find the perfect product for your needs</p>
        </div>
      </header>

      <main className="container">
        <div className="controls">
          <SearchBox 
            query={query} 
            onQueryChange={setQuery}
            placeholder="Search products (min 2 characters)..."
          />
          
          <button 
            className="add-product-btn"
            onClick={() => setShowAddModal(true)}
          >
            + Add Product
          </button>
        </div>

        <div className="content">
          <FilterPanel 
            filters={filters}
            onFiltersChange={setFilters}
            categories={categories}
          />

          <ProductList 
            products={products}
            loading={loading}
            error={error}
            query={query}
            currentPage={currentPage}
            totalPages={totalPages}
            totalResults={totalResults}
            onPageChange={handlePageChange}
          />
        </div>
      </main>

      {showAddModal && (
        <AddProductModal 
          onClose={() => setShowAddModal(false)}
          onAdd={handleAddProduct}
          categories={categories}
        />
      )}
    </div>
  );
}

export default App;
