# 🔍 Inventory Search System

A comprehensive demonstration of **Singleton Pattern**, **Trie Data Structure**, and **Observer Pattern** using Express.js backend and React frontend.

## 🎯 Project Overview

This application implements an efficient in-memory product search system with the following features:

- **Fast Prefix Search**: Uses Trie data structure for O(m) search complexity
- **Singleton Pattern**: Ensures single shared state across all users
- **Observer Pattern**: React state management for reactive UI updates
- **Debounced Search**: Professional implementation with 500ms delay
- **Live Filtering**: Category, price range, and availability filters
- **Thread-Safe**: Node.js event loop handles concurrent requests safely
- **No Database Required**: Pure in-memory storage (session-based)

## 🏗️ Architecture

### UML Class Diagram

```mermaid
classDiagram
    class InventoryStore {
        -static instance: InventoryStore
        -products: Map~String, Product~
        -searchTrie: Trie
        -categories: Set~String~
        -InventoryStore()
        +static getInstance() InventoryStore
        +loadData(data)
        +addProduct(product)
        +searchAndFilter(query, filters) Array~Product~
        +getCategories() Array~String~
    }

    class Trie {
        -root: TrieNode
        +insert(word, productId)
        +search(prefix) Array~String~
        +remove(word, productId)
    }

    class TrieNode {
        -children: Map~Char, TrieNode~
        -productIds: Set~String~
    }

    class Product {
        +id: String
        +name: String
        +category: String
        +price: Number
        +available: Boolean
    }

    InventoryStore "1" *-- "1" Trie
    Trie "1" *-- "*" TrieNode
    InventoryStore o-- "*" Product
```

### System Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    Browser (Client)                      │
│  ┌────────────────────────────────────────────────────┐ │
│  │  React App (Observer Pattern)                      │ │
│  │  - SearchBox (triggers state change)               │ │
│  │  - useEffect (observes query state)                │ │
│  │  - Debounce Logic (500ms delay)                    │ │
│  │  - FilterPanel (category, price, availability)     │ │
│  │  - ProductList (displays results)                  │ │
│  └────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────┘
                            ↕ HTTP/AJAX
┌─────────────────────────────────────────────────────────┐
│              Express Server (Port 5000)                  │
│  ┌────────────────────────────────────────────────────┐ │
│  │  InventoryStore (Singleton)                        │ │
│  │  ┌──────────────┐  ┌──────────────┐               │ │
│  │  │ Map (O(1))   │  │ Trie (O(m))  │               │ │
│  │  │ ID → Product │  │ Prefix Search│               │ │
│  │  └──────────────┘  └──────────────┘               │ │
│  │                                                     │ │
│  │  Thread-Safe by default (Node.js Event Loop)      │ │
│  └────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────┘
```

## 🚀 Quick Start

### Prerequisites

- Node.js 14+ installed
- npm or yarn package manager

### Installation

1. **Clone or navigate to the project folder**
   ```powershell
   cd E:\Programs\intern\inventory-search-app
   ```

2. **Install Backend Dependencies**
   ```powershell
   cd backend
   npm install
   ```

3. **Install Frontend Dependencies**
   ```powershell
   cd ..\frontend
   npm install
   ```

### Running the Application

**Terminal 1 - Start Backend Server:**
```powershell
cd backend
npm start
```

Expected output:
```
========================================
🚀 Server running on http://localhost:5000
========================================
📊 Total Products: 15
📁 Categories: Clothing, Electronics, Food
========================================
```

**Terminal 2 - Start React Frontend:**
```powershell
cd frontend
npm start
```

The app will open automatically at `http://localhost:3000`

## 📚 Design Patterns Explained

### 1. Singleton Pattern (Backend)

**Location**: `backend/InventoryStore.js`

```javascript
class InventoryStore {
    constructor() {
        if (InventoryStore.instance) {
            return InventoryStore.instance; // Return existing instance
        }
        this.products = new Map();
        this.trie = new Trie();
        InventoryStore.instance = this;
    }
}

// Export as singleton instance
module.exports = new InventoryStore();
```

**Why?**
- All users share the same memory space
- User A adds a product → User B can search for it immediately
- No database required - state persists as long as server runs

### 2. Trie Data Structure (Backend)

**Location**: `backend/Trie.js`

**Time Complexity**:
- Insert: O(m) where m = length of product name
- Search: O(m) where m = length of search query
- Space: O(n × m) where n = number of products

**Why Trie?**
- Traditional search in array: O(n × m) - checks every product
- Trie search: O(m) - only follows the prefix path
- Supports autocomplete and partial matching

**Example**:
```
Search "App" finds:
- Apple iPhone
- Apple MacBook
- Apple Watch
- Apricot Jam
```

### 3. Observer Pattern (Frontend)

**Location**: `frontend/src/App.js`

```javascript
const [query, setQuery] = useState(''); // Subject

useEffect(() => {
    // Observer - reacts to query changes
    if (debounceTimer.current) {
        clearTimeout(debounceTimer.current);
    }
    
    debounceTimer.current = setTimeout(() => {
        fetchProducts(); // Trigger search
    }, 500);

    return () => clearTimeout(debounceTimer.current);
}, [query]); // Observes 'query' state
```

**Why?**
- `query` state is the **Subject**
- `useEffect` is the **Observer**
- When user types → query changes → Observer reacts → API call triggered
- Aligns with MVVM pattern (View observes ViewModel)

### 4. Debounce Logic

**Professional Implementation** (Your code is correct!):

```javascript
const debounceTimer = useRef(null); // useRef prevents re-renders

useEffect(() => {
    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    
    debounceTimer.current = setTimeout(() => {
        if (query.length >= 2) fetchProducts();
    }, 500);

    return () => clearTimeout(debounceTimer.current); // Cleanup
}, [query]);
```

**Why this is excellent**:
1. ✅ `useRef` instead of `useState` - no unnecessary re-renders
2. ✅ Cleanup function - prevents memory leaks
3. ✅ Clears previous timer - prevents API spam
4. ✅ Dependency array `[query]` - only runs on query change

## 🧪 Testing Features

### 1. Search Functionality
1. Type "App" in search box
2. Results show after 500ms (debounce delay)
3. Products with "App" prefix appear (Apple iPhone, Apricot Jam, etc.)

### 2. Minimum 2 Characters
1. Type "A" - Yellow hint appears: "Type at least 2 characters to search"
2. Type "Ap" - Search triggers, Trie finds matches

### 3. Filters
**Category Filter**:
- Select "Electronics" → Only electronic products shown
- Select "Food" → Only food items shown

**Price Range**:
- Min: 10, Max: 500 → Products between $10-$500
- Works with search query

**Availability**:
- "In Stock" → Only available products
- "Out of Stock" → Unavailable products

### 4. Add New Product (Tests "Newly Added Data" Requirement)
1. Click "+ Add Product" button
2. Fill form:
   - Name: "Test Product"
   - Category: "Electronics"
   - Price: 99.99
   - In Stock: ✓
3. Click "Add Product"
4. Product immediately appears in search results
5. Try searching for "Test" - new product is found (proves Trie updated)

## 🔬 Academic Requirements Fulfilled

| Requirement | Implementation | Status |
|------------|----------------|--------|
| **Singleton Pattern** | `InventoryStore.js` - Single instance enforced | ✅ |
| **Trie Data Structure** | `Trie.js` - Optimized prefix search O(m) | ✅ |
| **Observer Pattern** | React `useEffect` observes state changes | ✅ |
| **Thread Safety** | Node.js single-threaded event loop (implicit) | ✅ |
| **Debounce Logic** | Professional `useRef` + cleanup implementation | ✅ |
| **Min 2 Chars Search** | Frontend validation + Trie enforces minimum | ✅ |
| **Live Filtering** | Category, price, availability filters | ✅ |
| **Newly Added Data** | Add Product → Immediately searchable | ✅ |
| **No Database** | In-memory Map + Trie (session-based) | ✅ |

## 📁 Project Structure

```
inventory-search-app/
├── backend/
│   ├── Trie.js                 # Trie data structure
│   ├── InventoryStore.js       # Singleton store
│   ├── server.js               # Express API
│   ├── package.json
│   └── .gitignore
│
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   ├── SearchBox.js    # Search input with debounce
│   │   │   ├── FilterPanel.js  # Category/price/availability filters
│   │   │   ├── ProductList.js  # Product display grid
│   │   │   └── AddProductModal.js  # Add new products
│   │   ├── App.js              # Main React component (Observer)
│   │   ├── App.css
│   │   ├── index.js
│   │   └── index.css
│   ├── package.json
│   └── .gitignore
│
└── README.md
```

## 🌐 API Endpoints

### Backend (Port 5000)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/search?q=query&category=Electronics&minPrice=10&maxPrice=500&available=true` | Search and filter products |
| GET | `/api/products` | Get all products |
| GET | `/api/products/:id` | Get product by ID |
| POST | `/api/products` | Add new product |
| PUT | `/api/products/:id` | Update product |
| DELETE | `/api/products/:id` | Delete product |
| GET | `/api/categories` | Get all categories |
| GET | `/api/stats` | Get store statistics |
| GET | `/health` | Health check |

## 🎓 Learning Outcomes

### Why Express is Required (Even Without Database)

1. **Physical Separation**: React (browser) cannot access Node.js memory directly
2. **Persistence**: Express keeps Singleton alive across user sessions
3. **Shared State**: User A's changes visible to User B (single memory space)
4. **Efficiency**: Server filters 10,000 products → sends 5 results (not all data to browser)

### Thread Safety in Node.js

- **Single-threaded event loop**: No race conditions for CPU-bound tasks
- **No locks required**: Unlike Java (`synchronized`) or C# (`Mutex`)
- **Implicit safety**: Map and Trie operations are atomic

### Performance Benefits

**Without Trie** (Linear Search):
```
Search "App" in 10,000 products:
Time: O(n × m) = 10,000 × 10 = 100,000 operations
```

**With Trie**:
```
Search "App" in 10,000 products:
Time: O(m) = 3 operations (A → p → p)
```

**Result**: ~33,000x faster for this scenario!

## 🛠️ Technologies Used

**Backend**:
- Node.js
- Express.js
- CORS middleware

**Frontend**:
- React 18
- Axios (HTTP client)
- CSS3 (Flexbox/Grid)

**Design Patterns**:
- Singleton (Backend)
- Observer (Frontend)
- Trie (Data Structure)

## 📝 Assignment Notes

This project demonstrates:

1. ✅ **Singleton**: One `InventoryStore` instance shared by all users
2. ✅ **Trie**: Efficient O(m) prefix search (better than O(n) array search)
3. ✅ **Observer**: React state → useEffect → API call (reactive updates)
4. ✅ **Debounce**: Professional implementation preventing API spam
5. ✅ **Thread-Safe**: Node.js event loop (no manual locking needed)
6. ✅ **Session-Based**: Data persists while server runs (no DB)

## 🚀 Future Enhancements

- Add Redis for persistent storage
- Implement WebSocket for real-time updates
- Add pagination for large datasets
- Include fuzzy search (Levenshtein distance)
- Add unit tests (Jest/Mocha)

## 📄 License

MIT License - Free for educational use

---

**Built with 💡 for Academic Demonstration**

*Connecting Theory (Singleton, Observer, Trie) with Practice (Express + React)*
