const Trie = require('./Trie');

/**
 * InventoryStore - Singleton Pattern Implementation
 * Manages all products in memory with optimized search capabilities
 * Thread-safe by default in Node.js (single-threaded event loop)
 */
class InventoryStore {
    constructor() {
        // Enforce Singleton pattern
        if (InventoryStore.instance) {
            return InventoryStore.instance;
        }
        
        this.products = new Map(); // O(1) Lookup by ID
        this.trie = new Trie();    // Optimized Prefix Search O(m)
        this.categories = new Set(); // Track unique categories
        
        InventoryStore.instance = this;
        console.log('✓ InventoryStore Singleton initialized');
    }

    /**
     * Get the singleton instance
     * @returns {InventoryStore}
     */
    static getInstance() {
        if (!InventoryStore.instance) {
            InventoryStore.instance = new InventoryStore();
        }
        return InventoryStore.instance;
    }

    /**
     * Load initial dataset
     * @param {Array} initialData - Array of product objects
     */
    loadData(initialData) {
        console.log(`Loading ${initialData.length} products...`);
        initialData.forEach(product => this.addProduct(product));
        console.log(`✓ Loaded ${this.products.size} products`);
        console.log(`✓ Categories: ${Array.from(this.categories).join(', ')}`);
    }

    /**
     * Add a new product (supports dynamic additions)
     * @param {Object} product - Product object with id, name, category, price, available
     */
    addProduct(product) {
        // Validate product data
        if (!product.id || !product.name) {
            throw new Error('Product must have id and name');
        }

        this.products.set(product.id, product);
        this.trie.insert(product.name, product.id);
        
        if (product.category) {
            this.categories.add(product.category);
        }
    }

    /**
     * Update an existing product
     * @param {string} id - Product ID
     * @param {Object} updates - Fields to update
     */
    updateProduct(id, updates) {
        const product = this.products.get(id);
        if (!product) {
            throw new Error(`Product ${id} not found`);
        }

        // If name changed, update Trie
        if (updates.name && updates.name !== product.name) {
            this.trie.remove(product.name, id);
            this.trie.insert(updates.name, id);
        }

        // Update product
        const updatedProduct = { ...product, ...updates };
        this.products.set(id, updatedProduct);

        if (updatedProduct.category) {
            this.categories.add(updatedProduct.category);
        }

        return updatedProduct;
    }

    /**
     * Search and filter products
     * @param {string} query - Search query (min 2 chars for Trie search)
     * @param {Object} filters - Filter options (category, minPrice, maxPrice, available)
     * @returns {Array} Filtered products
     */
    searchAndFilter(query, filters = {}) {
        let candidateIds;

        // Step 1: Get candidates from Trie search
        if (query && query.trim().length >= 2) {
            candidateIds = this.trie.search(query);
        } else {
            // No query or query too short - return all products
            candidateIds = Array.from(this.products.keys());
        }

        // Step 2: Map IDs to product objects
        let results = candidateIds
            .map(id => this.products.get(id))
            .filter(p => p !== undefined); // Safety check

        // Step 3: Apply filters
        if (filters.category && filters.category !== 'all') {
            results = results.filter(p => p.category === filters.category);
        }

        if (filters.minPrice !== undefined && filters.minPrice !== '') {
            const min = parseFloat(filters.minPrice);
            if (!isNaN(min)) {
                results = results.filter(p => p.price >= min);
            }
        }

        if (filters.maxPrice !== undefined && filters.maxPrice !== '') {
            const max = parseFloat(filters.maxPrice);
            if (!isNaN(max)) {
                results = results.filter(p => p.price <= max);
            }
        }

        if (filters.available !== undefined && filters.available !== 'all') {
            const isAvailable = filters.available === 'true' || filters.available === true;
            results = results.filter(p => p.available === isAvailable);
        }

        return results;
    }

    /**
     * Get all categories
     * @returns {Array} List of unique categories
     */
    getCategories() {
        return Array.from(this.categories).sort();
    }

    /**
     * Get all products
     * @returns {Array} All products
     */
    getAllProducts() {
        return Array.from(this.products.values());
    }

    /**
     * Get product by ID
     * @param {string} id - Product ID
     * @returns {Object|null} Product or null
     */
    getProductById(id) {
        return this.products.get(id) || null;
    }

    /**
     * Delete a product
     * @param {string} id - Product ID
     */
    deleteProduct(id) {
        const product = this.products.get(id);
        if (product) {
            this.trie.remove(product.name, id);
            this.products.delete(id);
            return true;
        }
        return false;
    }

    /**
     * Get store statistics
     * @returns {Object} Statistics
     */
    getStats() {
        return {
            totalProducts: this.products.size,
            categories: this.categories.size,
            availableProducts: this.getAllProducts().filter(p => p.available).length
        };
    }
}

// Export as singleton instance
module.exports = new InventoryStore();
