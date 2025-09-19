import React, { useState, useEffect } from 'react';
import { X, Plus, Minus, Package, MapPin, AlertTriangle } from 'lucide-react';

const TransferRequestModal = ({ isOpen, onClose, initialData = null }) => {
  const [formData, setFormData] = useState({
    from_location_id: initialData?.fromLocationId || '',
    to_location_id: initialData?.toLocationId || '',
    transfer_type: 'standard',
    notes: '',
    items: initialData?.item ? [{
      inventory_item_id: initialData.item.inventory_item_id,
      name: initialData.item.name,
      sku: initialData.item.sku,
      available_quantity: initialData.item.available_quantity,
      unit_of_measure: initialData.item.unit_of_measure,
      quantity_requested: 1
    }] : []
  });

  const [locations, setLocations] = useState([]);
  const [inventoryItems, setInventoryItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isOpen) {
      fetchLocations();
      if (initialData) {
        setFormData(prev => ({
          ...prev,
          from_location_id: initialData.fromLocationId || '',
          to_location_id: initialData.toLocationId || '',
          items: initialData.item ? [{
            inventory_item_id: initialData.item.inventory_item_id,
            name: initialData.item.name,
            sku: initialData.item.sku,
            available_quantity: initialData.item.available_quantity,
            unit_of_measure: initialData.item.unit_of_measure,
            quantity_requested: 1
          }] : []
        }));
      }
    }
  }, [isOpen, initialData]);

  useEffect(() => {
    if (formData.from_location_id) {
      fetchInventoryItems();
    }
  }, [formData.from_location_id]);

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

  const fetchInventoryItems = async () => {
    if (!formData.from_location_id) return;

    setLoading(true);
    try {
      const response = await fetch(`/api/inventory?location_id=${formData.from_location_id}&limit=1000`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      if (response.ok) {
        const data = await response.json();
        setInventoryItems(data.items || []);
      }
    } catch (error) {
      console.error('Failed to fetch inventory items:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));

    // Clear errors when user makes changes
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: null
      }));
    }
  };

  const handleAddItem = () => {
    setFormData(prev => ({
      ...prev,
      items: [...prev.items, {
        inventory_item_id: '',
        name: '',
        sku: '',
        available_quantity: 0,
        unit_of_measure: '',
        quantity_requested: 1
      }]
    }));
  };

  const handleRemoveItem = (index) => {
    setFormData(prev => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index)
    }));
  };

  const handleItemChange = (index, field, value) => {
    setFormData(prev => ({
      ...prev,
      items: prev.items.map((item, i) => {
        if (i === index) {
          if (field === 'inventory_item_id') {
            const selectedItem = inventoryItems.find(inv => inv.id == value);
            if (selectedItem) {
              return {
                ...item,
                inventory_item_id: value,
                name: selectedItem.name,
                sku: selectedItem.sku,
                available_quantity: selectedItem.quantity_available,
                unit_of_measure: selectedItem.unit_of_measure
              };
            }
          }
          return { ...item, [field]: value };
        }
        return item;
      })
    }));
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.from_location_id) {
      newErrors.from_location_id = 'Source location is required';
    }

    if (!formData.to_location_id) {
      newErrors.to_location_id = 'Destination location is required';
    }

    if (formData.from_location_id === formData.to_location_id) {
      newErrors.locations = 'Source and destination cannot be the same';
    }

    if (formData.items.length === 0) {
      newErrors.items = 'At least one item is required';
    }

    formData.items.forEach((item, index) => {
      if (!item.inventory_item_id) {
        newErrors[`item_${index}_id`] = 'Item selection is required';
      }

      if (!item.quantity_requested || item.quantity_requested <= 0) {
        newErrors[`item_${index}_quantity`] = 'Quantity must be greater than 0';
      }

      if (item.quantity_requested > item.available_quantity) {
        newErrors[`item_${index}_quantity`] = `Cannot exceed available quantity (${item.available_quantity})`;
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch('/api/transfers', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(formData)
      });

      if (response.ok) {
        const result = await response.json();
        onClose();

        // Show success message
        const event = new CustomEvent('showNotification', {
          detail: {
            type: 'success',
            message: `Transfer request ${result.transfer_number} created successfully`
          }
        });
        window.dispatchEvent(event);

        // Reset form
        setFormData({
          from_location_id: '',
          to_location_id: '',
          transfer_type: 'standard',
          notes: '',
          items: []
        });
      } else {
        const error = await response.json();
        setErrors({ submit: error.error || 'Failed to create transfer request' });
      }
    } catch (error) {
      console.error('Failed to submit transfer request:', error);
      setErrors({ submit: 'Network error occurred' });
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">Create Transfer Request</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-md"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Location Selection */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Source Location
              </label>
              <select
                value={formData.from_location_id}
                onChange={(e) => handleInputChange('from_location_id', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                required
              >
                <option value="">Select source location</option>
                {locations.map(location => (
                  <option key={location.id} value={location.id}>
                    {location.name} {location.is_hub ? '(Hub)' : ''}
                  </option>
                ))}
              </select>
              {errors.from_location_id && (
                <p className="mt-1 text-sm text-red-600">{errors.from_location_id}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Destination Location
              </label>
              <select
                value={formData.to_location_id}
                onChange={(e) => handleInputChange('to_location_id', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                required
              >
                <option value="">Select destination location</option>
                {locations.map(location => (
                  <option key={location.id} value={location.id}>
                    {location.name} {location.is_hub ? '(Hub)' : ''}
                  </option>
                ))}
              </select>
              {errors.to_location_id && (
                <p className="mt-1 text-sm text-red-600">{errors.to_location_id}</p>
              )}
            </div>
          </div>

          {errors.locations && (
            <p className="text-sm text-red-600">{errors.locations}</p>
          )}

          {/* Transfer Type */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Transfer Type
            </label>
            <select
              value={formData.transfer_type}
              onChange={(e) => handleInputChange('transfer_type', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="standard">Standard</option>
              <option value="emergency">Emergency</option>
              <option value="weekly_batch">Weekly Batch</option>
              <option value="monthly_batch">Monthly Batch</option>
            </select>
          </div>

          {/* Items Section */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-medium text-gray-900">Items to Transfer</h3>
              <button
                type="button"
                onClick={handleAddItem}
                disabled={!formData.from_location_id}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center gap-2"
              >
                <Plus className="h-4 w-4" />
                Add Item
              </button>
            </div>

            {loading && (
              <div className="text-center py-4">
                <div className="animate-spin h-6 w-6 border-2 border-blue-600 border-t-transparent rounded-full mx-auto mb-2" />
                <p className="text-gray-600">Loading inventory...</p>
              </div>
            )}

            {formData.items.length === 0 && !loading && (
              <div className="text-center py-8 border-2 border-dashed border-gray-300 rounded-lg">
                <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">No items added yet. Click "Add Item" to start.</p>
              </div>
            )}

            <div className="space-y-4">
              {formData.items.map((item, index) => (
                <div key={index} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-start justify-between mb-4">
                    <h4 className="font-medium text-gray-900">Item {index + 1}</h4>
                    {formData.items.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveItem(index)}
                        className="p-1 text-red-600 hover:bg-red-50 rounded"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Select Item
                      </label>
                      <select
                        value={item.inventory_item_id}
                        onChange={(e) => handleItemChange(index, 'inventory_item_id', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                        required
                      >
                        <option value="">Choose an item...</option>
                        {inventoryItems.map(invItem => (
                          <option key={invItem.id} value={invItem.id}>
                            {invItem.name} ({invItem.sku}) - Available: {invItem.quantity_available}
                          </option>
                        ))}
                      </select>
                      {errors[`item_${index}_id`] && (
                        <p className="mt-1 text-sm text-red-600">{errors[`item_${index}_id`]}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Quantity Requested
                      </label>
                      <div className="relative">
                        <input
                          type="number"
                          min="1"
                          max={item.available_quantity}
                          step="0.1"
                          value={item.quantity_requested}
                          onChange={(e) => handleItemChange(index, 'quantity_requested', parseFloat(e.target.value) || 0)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                          required
                        />
                        {item.unit_of_measure && (
                          <span className="absolute right-3 top-2 text-sm text-gray-500">
                            {item.unit_of_measure}
                          </span>
                        )}
                      </div>
                      {errors[`item_${index}_quantity`] && (
                        <p className="mt-1 text-sm text-red-600">{errors[`item_${index}_quantity`]}</p>
                      )}
                    </div>
                  </div>

                  {item.inventory_item_id && (
                    <div className="mt-3 p-3 bg-gray-50 rounded-md">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Available Stock:</span>
                        <span className={`font-medium ${item.available_quantity <= 10 ? 'text-orange-600' : 'text-green-600'}`}>
                          {item.available_quantity} {item.unit_of_measure}
                        </span>
                      </div>
                      {item.available_quantity <= 10 && (
                        <div className="flex items-center gap-1 mt-2 text-orange-600">
                          <AlertTriangle className="h-3 w-3" />
                          <span className="text-xs">Low stock warning</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {errors.items && (
              <p className="mt-2 text-sm text-red-600">{errors.items}</p>
            )}
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Notes (Optional)
            </label>
            <textarea
              value={formData.notes}
              onChange={(e) => handleInputChange('notes', e.target.value)}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
              placeholder="Add any additional notes or special instructions..."
            />
          </div>

          {errors.submit && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-md">
              <p className="text-sm text-red-600">{errors.submit}</p>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {submitting && (
                <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" />
              )}
              Create Transfer Request
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TransferRequestModal;