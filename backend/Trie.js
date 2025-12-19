/**
 * TrieNode - Each node in the Trie tree
 * Stores children nodes and product IDs at each character position
 */
class TrieNode {
    constructor() {
        this.children = {}; // Map of character -> TrieNode
        this.productIds = new Set(); // Stores IDs of products matching this prefix
    }
}

/**
 * Trie - Prefix tree for efficient product name searching
 * Time Complexity: O(m) for insert and search where m is the length of the string
 * Space Complexity: O(n*m) where n is number of products and m is average name length
 */
class Trie {
    constructor() {
        this.root = new TrieNode();
    }

    /**
     * Insert a product name into the Trie
     * @param {string} name - Product name
     * @param {string} id - Product ID
     */
    insert(name, id) {
        let node = this.root;
        const cleanName = name.toLowerCase().trim();
        
        // Traverse character by character
        for (const char of cleanName) {
            if (!node.children[char]) {
                node.children[char] = new TrieNode();
            }
            node = node.children[char];
            // Store product ID at every level for auto-complete functionality
            node.productIds.add(id);
        }
    }

    /**
     * Search for products by prefix
     * @param {string} prefix - Search query
     * @returns {string[]} Array of product IDs matching the prefix
     */
    search(prefix) {
        if (!prefix || prefix.length < 2) {
            return []; // Minimum 2 characters required
        }

        let node = this.root;
        const cleanPrefix = prefix.toLowerCase().trim();
        
        // Navigate to the node representing the prefix
        for (const char of cleanPrefix) {
            if (!node.children[char]) {
                return []; // No match found
            }
            node = node.children[char];
        }
        
        // Return all product IDs at this node
        return Array.from(node.productIds);
    }

    /**
     * Remove a product from the Trie (for future updates/deletions)
     * @param {string} name - Product name
     * @param {string} id - Product ID
     */
    remove(name, id) {
        let node = this.root;
        const cleanName = name.toLowerCase().trim();
        
        for (const char of cleanName) {
            if (!node.children[char]) return;
            node = node.children[char];
            node.productIds.delete(id);
        }
    }
}

module.exports = Trie;
