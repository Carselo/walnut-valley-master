import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../../contexts/CartContext';
import { useInventory } from '../../contexts/InventoryContext';
import {
  MapPin,
  Clock,
  Truck,
  Store,
  Plus,
  Minus,
  ShoppingCart,
  Star,
  Info,
  Phone
} from 'lucide-react';

const OrderOnlinePage = () => {
  const [selectedLocation, setSelectedLocation] = useState('');
  const [deliveryMethod, setDeliveryMethod] = useState('pickup');
  const [customerZip, setCustomerZip] = useState('');
  const [quantities, setQuantities] = useState({});
  const { addItem, getItemCount, getTotalItems } = useCart();
  const { products, loading } = useInventory();

  const locations = [
    {
      id: 'el-dorado',
      name: 'El Dorado (Main Location)',
      address: '123 Main Street, El Dorado, KS 67042',
      phone: '(620) 321-4567',
      hours: {
        weekdays: '8:00 AM - 6:00 PM',
        saturday: '8:00 AM - 4:00 PM',
        sunday: 'Closed'
      },
      services: ['Pickup', 'Delivery', 'Custom Processing'],
      deliveryRadius: '25 miles',
      specialties: ['Custom cuts', 'Bulk orders', 'Processing']
    },
    {
      id: 'winfield',
      name: 'Winfield Retail Store',
      address: '456 Oak Avenue, Winfield, KS 67156',
      phone: '(620) 221-3456',
      hours: {
        weekdays: '9:00 AM - 7:00 PM',
        saturday: '9:00 AM - 5:00 PM',
        sunday: '12:00 PM - 4:00 PM'
      },
      services: ['Pickup', 'Local Delivery'],
      deliveryRadius: '15 miles',
      specialties: ['Ready-to-cook', 'Family packs']
    },
    {
      id: 'arkansas-city',
      name: 'Arkansas City Outpost',
      address: '789 Summit Street, Arkansas City, KS 67005',
      phone: '(620) 442-5678',
      hours: {
        weekdays: '10:00 AM - 6:00 PM',
        saturday: '10:00 AM - 3:00 PM',
        sunday: 'Closed'
      },
      services: ['Pickup Only'],
      deliveryRadius: 'N/A',
      specialties: ['Pre-orders', 'Weekly specials']
    },
    {
      id: 'wichita',
      name: 'Wichita Farmers Market',
      address: 'Century II, 225 W Douglas Ave, Wichita, KS 67202',
      phone: '(316) 268-4567',
      hours: {
        weekdays: 'Closed',
        saturday: '8:00 AM - 2:00 PM (Market Days)',
        sunday: 'Closed'
      },
      services: ['Pickup Only'],
      deliveryRadius: 'N/A',
      specialties: ['Market specials', 'Sample tastings']
    }
  ];

  const deliveryZones = {
    'el-dorado': ['67042', '67025', '67018', '67056', '67133'],
    'winfield': ['67156', '67124', '67102', '67140'],
    'arkansas-city': ['67005', '67101'],
    'wichita': ['67202', '67203', '67204', '67205', '67206', '67207', '67208', '67209', '67210', '67211', '67212', '67213', '67214', '67215', '67216', '67217', '67218', '67219', '67220', '67223', '67226', '67228', '67235']
  };

  // Mock featured products for ordering
  const featuredProducts = [
    {
      id: 1,
      name: "Ground Beef 85/15",
      price: 6.99,
      unit: "lb",
      description: "Fresh ground beef, perfect for everyday cooking",
      category: "beef",
      inStock: true,
      popular: true
    },
    {
      id: 2,
      name: "Ribeye Steaks",
      price: 24.99,
      unit: "lb",
      description: "Premium ribeye steaks, hand-cut daily",
      category: "beef",
      inStock: true,
      popular: true
    },
    {
      id: 3,
      name: "Italian Sausage",
      price: 8.99,
      unit: "lb",
      description: "House-made Italian sausage with herbs",
      category: "sausage",
      inStock: true,
      popular: true
    },
    {
      id: 4,
      name: "Thick-Cut Bacon",
      price: 9.99,
      unit: "lb",
      description: "Hickory-smoked, thick-cut bacon",
      category: "pork",
      inStock: true,
      popular: true
    },
    {
      id: 5,
      name: "Whole Chicken",
      price: 3.99,
      unit: "lb",
      description: "Fresh, locally-raised whole chickens",
      category: "poultry",
      inStock: true,
      popular: false
    },
    {
      id: 6,
      name: "Pork Chops",
      price: 7.99,
      unit: "lb",
      description: "Thick-cut pork chops, bone-in",
      category: "pork",
      inStock: true,
      popular: false
    }
  ];

  const checkDeliveryAvailability = (zip, locationId) => {
    return deliveryZones[locationId]?.includes(zip) || false;
  };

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

  const getSelectedLocationData = () => {
    return locations.find(loc => loc.id === selectedLocation);
  };

  const isDeliveryAvailable = () => {
    if (!selectedLocation || !customerZip) return false;
    return checkDeliveryAvailability(customerZip, selectedLocation);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Order Online
          </h1>
          <p className="text-xl text-gray-600">
            Fresh Kansas meats delivered to your door or ready for pickup
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Location Selection */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
          <h2 className="text-2xl font-semibold text-gray-900 mb-6">
            1. Choose Your Location
          </h2>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {locations.map((location) => (
              <div
                key={location.id}
                className={`border-2 rounded-lg p-4 cursor-pointer transition-colors ${
                  selectedLocation === location.id
                    ? 'border-red-500 bg-red-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
                onClick={() => setSelectedLocation(location.id)}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                      {location.name}
                    </h3>
                    <div className="space-y-2 text-sm text-gray-600">
                      <div className="flex items-center">
                        <MapPin className="h-4 w-4 mr-2" />
                        <span>{location.address}</span>
                      </div>
                      <div className="flex items-center">
                        <Phone className="h-4 w-4 mr-2" />
                        <span>{location.phone}</span>
                      </div>
                      <div className="flex items-center">
                        <Clock className="h-4 w-4 mr-2" />
                        <div>
                          <div>Mon-Fri: {location.hours.weekdays}</div>
                          <div>Sat: {location.hours.saturday}</div>
                          <div>Sun: {location.hours.sunday}</div>
                        </div>
                      </div>
                    </div>
                    <div className="mt-3">
                      <div className="flex flex-wrap gap-2">
                        {location.services.map((service) => (
                          <span
                            key={service}
                            className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full"
                          >
                            {service}
                          </span>
                        ))}
                      </div>
                      <div className="mt-2 text-xs text-gray-500">
                        Specialties: {location.specialties.join(', ')}
                      </div>
                    </div>
                  </div>
                  <div className={`w-4 h-4 rounded-full border-2 ${
                    selectedLocation === location.id
                      ? 'bg-red-500 border-red-500'
                      : 'border-gray-300'
                  }`}></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Delivery Method */}
        {selectedLocation && (
          <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-6">
              2. Choose Delivery Method
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Pickup Option */}
              <div
                className={`border-2 rounded-lg p-4 cursor-pointer transition-colors ${
                  deliveryMethod === 'pickup'
                    ? 'border-red-500 bg-red-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
                onClick={() => setDeliveryMethod('pickup')}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center">
                    <Store className="h-6 w-6 text-red-600 mr-3" />
                    <h3 className="text-lg font-semibold text-gray-900">Store Pickup</h3>
                  </div>
                  <div className={`w-4 h-4 rounded-full border-2 ${
                    deliveryMethod === 'pickup'
                      ? 'bg-red-500 border-red-500'
                      : 'border-gray-300'
                  }`}></div>
                </div>
                <p className="text-gray-600 text-sm mb-2">
                  Pick up your order at the selected location
                </p>
                <p className="text-green-600 font-semibold text-sm">FREE</p>
              </div>

              {/* Delivery Option */}
              <div
                className={`border-2 rounded-lg p-4 cursor-pointer transition-colors ${
                  deliveryMethod === 'delivery'
                    ? 'border-red-500 bg-red-50'
                    : 'border-gray-200 hover:border-gray-300'
                } ${!getSelectedLocationData()?.services.includes('Delivery') ? 'opacity-50 cursor-not-allowed' : ''}`}
                onClick={() => {
                  if (getSelectedLocationData()?.services.includes('Delivery')) {
                    setDeliveryMethod('delivery');
                  }
                }}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center">
                    <Truck className="h-6 w-6 text-red-600 mr-3" />
                    <h3 className="text-lg font-semibold text-gray-900">Home Delivery</h3>
                  </div>
                  <div className={`w-4 h-4 rounded-full border-2 ${
                    deliveryMethod === 'delivery'
                      ? 'bg-red-500 border-red-500'
                      : 'border-gray-300'
                  }`}></div>
                </div>
                <p className="text-gray-600 text-sm mb-2">
                  Delivered fresh to your door
                </p>
                {getSelectedLocationData()?.services.includes('Delivery') ? (
                  <p className="text-red-600 font-semibold text-sm">$5.99 delivery fee</p>
                ) : (
                  <p className="text-gray-500 text-sm">Not available at this location</p>
                )}
              </div>
            </div>

            {/* ZIP Code Check for Delivery */}
            {deliveryMethod === 'delivery' && getSelectedLocationData()?.services.includes('Delivery') && (
              <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Enter your ZIP code to check delivery availability:
                </label>
                <div className="flex gap-3">
                  <input
                    type="text"
                    value={customerZip}
                    onChange={(e) => setCustomerZip(e.target.value)}
                    placeholder="67156"
                    className="px-3 py-2 border border-gray-300 rounded-md focus:ring-red-500 focus:border-red-500"
                    maxLength={5}
                  />
                  {customerZip && (
                    <div className="flex items-center">
                      {isDeliveryAvailable() ? (
                        <span className="text-green-600 font-medium">✓ Delivery Available</span>
                      ) : (
                        <span className="text-red-600 font-medium">✗ Outside Delivery Area</span>
                      )}
                    </div>
                  )}
                </div>
                <p className="text-sm text-gray-500 mt-2">
                  Delivery radius: {getSelectedLocationData()?.deliveryRadius}
                </p>
              </div>
            )}
          </div>
        )}

        {/* Product Selection */}
        {selectedLocation && (deliveryMethod === 'pickup' || (deliveryMethod === 'delivery' && isDeliveryAvailable())) && (
          <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-6">
              3. Add Products to Cart
            </h2>

            {/* Popular Products */}
            <div className="mb-8">
              <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                <Star className="h-5 w-5 text-yellow-500 mr-2" />
                Popular Items
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {featuredProducts.filter(p => p.popular).map((product) => {
                  const cartQuantity = getItemCount(product.id);
                  const selectedQuantity = quantities[product.id] || 1;

                  return (
                    <div key={product.id} className="border border-gray-200 rounded-lg p-4">
                      <h4 className="font-semibold text-gray-900 mb-2">{product.name}</h4>
                      <p className="text-gray-600 text-sm mb-3">{product.description}</p>
                      <div className="text-lg font-bold text-red-800 mb-3">
                        ${product.price.toFixed(2)}/{product.unit}
                      </div>

                      <div className="flex items-center justify-between mb-3">
                        <span className="text-sm font-medium text-gray-700">Qty:</span>
                        <div className="flex items-center border border-gray-300 rounded-md">
                          <button
                            onClick={() => handleQuantityChange(product.id, -1)}
                            className="p-1 hover:bg-gray-100 transition-colors"
                            disabled={selectedQuantity <= 1}
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="px-2 py-1 min-w-[2rem] text-center text-sm">
                            {selectedQuantity}
                          </span>
                          <button
                            onClick={() => handleQuantityChange(product.id, 1)}
                            className="p-1 hover:bg-gray-100 transition-colors"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                      </div>

                      <button
                        onClick={() => handleAddToCart(product)}
                        className="w-full bg-red-800 text-white py-2 px-3 rounded-md text-sm font-medium hover:bg-red-900 transition-colors flex items-center justify-center"
                      >
                        <ShoppingCart className="h-4 w-4 mr-2" />
                        Add to Cart
                        {cartQuantity > 0 && (
                          <span className="ml-2 bg-red-600 text-white text-xs rounded-full px-2 py-1">
                            {cartQuantity}
                          </span>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* All Products */}
            <div className="mb-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-800">All Products</h3>
                <Link
                  to="/products"
                  className="text-red-600 hover:text-red-800 font-medium text-sm"
                >
                  View Full Catalog →
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {featuredProducts.map((product) => {
                  const cartQuantity = getItemCount(product.id);
                  const selectedQuantity = quantities[product.id] || 1;

                  return (
                    <div key={product.id} className="border border-gray-200 rounded-lg p-3">
                      <h4 className="font-medium text-gray-900 mb-1 text-sm">{product.name}</h4>
                      <div className="text-sm font-bold text-red-800 mb-2">
                        ${product.price.toFixed(2)}/{product.unit}
                      </div>

                      <div className="flex items-center gap-2 mb-2">
                        <div className="flex items-center border border-gray-300 rounded">
                          <button
                            onClick={() => handleQuantityChange(product.id, -1)}
                            className="p-1 hover:bg-gray-100 transition-colors"
                            disabled={selectedQuantity <= 1}
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="px-2 text-xs">{selectedQuantity}</span>
                          <button
                            onClick={() => handleQuantityChange(product.id, 1)}
                            className="p-1 hover:bg-gray-100 transition-colors"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                        <button
                          onClick={() => handleAddToCart(product)}
                          className="flex-1 bg-red-800 text-white py-1 px-2 rounded text-xs hover:bg-red-900 transition-colors"
                        >
                          Add {cartQuantity > 0 && `(${cartQuantity})`}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Cart Summary and Checkout */}
            {getTotalItems() > 0 && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 mt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-gray-900">
                      Cart: {getTotalItems()} items
                    </h3>
                    <p className="text-sm text-gray-600">
                      {deliveryMethod === 'pickup' ? 'Ready for pickup' : 'Ready for delivery'} at {getSelectedLocationData()?.name}
                    </p>
                  </div>
                  <Link
                    to="/checkout"
                    className="bg-red-800 text-white px-6 py-3 rounded-lg font-semibold hover:bg-red-900 transition-colors"
                  >
                    Proceed to Checkout
                  </Link>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Information Section */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
          <div className="flex items-start">
            <Info className="h-5 w-5 text-blue-600 mr-3 mt-0.5 flex-shrink-0" />
            <div>
              <h3 className="font-semibold text-blue-900 mb-2">Order Information</h3>
              <ul className="text-sm text-blue-800 space-y-1">
                <li>• All orders are cut fresh to order (allow 2-4 hours for processing)</li>
                <li>• Minimum order for delivery: $25.00</li>
                <li>• Same-day delivery available for orders placed before 2:00 PM</li>
                <li>• Special cuts and custom orders available - call ahead</li>
                <li>• All prices subject to change based on market conditions</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderOnlinePage;