import React, { useState, useEffect } from 'react';
import { useCart } from '../../contexts/CartContext';
import { useInventory } from '../../contexts/InventoryContext';
import { useSEO } from '../../contexts/SEOContext';
import {
  Filter,
  Search,
  ShoppingCart,
  Star,
  MapPin,
  Clock,
  Plus,
  Minus
} from 'lucide-react';

const ProductsPage = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState('name');
  const [quantities, setQuantities] = useState({});
  const { addItem, getItemCount } = useCart();
  const { products, loading, error } = useInventory();
  const { updateSEO, updateBreadcrumbSchema } = useSEO();

  useEffect(() => {
    updateSEO({
      title: 'Premium Meat Products | Walnut Valley Meat Market Kansas',
      description: 'Shop premium beef, pork, chicken, and specialty meats from Kansas farms. Fresh cuts, custom processing, and expert butchery. Order online for pickup or delivery.',
      keywords: 'kansas beef, fresh pork, chicken, ribeye steaks, ground beef, bacon, sausage, meat products, butcher shop, el dorado',
      url: 'https://www.walnutvalleypacking.com/products',
      type: 'website'
    });

    updateBreadcrumbSchema([
      { name: 'Home', path: '/' },
      { name: 'Products', path: '/products' }
    ]);
  }, [updateSEO, updateBreadcrumbSchema]);

  // Mock product data until NCR integration is complete
  const mockProducts = [
    {
      id: 1,
      name: "Premium Ribeye Steaks",
      category: "beef",
      price: 24.99,
      unit: "lb",
      description: "Hand-cut, premium marbled ribeye steaks from local Kansas beef. Perfect for grilling.",
      image: "/images/products/ribeye.jpg",
      inStock: true,
      weight: "12-16 oz cuts",
      origin: "Butler County, KS",
      features: ["Grass-fed", "Locally sourced", "Hand-cut daily"]
    },
    {
      id: 2,
      name: "Ground Beef 85/15",
      category: "beef",
      price: 6.99,
      unit: "lb",
      description: "Fresh ground beef, never frozen. Perfect for burgers, meatloaf, and tacos.",
      image: "/images/products/ground-beef.jpg",
      inStock: true,
      weight: "1 lb packages",
      origin: "Cowley County, KS",
      features: ["Never frozen", "Daily ground", "85% lean"]
    },
    {
      id: 3,
      name: "Pork Tenderloin",
      category: "pork",
      price: 12.99,
      unit: "lb",
      description: "Tender, lean pork tenderloin from local farms. Excellent for roasting or grilling.",
      image: "/images/products/pork-tenderloin.jpg",
      inStock: true,
      weight: "1-2 lb pieces",
      origin: "Butler County, KS",
      features: ["Free-range", "Antibiotic-free", "Trim ready"]
    },
    {
      id: 4,
      name: "Italian Sausage",
      category: "sausage",
      price: 8.99,
      unit: "lb",
      description: "House-made Italian sausage with traditional herbs and spices. Available mild or spicy.",
      image: "/images/products/italian-sausage.jpg",
      inStock: true,
      weight: "Links or bulk",
      origin: "Made in-house",
      features: ["House-made", "Traditional recipe", "Natural casings"]
    },
    {
      id: 5,
      name: "Whole Chicken",
      category: "poultry",
      price: 3.99,
      unit: "lb",
      description: "Fresh, locally-raised whole chickens. Perfect for roasting or parts.",
      image: "/images/products/whole-chicken.jpg",
      inStock: true,
      weight: "3-5 lb birds",
      origin: "Sedgwick County, KS",
      features: ["Free-range", "Locally raised", "Air-chilled"]
    },
    {
      id: 6,
      name: "Bacon - Thick Cut",
      category: "pork",
      price: 9.99,
      unit: "lb",
      description: "Thick-cut, hickory-smoked bacon from local pork. No preservatives added.",
      image: "/images/products/bacon.jpg",
      inStock: true,
      weight: "1 lb packages",
      origin: "Butler County, KS",
      features: ["Thick-cut", "Hickory-smoked", "No preservatives"]
    },
    {
      id: 7,
      name: "Bratwurst Variety Pack",
      category: "sausage",
      price: 11.99,
      unit: "pack",
      description: "Assorted bratwurst flavors including original, beer, and cheese varieties.",
      image: "/images/products/bratwurst.jpg",
      inStock: true,
      weight: "2 lb pack (8 links)",
      origin: "Made in-house",
      features: ["Variety pack", "Traditional German", "Natural casings"]
    },
    {
      id: 8,
      name: "T-Bone Steaks",
      category: "beef",
      price: 19.99,
      unit: "lb",
      description: "Classic T-bone steaks with both tenderloin and strip portions. Hand-cut to order.",
      image: "/images/products/tbone.jpg",
      inStock: true,
      weight: "14-18 oz cuts",
      origin: "Cowley County, KS",
      features: ["Hand-cut", "Aged 21 days", "Premium quality"]
    }
  ];

  const categories = [
    { id: 'all', name: 'All Products' },
    { id: 'beef', name: 'Beef' },
    { id: 'pork', name: 'Pork' },
    { id: 'poultry', name: 'Poultry' },
    { id: 'sausage', name: 'Sausages' }
  ];

  // Use mock data if no products from context
  const displayProducts = products?.length ? products : mockProducts;

  // Filter and sort products
  const filteredProducts = displayProducts
    .filter(product => {
      const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           product.description.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = selectedCategory === 'all' || product.category === selectedCategory;
      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'price-low':
          return a.price - b.price;
        case 'price-high':
          return b.price - a.price;
        case 'name':
        default:
          return a.name.localeCompare(b.name);
      }
    });

  const handleQuantityChange = (productId, change) => {
    setQuantities(prev => ({
      ...prev,
      [productId]: Math.max(0, (prev[productId] || 1) + change)
    }));
  };

  const handleAddToCart = (product) => {
    const quantity = quantities[product.id] || 1;
    addItem(product, quantity);
    setQuantities(prev => ({ ...prev, [product.id]: 1 }));
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Our Premium Products
          </h1>
          <p className="text-xl text-gray-600">
            Fresh, locally-sourced meats from Kansas farms. Cut to order daily.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filters and Search */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Search */}
            <div className="relative">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Search Products
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search products..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-red-500 focus:border-red-500"
                />
              </div>
            </div>

            {/* Category Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Category
              </label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-red-500 focus:border-red-500"
              >
                {categories.map(category => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Sort */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Sort By
              </label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-red-500 focus:border-red-500"
              >
                <option value="name">Name (A-Z)</option>
                <option value="price-low">Price (Low to High)</option>
                <option value="price-high">Price (High to Low)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Products Grid */}
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-red-800"></div>
            <p className="mt-2 text-gray-600">Loading products...</p>
          </div>
        ) : error ? (
          <div className="bg-red-50 border border-red-200 rounded-md p-4 mb-6">
            <p className="text-red-800">Error loading products: {error}</p>
          </div>
        ) : (
          <>
            <div className="mb-6 text-sm text-gray-600">
              Showing {filteredProducts.length} products
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredProducts.map((product) => {
                const cartQuantity = getItemCount(product.id);
                const selectedQuantity = quantities[product.id] || 1;

                return (
                  <div key={product.id} className="bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow">
                    {/* Product Image */}
                    <div className="aspect-w-16 aspect-h-12 bg-gray-200 rounded-t-lg overflow-hidden">
                      <img
                        src={product.image}
                        alt={product.name}
                        className="w-full h-48 object-cover"
                        onError={(e) => {
                          e.target.style.display = 'none';
                          e.target.nextSibling.style.display = 'flex';
                        }}
                      />
                      <div className="hidden w-full h-48 bg-gray-200 items-center justify-center">
                        <span className="text-gray-500 text-sm">{product.name}</span>
                      </div>
                    </div>

                    {/* Product Info */}
                    <div className="p-4">
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">
                        {product.name}
                      </h3>

                      <p className="text-gray-600 text-sm mb-3 line-clamp-2">
                        {product.description}
                      </p>

                      {/* Product Details */}
                      <div className="space-y-2 mb-4">
                        <div className="flex items-center text-sm text-gray-500">
                          <MapPin className="h-4 w-4 mr-1" />
                          <span>{product.origin}</span>
                        </div>
                        <div className="flex items-center text-sm text-gray-500">
                          <Clock className="h-4 w-4 mr-1" />
                          <span>{product.weight}</span>
                        </div>
                      </div>

                      {/* Features */}
                      <div className="flex flex-wrap gap-1 mb-4">
                        {product.features?.slice(0, 2).map((feature, index) => (
                          <span
                            key={index}
                            className="px-2 py-1 bg-red-50 text-red-700 text-xs rounded-full"
                          >
                            {feature}
                          </span>
                        ))}
                      </div>

                      {/* Price */}
                      <div className="text-xl font-bold text-red-800 mb-4">
                        ${product.price.toFixed(2)}/{product.unit}
                      </div>

                      {/* Quantity Selector */}
                      <div className="flex items-center justify-between mb-4">
                        <span className="text-sm font-medium text-gray-700">Quantity:</span>
                        <div className="flex items-center border border-gray-300 rounded-md">
                          <button
                            onClick={() => handleQuantityChange(product.id, -1)}
                            className="p-1 hover:bg-gray-100 transition-colors"
                            disabled={selectedQuantity <= 1}
                          >
                            <Minus className="h-4 w-4" />
                          </button>
                          <span className="px-3 py-1 min-w-[2rem] text-center">
                            {selectedQuantity}
                          </span>
                          <button
                            onClick={() => handleQuantityChange(product.id, 1)}
                            className="p-1 hover:bg-gray-100 transition-colors"
                          >
                            <Plus className="h-4 w-4" />
                          </button>
                        </div>
                      </div>

                      {/* Add to Cart Button */}
                      <button
                        onClick={() => handleAddToCart(product)}
                        disabled={!product.inStock}
                        className={`w-full py-2 px-4 rounded-md font-medium transition-colors flex items-center justify-center ${
                          product.inStock
                            ? 'bg-red-800 text-white hover:bg-red-900'
                            : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                        }`}
                      >
                        <ShoppingCart className="h-4 w-4 mr-2" />
                        {product.inStock ? 'Add to Cart' : 'Out of Stock'}
                        {cartQuantity > 0 && (
                          <span className="ml-2 bg-red-600 text-white text-xs rounded-full px-2 py-1">
                            {cartQuantity}
                          </span>
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {filteredProducts.length === 0 && !loading && (
          <div className="text-center py-12">
            <p className="text-gray-500">No products found matching your criteria.</p>
          </div>
        )}
      </div>

      {/* Quality Promise Section */}
      <section className="bg-red-800 text-white py-16 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold mb-4">Our Quality Promise</h2>
          <p className="text-xl mb-8 max-w-3xl mx-auto">
            Every product is carefully selected from local Kansas farms, processed with care,
            and cut fresh daily to ensure the highest quality for your family.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="text-2xl font-bold mb-2">USDA Inspected</div>
              <p>All our facilities meet the highest safety and quality standards.</p>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold mb-2">Local Sourcing</div>
              <p>Partnering with Kansas farmers for the freshest, highest-quality meats.</p>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold mb-2">Expert Butchers</div>
              <p>Three generations of butcher expertise in every cut.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default ProductsPage;