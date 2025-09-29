import React, { useState, useEffect, useCallback } from 'react';
import './App.css';

const ProductAPI = {
  baseURL: 'https://fakestoreapi.com',
  
  async fetchProducts() {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          success: true,
          data: [
            { id: 1, name: "iPhone 13", category: "Phones", price: 999, brand: "Apple", rating: 4.5, inStock: true, image: "https://picsum.photos/200/200?random=1" },
            { id: 2, name: "Galaxy S21", category: "Phones", price: 799, brand: "Samsung", rating: 4.2, inStock: true, image: "https://picsum.photos/200/200?random=2" },
            { id: 3, name: "MacBook Pro", category: "Laptops", price: 1999, brand: "Apple", rating: 4.8, inStock: false, image: "https://picsum.photos/200/200?random=3" },
            { id: 4, name: "ThinkPad X1", category: "Laptops", price: 1299, brand: "Lenovo", rating: 4.1, inStock: true, image: "https://picsum.photos/200/200?random=4" },
            { id: 5, name: "AirPods", category: "Accessories", price: 199, brand: "Apple", rating: 4.7, inStock: true, image: "https://picsum.photos/200/200?random=5" },
            { id: 6, name: "Bose Headphones", category: "Accessories", price: 299, brand: "Bose", rating: 4.4, inStock: false, image: "https://picsum.photos/200/200?random=6" },
            { id: 7, name: "iPad Air", category: "Tablets", price: 599, brand: "Apple", rating: 4.6, inStock: true, image: "https://picsum.photos/200/200?random=7" },
            { id: 8, name: "Surface Pro", category: "Tablets", price: 899, brand: "Microsoft", rating: 4.3, inStock: true, image: "https://picsum.photos/200/200?random=8" },
          ]
        });
      }, 1000);
    });
  },

  async searchProducts(query) {
    // Simulate search API call
    return new Promise((resolve) => {
      setTimeout(() => {
        const mockData = [
          { id: 1, name: "iPhone 13", category: "Phones", price: 999, brand: "Apple", rating: 4.5, inStock: true },
          { id: 2, name: "Galaxy S21", category: "Phones", price: 799, brand: "Samsung", rating: 4.2, inStock: true },
        ].filter(product => 
          product.name.toLowerCase().includes(query.toLowerCase())
        );
        
        resolve({
          success: true,
          data: mockData
        });
      }, 500);
    });
  },

  async fetchFilters() {
    // Simulate filters API call
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          success: true,
          data: {
            categories: ["Phones", "Laptops", "Accessories", "Tablets"],
            brands: ["Apple", "Samsung", "Lenovo", "Bose", "Microsoft"],
            priceRanges: [
              { min: 0, max: 500, label: "$0 - $500" },
              { min: 501, max: 1000, label: "$501 - $1000" },
              { min: 1001, max: 2000, label: "$1001 - $2000" }
            ]
          }
        });
      }, 300);
    });
  },

  async addToFavorites(productId) {
    // Simulate adding to favorites API call
    return new Promise((resolve) => {
      setTimeout(() => {
        console.log(`Product ${productId} added to favorites`);
        resolve({ success: true, message: 'Added to favorites' });
      }, 200);
    });
  },

  async removeFromFavorites(productId) {
    // Simulate removing from favorites API call
    return new Promise((resolve) => {
      setTimeout(() => {
        console.log(`Product ${productId} removed from favorites`);
        resolve({ success: true, message: 'Removed from favorites' });
      }, 200);
    });
  }
};

function App() {
  const [products, setProducts] = useState([]);
  const [filters, setFilters] = useState({
    category: "",
    priceRange: [0, 2000],
    brand: "",
    rating: 0,
    inStock: false,
    searchQuery: "",
  });
  const [sortBy, setSortBy] = useState("name");
  const [favorites, setFavorites] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [apiFilters, setApiFilters] = useState({
    categories: ["Phones", "Laptops", "Accessories"],
    brands: ["Apple", "Samsung", "Lenovo", "Bose"],
    priceRanges: [
      { min: 0, max: 500, label: "$0 - $500" },
      { min: 501, max: 1000, label: "$501 - $1000" },
      { min: 1001, max: 2000, label: "$1001 - $2000" }
    ]
  });

  // Load products and filters on component mount
  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Fetch products and filters in parallel
      const [productsResponse, filtersResponse] = await Promise.all([
        ProductAPI.fetchProducts(),
        ProductAPI.fetchFilters()
      ]);

      if (productsResponse.success) {
        setProducts(productsResponse.data);
      }

      if (filtersResponse.success) {
        setApiFilters(filtersResponse.data);
      }
    } catch (err) {
      setError('Failed to load products. Please try again later.');
      console.error('Error loading data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFilters((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : name === "priceRange" ? value.split(",").map(Number) : value,
    }));
  };

  const handleSearch = useCallback(async (query) => {
    if (query.length > 2) {
      try {
        setLoading(true);
        const response = await ProductAPI.searchProducts(query);
        if (response.success) {
          setProducts(response.data);
        }
      } catch (err) {
        setError('Search failed. Please try again.');
        console.error('Search error:', err);
      } finally {
        setLoading(false);
      }
    } else if (query.length === 0) {
      // Reset to all products when search is cleared
      loadInitialData();
    }
  }, []);

  const toggleFavorite = async (productId) => {
    try {
      if (favorites.has(productId)) {
        await ProductAPI.removeFromFavorites(productId);
        setFavorites(prev => {
          const newFavorites = new Set(prev);
          newFavorites.delete(productId);
          return newFavorites;
        });
      } else {
        await ProductAPI.addToFavorites(productId);
        setFavorites(prev => {
          const newFavorites = new Set(prev);
          newFavorites.add(productId);
          return newFavorites;
        });
      }
    } catch (err) {
      setError('Failed to update favorites. Please try again.');
      console.error('Favorite error:', err);
    }
  };

  const filteredProducts = products.filter((product) => {
    const matchCategory = filters.category ? product.category === filters.category : true;
    const matchBrand = filters.brand ? product.brand === filters.brand : true;
    const matchRating = product.rating >= filters.rating;
    const matchPrice = product.price >= filters.priceRange[0] && product.price <= filters.priceRange[1];
    const matchStock = filters.inStock ? product.inStock : true;
    const matchSearch = filters.searchQuery 
      ? product.name.toLowerCase().includes(filters.searchQuery.toLowerCase()) 
      : true;

    return matchCategory && matchBrand && matchRating && matchPrice && matchStock && matchSearch;
  });

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    switch (sortBy) {
      case "price-low":
        return a.price - b.price;
      case "price-high":
        return b.price - a.price;
      case "rating":
        return b.rating - a.rating;
      case "name":
      default:
        return a.name.localeCompare(b.name);
    }
  });

  // Debounced search
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (filters.searchQuery) {
        handleSearch(filters.searchQuery);
      }
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [filters.searchQuery, handleSearch]);

  if (error) {
    return (
      <div className="app-container">
        <div className="error-state">
          <h2>⚠️ Something went wrong</h2>
          <p>{error}</p>
          <button onClick={loadInitialData} className="retry-button">
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="app-container">
      <div className="app-header">
        <h1 className="app-title">Product Catalog</h1>
        <button onClick={loadInitialData} className="refresh-button" disabled={loading}>
          🔄 Refresh
        </button>
      </div>

      {loading && <div className="loading-bar"></div>}

      <div className="search-container">
        <input
          type="text"
          placeholder="Search products... (min 3 characters)"
          name="searchQuery"
          value={filters.searchQuery}
          onChange={handleFilterChange}
          className="search-input"
          disabled={loading}
        />
        {filters.searchQuery && (
          <button 
            onClick={() => setFilters(prev => ({ ...prev, searchQuery: "" }))}
            className="clear-search"
          >
            ✕
          </button>
        )}
      </div>

      <div className="filters-container">
        <FilterSelect
          label="Category"
          name="category"
          options={["All", ...apiFilters.categories]}
          value={filters.category}
          onChange={handleFilterChange}
          disabled={loading}
        />
        <FilterSelect
          label="Brand"
          name="brand"
          options={["All", ...apiFilters.brands]}
          value={filters.brand}
          onChange={handleFilterChange}
          disabled={loading}
        />
        <FilterSelect
          label="Min Rating"
          name="rating"
          options={[
            { value: 0, label: "All" },
            { value: 4, label: "4+" },
            { value: 4.5, label: "4.5+" },
            { value: 5, label: "5+" }
          ]}
          value={filters.rating}
          onChange={(e) => setFilters(prev => ({ ...prev, rating: Number(e.target.value) }))}
          isComplexOptions
          disabled={loading}
        />
        <FilterSelect
          label="Price Range"
          name="priceRange"
          options={[
            { label: "All", value: [0, 2000] },
            ...apiFilters.priceRanges.map(range => ({
              label: range.label,
              value: [range.min, range.max]
            }))
          ]}
          value={filters.priceRange}
          onChange={handleFilterChange}
          isComplexOptions
          disabled={loading}
        />
        <FilterSelect
          label="Sort By"
          name="sortBy"
          options={[
            { label: "Name", value: "name" },
            { label: "Price: Low to High", value: "price-low" },
            { label: "Price: High to Low", value: "price-high" },
            { label: "Rating", value: "rating" },
          ]}
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          isComplexOptions
          disabled={loading}
        />
        
        <label className="checkbox-label">
          <input
            type="checkbox"
            name="inStock"
            checked={filters.inStock}
            onChange={handleFilterChange}
            disabled={loading}
          />
          In Stock Only
        </label>
      </div>

      <div className="results-info">
        {loading ? (
          <span>Loading products...</span>
        ) : (
          <span>Showing {sortedProducts.length} of {products.length} products</span>
        )}
        {favorites.size > 0 && (
          <span className="favorites-counter">
            ❤️ {favorites.size} product{favorites.size !== 1 ? 's' : ''} in favorites
          </span>
        )}
      </div>

      <div className="products-grid">
        {loading && sortedProducts.length === 0 ? (
          Array.from({ length: 6 }).map((_, index) => (
            <ProductCardSkeleton key={index} />
          ))
        ) : sortedProducts.length === 0 ? (
          <div className="empty-state">
            <h3>No products found</h3>
            <p>Try adjusting your filters or search terms</p>
            <button onClick={() => setFilters({
              category: "",
              priceRange: [0, 2000],
              brand: "",
              rating: 0,
              inStock: false,
              searchQuery: "",
            })} className="clear-filters-button">
              Clear All Filters
            </button>
          </div>
        ) : (
          sortedProducts.map((product) => (
            <ProductCard 
              key={product.id} 
              product={product} 
              isFavorite={favorites.has(product.id)}
              onToggleFavorite={() => toggleFavorite(product.id)}
              loading={loading}
            />
          ))
        )}
      </div>
    </div>
  );
}

function ProductCard({ product, isFavorite, onToggleFavorite, loading }) {
  return (
    <div className={`product-card ${loading ? 'loading' : ''}`}>
      <div className="product-image">
        <img src={product.image} alt={product.name} />
      </div>
      
      <button
        onClick={(e) => {
          e.stopPropagation();
          onToggleFavorite();
        }}
        className={`favorite-btn ${isFavorite ? 'favorited' : ''}`}
        disabled={loading}
      >
        {isFavorite ? "❤️" : "🤍"}
      </button>

      <h3>{product.name}</h3>
      <p><strong>Category:</strong> {product.category}</p>
      <p><strong>Brand:</strong> {product.brand}</p>
      <p><strong>Price:</strong> ${product.price}</p>
      <p><strong>Rating:</strong> {product.rating} ⭐</p>
      <p className={product.inStock ? "in-stock" : "out-of-stock"}>
        {product.inStock ? "✓ In Stock" : "✗ Out of Stock"}
      </p>
    </div>
  );
}

function ProductCardSkeleton() {
  return (
    <div className="product-card skeleton">
      <div className="product-image skeleton-image"></div>
      <div className="skeleton-line skeleton-title"></div>
      <div className="skeleton-line"></div>
      <div className="skeleton-line"></div>
      <div className="skeleton-line"></div>
      <div className="skeleton-line"></div>
    </div>
  );
}

function FilterSelect({ label, name, options, value, onChange, isComplexOptions = false, disabled }) {
  return (
    <label className="filter-label">
      <span>{label}</span>
      <select
        name={name}
        value={isComplexOptions ? JSON.stringify(value) : value}
        onChange={(e) => {
          if (isComplexOptions) {
            const val = JSON.parse(e.target.value);
            onChange({ target: { name, value: val } });
          } else {
            onChange(e);
          }
        }}
        className="filter-select"
        disabled={disabled}
      >
        {isComplexOptions ? (
          options.map((option) => (
            <option key={JSON.stringify(option.value)} value={JSON.stringify(option.value)}>
              {option.label}
            </option>
          ))
        ) : (
          options.map((opt) => (
            <option key={opt} value={opt === "All" ? "" : opt}>
              {opt}
            </option>
          ))
        )}
      </select>
    </label>
  );
}

export default App;