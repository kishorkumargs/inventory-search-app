const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');
const store = require('./InventoryStore'); // Singleton instance

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors()); // Enable CORS for React frontend
app.use(express.json());

// Load data from CSV file on startup
const loadDataFromCSV = () => {
    return new Promise((resolve, reject) => {
        const products = [];
        const csvFilePath = path.join(__dirname, 'products.csv');

        fs.createReadStream(csvFilePath)
            .pipe(csv())
            .on('data', (row) => {
                // Parse CSV row and convert data types
                products.push({
                    id: row.id,
                    name: row.name,
                    category: row.category,
                    price: parseFloat(row.price),
                    available: row.available === 'true'
                });
            })
            .on('end', () => {
                console.log(`✓ Successfully loaded ${products.length} products from CSV`);
                resolve(products);
            })
            .on('error', (error) => {
                console.error('Error reading CSV file:', error);
                reject(error);
            });
    });
};

// Initialize data on startup
loadDataFromCSV()
    .then(products => {
        store.loadData(products);
    })
    .catch(error => {
        console.error('Failed to load products from CSV:', error);
        process.exit(1);
    });

// ================== API ENDPOINTS ==================

/**
 * GET /api/search
 * Search and filter products with pagination
 * Query params: q (query), category, minPrice, maxPrice, available, page, limit
 */
app.get('/api/search', (req, res) => {
    try {
        const { q, category, minPrice, maxPrice, available, page = 1, limit = 12 } = req.query;

        // Get filtered results
        const allResults = store.searchAndFilter(q, {
            category,
            minPrice,
            maxPrice,
            available
        });

        // Pagination logic
        const pageNum = parseInt(page);
        const limitNum = parseInt(limit);
        const startIndex = (pageNum - 1) * limitNum;
        const endIndex = startIndex + limitNum;
        
        const paginatedResults = allResults.slice(startIndex, endIndex);
        const totalPages = Math.ceil(allResults.length / limitNum);

        res.json({
            success: true,
            count: paginatedResults.length,
            total: allResults.length,
            page: pageNum,
            totalPages: totalPages,
            hasNextPage: pageNum < totalPages,
            hasPrevPage: pageNum > 1,
            data: paginatedResults
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Search failed',
            error: error.message
        });
    }
});

/**
 * GET /api/products
 * Get all products
 */
app.get('/api/products', (req, res) => {
    try {
        const products = store.getAllProducts();
        res.json({
            success: true,
            count: products.length,
            data: products
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch products',
            error: error.message
        });
    }
});

/**
 * GET /api/products/:id
 * Get product by ID
 */
app.get('/api/products/:id', (req, res) => {
    try {
        const product = store.getProductById(req.params.id);
        if (product) {
            res.json({
                success: true,
                data: product
            });
        } else {
            res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch product',
            error: error.message
        });
    }
});

/**
 * POST /api/products
 * Add a new product (Tests the "newly added data" requirement)
 */
app.post('/api/products', (req, res) => {
    try {
        const newProduct = {
            id: Date.now().toString(), // Simple ID generation
            ...req.body
        };

        // Validate required fields
        if (!newProduct.name || !newProduct.category || newProduct.price === undefined) {
            return res.status(400).json({
                success: false,
                message: 'Missing required fields: name, category, price'
            });
        }

        store.addProduct(newProduct);
        
        res.status(201).json({
            success: true,
            message: 'Product added successfully',
            data: newProduct
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to add product',
            error: error.message
        });
    }
});

/**
 * PUT /api/products/:id
 * Update a product
 */
app.put('/api/products/:id', (req, res) => {
    try {
        const updatedProduct = store.updateProduct(req.params.id, req.body);
        res.json({
            success: true,
            message: 'Product updated successfully',
            data: updatedProduct
        });
    } catch (error) {
        res.status(404).json({
            success: false,
            message: error.message
        });
    }
});

/**
 * DELETE /api/products/:id
 * Delete a product
 */
app.delete('/api/products/:id', (req, res) => {
    try {
        const deleted = store.deleteProduct(req.params.id);
        if (deleted) {
            res.json({
                success: true,
                message: 'Product deleted successfully'
            });
        } else {
            res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to delete product',
            error: error.message
        });
    }
});

/**
 * GET /api/categories
 * Get all unique categories
 */
app.get('/api/categories', (req, res) => {
    try {
        const categories = store.getCategories();
        res.json({
            success: true,
            data: categories
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch categories',
            error: error.message
        });
    }
});

/**
 * GET /api/stats
 * Get store statistics
 */
app.get('/api/stats', (req, res) => {
    try {
        const stats = store.getStats();
        res.json({
            success: true,
            data: stats
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch stats',
            error: error.message
        });
    }
});

/**
 * Health check endpoint
 */
app.get('/health', (req, res) => {
    res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: err.message
    });
});

// Start server
app.listen(PORT, () => {
    console.log('\n========================================');
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log('========================================');
    console.log('📄 Data loaded from: products.csv');
    console.log('========================================\n');
});

module.exports = app;
