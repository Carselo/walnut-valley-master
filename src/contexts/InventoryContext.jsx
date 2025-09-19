import React, { createContext, useContext, useState, useEffect } from 'react';
import { inventoryService } from '../services/inventoryService';

const InventoryContext = createContext();

export const useInventory = () => {
  const context = useContext(InventoryContext);
  if (!context) {
    throw new Error('useInventory must be used within an InventoryProvider');
  }
  return context;
};

export const InventoryProvider = ({ children }) => {
  const [locations, setLocations] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [products, setProducts] = useState([]);
  const [transfers, setTransfers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Load initial data
  useEffect(() => {
    loadLocations();
    loadProducts();
  }, []);

  const loadLocations = async () => {
    try {
      const response = await inventoryService.getLocations();
      setLocations(response.data);
    } catch (error) {
      console.error('Failed to load locations:', error);
    }
  };

  const loadProducts = async () => {
    setLoading(true);
    setError(null);
    try {
      // Try to load from service first, fallback to mock data if service unavailable
      try {
        const response = await inventoryService.getProducts();
        setProducts(response.data);
      } catch (serviceError) {
        console.log('Service unavailable, using mock data');
        // Mock product data for development/demo
        const mockProducts = [
          {
            id: 1,
            name: "Premium Ribeye Steaks",
            category: "beef",
            price: 24.99,
            unit: "lb",
            description: "Hand-cut, premium marbled ribeye steaks from local Kansas beef. Perfect for grilling.",
            inStock: true,
            stockLevel: 45,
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
            inStock: true,
            stockLevel: 120,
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
            inStock: true,
            stockLevel: 30,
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
            inStock: true,
            stockLevel: 25,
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
            inStock: true,
            stockLevel: 50,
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
            inStock: true,
            stockLevel: 35,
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
            inStock: true,
            stockLevel: 20,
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
            inStock: true,
            stockLevel: 28,
            weight: "14-18 oz cuts",
            origin: "Cowley County, KS",
            features: ["Hand-cut", "Aged 21 days", "Premium quality"]
          }
        ];
        setProducts(mockProducts);
      }
    } catch (error) {
      console.error('Failed to load products:', error);
      setError('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  const loadInventory = async (locationId = null) => {
    setLoading(true);
    try {
      const response = await inventoryService.getInventory(locationId);
      setInventory(response.data);
    } catch (error) {
      console.error('Failed to load inventory:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadTransfers = async () => {
    setLoading(true);
    try {
      const response = await inventoryService.getTransfers();
      setTransfers(response.data);
    } catch (error) {
      console.error('Failed to load transfers:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateInventory = async (itemId, updates) => {
    try {
      const response = await inventoryService.updateInventory(itemId, updates);

      // Update local state
      setInventory(prev =>
        prev.map(item =>
          item.id === itemId ? { ...item, ...updates } : item
        )
      );

      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || 'Update failed'
      };
    }
  };

  const createTransfer = async (transferData) => {
    try {
      const response = await inventoryService.createTransfer(transferData);

      // Reload transfers to get updated list
      await loadTransfers();

      // Update inventory if needed
      await loadInventory();

      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || 'Transfer creation failed'
      };
    }
  };

  const searchInventory = async (query, locationId = null) => {
    try {
      const response = await inventoryService.searchInventory(query, locationId);
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || 'Search failed'
      };
    }
  };

  const value = {
    locations,
    inventory,
    products,
    transfers,
    loading,
    error,
    loadInventory,
    loadProducts,
    loadTransfers,
    updateInventory,
    createTransfer,
    searchInventory,
    refreshLocations: loadLocations
  };

  return (
    <InventoryContext.Provider value={value}>
      {children}
    </InventoryContext.Provider>
  );
};