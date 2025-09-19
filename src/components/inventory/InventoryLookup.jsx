import React, { useState, useEffect } from 'react';
import { Search, Package, MapPin, AlertTriangle, Eye, Plus } from 'lucide-react';

const InventoryLookup = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [selectedLocation, setSelectedLocation] = useState('all');
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    fetchLocations();
    // Get user from auth context or localStorage
    const userData = JSON.parse(localStorage.getItem('user') || '{}');
    setUser(userData);
  }, []);

  const fetchLocations = async () => {
    try {
      const response = await fetch('/api/locations', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      if (response.ok) {
        const data = await response.json();
        setLocations(data);
      }
    } catch (error) {
      console.error('Failed to fetch locations:', error);
    }
  };

  const handleSearch = async () => {
    if (!searchTerm.trim()) return;

    setLoading(true);
    try {
      let url = `/api/inventory/search/multi-location?search=${encodeURIComponent(searchTerm)}`;

      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setSearchResults(data);
      } else {
        console.error('Search failed');
        setSearchResults([]);
      }
    } catch (error) {
      console.error('Search error:', error);
      setSearchResults([]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const getLocationBadgeColor = (isHub) => {
    return isHub ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800';
  };

  const getStockStatusColor = (quantity) => {
    if (quantity <= 0) return 'text-red-600';
    if (quantity <= 10) return 'text-orange-600';
    return 'text-green-600';
  };

  const canRequestTransfer = (fromLocationId, toLocationId) => {
    if (!user) return false;

    // Admins can request any transfer
    if (user.role === 'admin') return true;

    // Managers can request from hub to their location, or from their location to any location
    if (user.role === 'manager') {
      return (fromLocationId === 1 && toLocationId === user.location_id) ||
             (fromLocationId === user.location_id);
    }

    // Employees can request from hub to their location
    return fromLocationId === 1 && toLocationId === user.location_id;
  };

  return (
    <div className="max-w-7xl mx-auto p-6">
      <div className="bg-white rounded-lg shadow-lg">
        <div className="p-6 border-b border-gray-200">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Inventory Lookup</h1>

          {/* Search Section */}
          <div className="flex gap-4 items-end">
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Search Items
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search by name, SKU, or description..."
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onKeyPress={handleKeyPress}
                />
              </div>
            </div>

            <button
              onClick={handleSearch}
              disabled={loading || !searchTerm.trim()}
              className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {loading ? (
                <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" />
              ) : (
                <Search className="h-4 w-4" />
              )}
              Search
            </button>
          </div>
        </div>

        {/* Results Section */}
        <div className="p-6">
          {loading && (
            <div className="text-center py-12">
              <div className="animate-spin h-8 w-8 border-2 border-blue-600 border-t-transparent rounded-full mx-auto mb-4" />
              <p className="text-gray-600">Searching inventory...</p>
            </div>
          )}

          {!loading && searchResults.length === 0 && searchTerm && (
            <div className="text-center py-12">
              <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">No items found matching your search.</p>
            </div>
          )}

          {!loading && searchResults.length > 0 && (
            <div className="space-y-6">
              <h2 className="text-lg font-semibold text-gray-900">
                Search Results ({searchResults.length} items)
              </h2>

              {searchResults.map((item, index) => (
                <div key={index} className="border border-gray-200 rounded-lg p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">{item.name}</h3>
                      <div className="flex items-center gap-4 text-sm text-gray-600 mt-1">
                        <span>SKU: {item.sku}</span>
                        <span>Category: {item.category}</span>
                        <span>Unit: {item.unit_of_measure}</span>
                        {item.sell_price && (
                          <span className="font-medium text-green-600">
                            ${parseFloat(item.sell_price).toFixed(2)}
                          </span>
                        )}
                      </div>
                      {item.description && (
                        <p className="text-gray-600 mt-2">{item.description}</p>
                      )}
                    </div>
                  </div>

                  {/* Location Availability */}
                  <div className="bg-gray-50 rounded-lg p-4">
                    <h4 className="text-sm font-medium text-gray-900 mb-3">
                      Availability Across Locations
                    </h4>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                      {item.locations.map((location) => (
                        <div
                          key={location.location_id}
                          className="bg-white rounded-md p-4 border border-gray-200"
                        >
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2">
                              <MapPin className="h-4 w-4 text-gray-400" />
                              <span className="font-medium text-gray-900">
                                {location.location_name}
                              </span>
                            </div>
                            <span
                              className={`px-2 py-1 text-xs font-medium rounded-full ${getLocationBadgeColor(location.is_hub)}`}
                            >
                              {location.is_hub ? 'Hub' : 'Store'}
                            </span>
                          </div>

                          <div className="space-y-1">
                            <div className="flex justify-between">
                              <span className="text-sm text-gray-600">On Hand:</span>
                              <span className={`text-sm font-medium ${getStockStatusColor(location.quantity_on_hand)}`}>
                                {parseFloat(location.quantity_on_hand).toFixed(1)}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-sm text-gray-600">Available:</span>
                              <span className={`text-sm font-medium ${getStockStatusColor(location.quantity_available)}`}>
                                {parseFloat(location.quantity_available).toFixed(1)}
                              </span>
                            </div>
                          </div>

                          {/* Action Buttons */}
                          <div className="flex gap-2 mt-3">
                            <button
                              className="flex-1 px-3 py-1 text-xs bg-gray-100 text-gray-700 rounded hover:bg-gray-200 flex items-center justify-center gap-1"
                              onClick={() => {
                                // View detailed inventory
                                window.open(`/inventory/${location.inventory_item_id}`, '_blank');
                              }}
                            >
                              <Eye className="h-3 w-3" />
                              View
                            </button>

                            {canRequestTransfer(location.location_id, user?.location_id) &&
                             location.quantity_available > 0 &&
                             location.location_id !== user?.location_id && (
                              <button
                                className="flex-1 px-3 py-1 text-xs bg-blue-100 text-blue-700 rounded hover:bg-blue-200 flex items-center justify-center gap-1"
                                onClick={() => {
                                  // Open transfer request modal
                                  const event = new CustomEvent('openTransferRequest', {
                                    detail: {
                                      fromLocationId: location.location_id,
                                      toLocationId: user.location_id,
                                      item: {
                                        inventory_item_id: location.inventory_item_id,
                                        name: item.name,
                                        sku: item.sku,
                                        available_quantity: location.quantity_available,
                                        unit_of_measure: item.unit_of_measure
                                      }
                                    }
                                  });
                                  window.dispatchEvent(event);
                                }}
                              >
                                <Plus className="h-3 w-3" />
                                Request
                              </button>
                            )}
                          </div>

                          {/* Low Stock Warning */}
                          {location.quantity_available <= 10 && location.quantity_available > 0 && (
                            <div className="flex items-center gap-1 mt-2 text-orange-600">
                              <AlertTriangle className="h-3 w-3" />
                              <span className="text-xs">Low Stock</span>
                            </div>
                          )}

                          {location.quantity_available <= 0 && (
                            <div className="flex items-center gap-1 mt-2 text-red-600">
                              <AlertTriangle className="h-3 w-3" />
                              <span className="text-xs">Out of Stock</span>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {!loading && !searchTerm && (
            <div className="text-center py-12">
              <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">Enter a search term to find inventory items across all locations.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default InventoryLookup;