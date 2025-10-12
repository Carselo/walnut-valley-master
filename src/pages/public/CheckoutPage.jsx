import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../../contexts/CartContext';
import {
  CreditCard,
  Lock,
  MapPin,
  Phone,
  Mail,
  Calendar,
  User,
  ShoppingCart,
  Clock,
  Truck,
  Store,
  ArrowLeft,
  Check,
  AlertCircle
} from 'lucide-react';

const CheckoutPage = () => {
  const { items, getTotalPrice, getTotalItems, clearCart } = useCart();
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  // Form state
  const [customerInfo, setCustomerInfo] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    createAccount: false,
    password: ''
  });

  const [deliveryInfo, setDeliveryInfo] = useState({
    method: 'pickup', // pickup or delivery
    location: 'el-dorado',
    address: '',
    city: '',
    state: 'KS',
    zipCode: '',
    deliveryDate: '',
    deliveryTime: '',
    specialInstructions: ''
  });

  const [paymentInfo, setPaymentInfo] = useState({
    method: 'card', // card or cash
    cardNumber: '',
    expiryDate: '',
    cvv: '',
    nameOnCard: '',
    billingAddress: '',
    billingCity: '',
    billingState: 'KS',
    billingZipCode: ''
  });

  const locations = [
    { id: 'el-dorado', name: 'El Dorado (Main Location)', address: '123 Main Street, El Dorado, KS 67042' },
    { id: 'winfield', name: 'Winfield Retail Store', address: '456 Oak Avenue, Winfield, KS 67156' },
    { id: 'arkansas-city', name: 'Arkansas City Outpost', address: '789 Summit Street, Arkansas City, KS 67005' },
    { id: 'wichita', name: 'Wichita Farmers Market', address: 'Century II, 225 W Douglas Ave, Wichita, KS 67202' }
  ];

  const deliveryTimes = [
    '9:00 AM - 11:00 AM',
    '11:00 AM - 1:00 PM',
    '1:00 PM - 3:00 PM',
    '3:00 PM - 5:00 PM',
    '5:00 PM - 7:00 PM'
  ];

  // Calculate totals
  const subtotal = getTotalPrice();
  const deliveryFee = deliveryInfo.method === 'delivery' ? 5.99 : 0;
  const tax = (subtotal + deliveryFee) * 0.0875; // 8.75% KS sales tax
  const total = subtotal + deliveryFee + tax;

  // Redirect if cart is empty
  useEffect(() => {
    if (items.length === 0) {
      navigate('/order-online');
    }
  }, [items, navigate]);

  // Generate available delivery dates (next 7 days, excluding Sundays)
  const getAvailableDeliveryDates = () => {
    const dates = [];
    const today = new Date();
    for (let i = 1; i <= 7; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      if (date.getDay() !== 0) { // Exclude Sundays
        dates.push(date.toISOString().split('T')[0]);
      }
    }
    return dates;
  };

  // Validation functions
  const validateStep1 = () => {
    const newErrors = {};
    if (!customerInfo.firstName.trim()) newErrors.firstName = 'First name is required';
    if (!customerInfo.lastName.trim()) newErrors.lastName = 'Last name is required';
    if (!customerInfo.email.trim()) newErrors.email = 'Email is required';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerInfo.email)) newErrors.email = 'Invalid email format';
    if (!customerInfo.phone.trim()) newErrors.phone = 'Phone number is required';
    if (customerInfo.createAccount && !customerInfo.password) newErrors.password = 'Password is required for account creation';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateStep2 = () => {
    const newErrors = {};
    if (deliveryInfo.method === 'delivery') {
      if (!deliveryInfo.address.trim()) newErrors.address = 'Address is required for delivery';
      if (!deliveryInfo.city.trim()) newErrors.city = 'City is required for delivery';
      if (!deliveryInfo.zipCode.trim()) newErrors.zipCode = 'ZIP code is required for delivery';
      if (!deliveryInfo.deliveryDate) newErrors.deliveryDate = 'Delivery date is required';
      if (!deliveryInfo.deliveryTime) newErrors.deliveryTime = 'Delivery time is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateStep3 = () => {
    const newErrors = {};
    if (paymentInfo.method === 'card') {
      if (!paymentInfo.cardNumber.trim()) newErrors.cardNumber = 'Card number is required';
      if (!paymentInfo.expiryDate.trim()) newErrors.expiryDate = 'Expiry date is required';
      if (!paymentInfo.cvv.trim()) newErrors.cvv = 'CVV is required';
      if (!paymentInfo.nameOnCard.trim()) newErrors.nameOnCard = 'Name on card is required';
      if (!paymentInfo.billingAddress.trim()) newErrors.billingAddress = 'Billing address is required';
      if (!paymentInfo.billingCity.trim()) newErrors.billingCity = 'Billing city is required';
      if (!paymentInfo.billingZipCode.trim()) newErrors.billingZipCode = 'Billing ZIP code is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    let isValid = false;

    switch (currentStep) {
      case 1:
        isValid = validateStep1();
        break;
      case 2:
        isValid = validateStep2();
        break;
      case 3:
        isValid = validateStep3();
        break;
    }

    if (isValid && currentStep < 3) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleSubmitOrder = async () => {
    if (!validateStep3()) return;

    setLoading(true);

    try {
      // Simulate payment processing
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Create order object
      const order = {
        id: Date.now().toString(),
        customer: customerInfo,
        delivery: deliveryInfo,
        payment: { ...paymentInfo, cardNumber: '****-****-****-' + paymentInfo.cardNumber.slice(-4) },
        items: items,
        subtotal: subtotal,
        deliveryFee: deliveryFee,
        tax: tax,
        total: total,
        status: 'confirmed',
        orderDate: new Date().toISOString(),
        estimatedReady: deliveryInfo.method === 'pickup' ?
          new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString() : // 2 hours for pickup
          new Date(`${deliveryInfo.deliveryDate}T${deliveryInfo.deliveryTime.split(' - ')[0]}`).toISOString()
      };

      // Save order to localStorage (in production, this would go to your backend)
      const existingOrders = JSON.parse(localStorage.getItem('walnut-valley-orders') || '[]');
      existingOrders.push(order);
      localStorage.setItem('walnut-valley-orders', JSON.stringify(existingOrders));

      // Clear cart
      clearCart();

      // Navigate to confirmation
      navigate('/order-confirmation', { state: { order } });

    } catch (error) {
      console.error('Order submission failed:', error);
      setErrors({ submit: 'Failed to process order. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  // Step indicators
  const steps = [
    { number: 1, title: 'Customer Info', icon: <User className="h-5 w-5" /> },
    { number: 2, title: 'Delivery Details', icon: <MapPin className="h-5 w-5" /> },
    { number: 3, title: 'Payment', icon: <CreditCard className="h-5 w-5" /> }
  ];

  if (items.length === 0) {
    return null; // Will redirect via useEffect
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <Link
            to="/order-online"
            className="inline-flex items-center text-red-600 hover:text-red-800 mb-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Order
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">Checkout</h1>
        </div>

        {/* Progress Steps */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
          <div className="flex items-center justify-between">
            {steps.map((step, index) => (
              <div key={step.number} className="flex items-center">
                <div className={`flex items-center justify-center w-10 h-10 rounded-full border-2 ${
                  currentStep >= step.number
                    ? 'bg-red-600 border-red-600 text-white'
                    : 'border-gray-300 text-gray-500'
                }`}>
                  {currentStep > step.number ? (
                    <Check className="h-5 w-5" />
                  ) : (
                    step.icon
                  )}
                </div>
                <div className="ml-3">
                  <p className={`text-sm font-medium ${
                    currentStep >= step.number ? 'text-red-600' : 'text-gray-500'
                  }`}>
                    Step {step.number}
                  </p>
                  <p className="text-xs text-gray-600">{step.title}</p>
                </div>
                {index < steps.length - 1 && (
                  <div className={`flex-1 mx-8 h-1 ${
                    currentStep > step.number ? 'bg-red-600' : 'bg-gray-300'
                  }`} />
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Checkout Form */}
          <div className="lg:col-span-2 space-y-6">
            {/* Step 1: Customer Information */}
            {currentStep === 1 && (
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-6">Customer Information</h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      First Name *
                    </label>
                    <input
                      type="text"
                      value={customerInfo.firstName}
                      onChange={(e) => setCustomerInfo(prev => ({...prev, firstName: e.target.value}))}
                      className={`w-full px-3 py-2 border rounded-md focus:ring-red-500 focus:border-red-500 ${
                        errors.firstName ? 'border-red-500' : 'border-gray-300'
                      }`}
                    />
                    {errors.firstName && <p className="text-red-500 text-sm mt-1">{errors.firstName}</p>}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Last Name *
                    </label>
                    <input
                      type="text"
                      value={customerInfo.lastName}
                      onChange={(e) => setCustomerInfo(prev => ({...prev, lastName: e.target.value}))}
                      className={`w-full px-3 py-2 border rounded-md focus:ring-red-500 focus:border-red-500 ${
                        errors.lastName ? 'border-red-500' : 'border-gray-300'
                      }`}
                    />
                    {errors.lastName && <p className="text-red-500 text-sm mt-1">{errors.lastName}</p>}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      value={customerInfo.email}
                      onChange={(e) => setCustomerInfo(prev => ({...prev, email: e.target.value}))}
                      className={`w-full px-3 py-2 border rounded-md focus:ring-red-500 focus:border-red-500 ${
                        errors.email ? 'border-red-500' : 'border-gray-300'
                      }`}
                    />
                    {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email}</p>}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      value={customerInfo.phone}
                      onChange={(e) => setCustomerInfo(prev => ({...prev, phone: e.target.value}))}
                      placeholder="(620) 555-0123"
                      className={`w-full px-3 py-2 border rounded-md focus:ring-red-500 focus:border-red-500 ${
                        errors.phone ? 'border-red-500' : 'border-gray-300'
                      }`}
                    />
                    {errors.phone && <p className="text-red-500 text-sm mt-1">{errors.phone}</p>}
                  </div>
                </div>

                <div className="mt-6">
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={customerInfo.createAccount}
                      onChange={(e) => setCustomerInfo(prev => ({...prev, createAccount: e.target.checked}))}
                      className="h-4 w-4 text-red-600 focus:ring-red-500 border-gray-300 rounded"
                    />
                    <span className="ml-2 text-sm text-gray-700">Create an account for faster future orders</span>
                  </label>

                  {customerInfo.createAccount && (
                    <div className="mt-3">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Password *
                      </label>
                      <input
                        type="password"
                        value={customerInfo.password}
                        onChange={(e) => setCustomerInfo(prev => ({...prev, password: e.target.value}))}
                        className={`w-full px-3 py-2 border rounded-md focus:ring-red-500 focus:border-red-500 ${
                          errors.password ? 'border-red-500' : 'border-gray-300'
                        }`}
                      />
                      {errors.password && <p className="text-red-500 text-sm mt-1">{errors.password}</p>}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Step 2: Delivery Information */}
            {currentStep === 2 && (
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-6">Delivery Information</h2>

                {/* Delivery Method */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Delivery Method
                  </label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div
                      className={`border-2 rounded-lg p-4 cursor-pointer transition-colors ${
                        deliveryInfo.method === 'pickup'
                          ? 'border-red-500 bg-red-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                      onClick={() => setDeliveryInfo(prev => ({...prev, method: 'pickup'}))}
                    >
                      <div className="flex items-center">
                        <Store className="h-5 w-5 text-red-600 mr-3" />
                        <div>
                          <p className="font-medium">Store Pickup</p>
                          <p className="text-sm text-gray-600">FREE - Ready in 2-4 hours</p>
                        </div>
                      </div>
                    </div>

                    <div
                      className={`border-2 rounded-lg p-4 cursor-pointer transition-colors ${
                        deliveryInfo.method === 'delivery'
                          ? 'border-red-500 bg-red-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                      onClick={() => setDeliveryInfo(prev => ({...prev, method: 'delivery'}))}
                    >
                      <div className="flex items-center">
                        <Truck className="h-5 w-5 text-red-600 mr-3" />
                        <div>
                          <p className="font-medium">Home Delivery</p>
                          <p className="text-sm text-gray-600">$5.99 - Next day delivery</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Location Selection */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {deliveryInfo.method === 'pickup' ? 'Pickup Location' : 'Delivery From'}
                  </label>
                  <select
                    value={deliveryInfo.location}
                    onChange={(e) => setDeliveryInfo(prev => ({...prev, location: e.target.value}))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-red-500 focus:border-red-500"
                  >
                    {locations.map(location => (
                      <option key={location.id} value={location.id}>
                        {location.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Delivery Address (if delivery selected) */}
                {deliveryInfo.method === 'delivery' && (
                  <div className="space-y-4 mb-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Delivery Address *
                      </label>
                      <input
                        type="text"
                        value={deliveryInfo.address}
                        onChange={(e) => setDeliveryInfo(prev => ({...prev, address: e.target.value}))}
                        placeholder="123 Main Street"
                        className={`w-full px-3 py-2 border rounded-md focus:ring-red-500 focus:border-red-500 ${
                          errors.address ? 'border-red-500' : 'border-gray-300'
                        }`}
                      />
                      {errors.address && <p className="text-red-500 text-sm mt-1">{errors.address}</p>}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          City *
                        </label>
                        <input
                          type="text"
                          value={deliveryInfo.city}
                          onChange={(e) => setDeliveryInfo(prev => ({...prev, city: e.target.value}))}
                          className={`w-full px-3 py-2 border rounded-md focus:ring-red-500 focus:border-red-500 ${
                            errors.city ? 'border-red-500' : 'border-gray-300'
                          }`}
                        />
                        {errors.city && <p className="text-red-500 text-sm mt-1">{errors.city}</p>}
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          State
                        </label>
                        <select
                          value={deliveryInfo.state}
                          onChange={(e) => setDeliveryInfo(prev => ({...prev, state: e.target.value}))}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-red-500 focus:border-red-500"
                        >
                          <option value="KS">Kansas</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          ZIP Code *
                        </label>
                        <input
                          type="text"
                          value={deliveryInfo.zipCode}
                          onChange={(e) => setDeliveryInfo(prev => ({...prev, zipCode: e.target.value}))}
                          placeholder="67156"
                          className={`w-full px-3 py-2 border rounded-md focus:ring-red-500 focus:border-red-500 ${
                            errors.zipCode ? 'border-red-500' : 'border-gray-300'
                          }`}
                        />
                        {errors.zipCode && <p className="text-red-500 text-sm mt-1">{errors.zipCode}</p>}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Delivery Date *
                        </label>
                        <select
                          value={deliveryInfo.deliveryDate}
                          onChange={(e) => setDeliveryInfo(prev => ({...prev, deliveryDate: e.target.value}))}
                          className={`w-full px-3 py-2 border rounded-md focus:ring-red-500 focus:border-red-500 ${
                            errors.deliveryDate ? 'border-red-500' : 'border-gray-300'
                          }`}
                        >
                          <option value="">Select date</option>
                          {getAvailableDeliveryDates().map(date => (
                            <option key={date} value={date}>
                              {new Date(date).toLocaleDateString('en-US', {
                                weekday: 'long',
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric'
                              })}
                            </option>
                          ))}
                        </select>
                        {errors.deliveryDate && <p className="text-red-500 text-sm mt-1">{errors.deliveryDate}</p>}
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Delivery Time *
                        </label>
                        <select
                          value={deliveryInfo.deliveryTime}
                          onChange={(e) => setDeliveryInfo(prev => ({...prev, deliveryTime: e.target.value}))}
                          className={`w-full px-3 py-2 border rounded-md focus:ring-red-500 focus:border-red-500 ${
                            errors.deliveryTime ? 'border-red-500' : 'border-gray-300'
                          }`}
                        >
                          <option value="">Select time</option>
                          {deliveryTimes.map(time => (
                            <option key={time} value={time}>
                              {time}
                            </option>
                          ))}
                        </select>
                        {errors.deliveryTime && <p className="text-red-500 text-sm mt-1">{errors.deliveryTime}</p>}
                      </div>
                    </div>
                  </div>
                )}

                {/* Special Instructions */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Special Instructions (Optional)
                  </label>
                  <textarea
                    value={deliveryInfo.specialInstructions}
                    onChange={(e) => setDeliveryInfo(prev => ({...prev, specialInstructions: e.target.value}))}
                    rows={3}
                    placeholder="Any special cutting instructions or delivery notes..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-red-500 focus:border-red-500"
                  />
                </div>
              </div>
            )}

            {/* Step 3: Payment Information */}
            {currentStep === 3 && (
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
                  <Lock className="h-5 w-5 mr-2 text-green-600" />
                  Secure Payment
                </h2>

                {/* Payment Method */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Payment Method
                  </label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div
                      className={`border-2 rounded-lg p-4 cursor-pointer transition-colors ${
                        paymentInfo.method === 'card'
                          ? 'border-red-500 bg-red-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                      onClick={() => setPaymentInfo(prev => ({...prev, method: 'card'}))}
                    >
                      <div className="flex items-center">
                        <CreditCard className="h-5 w-5 text-red-600 mr-3" />
                        <div>
                          <p className="font-medium">Credit/Debit Card</p>
                          <p className="text-sm text-gray-600">Secure payment processing</p>
                        </div>
                      </div>
                    </div>

                    <div
                      className={`border-2 rounded-lg p-4 cursor-pointer transition-colors ${
                        paymentInfo.method === 'cash'
                          ? 'border-red-500 bg-red-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                      onClick={() => setPaymentInfo(prev => ({...prev, method: 'cash'}))}
                    >
                      <div className="flex items-center">
                        <div className="h-5 w-5 bg-green-600 rounded mr-3 flex items-center justify-center">
                          <span className="text-white text-xs font-bold">$</span>
                        </div>
                        <div>
                          <p className="font-medium">Cash {deliveryInfo.method === 'pickup' ? 'on Pickup' : 'on Delivery'}</p>
                          <p className="text-sm text-gray-600">Pay when you receive your order</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Credit Card Form */}
                {paymentInfo.method === 'card' && (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Card Number *
                      </label>
                      <input
                        type="text"
                        value={paymentInfo.cardNumber}
                        onChange={(e) => setPaymentInfo(prev => ({...prev, cardNumber: e.target.value}))}
                        placeholder="1234 5678 9012 3456"
                        className={`w-full px-3 py-2 border rounded-md focus:ring-red-500 focus:border-red-500 ${
                          errors.cardNumber ? 'border-red-500' : 'border-gray-300'
                        }`}
                      />
                      {errors.cardNumber && <p className="text-red-500 text-sm mt-1">{errors.cardNumber}</p>}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Expiry Date *
                        </label>
                        <input
                          type="text"
                          value={paymentInfo.expiryDate}
                          onChange={(e) => setPaymentInfo(prev => ({...prev, expiryDate: e.target.value}))}
                          placeholder="MM/YY"
                          className={`w-full px-3 py-2 border rounded-md focus:ring-red-500 focus:border-red-500 ${
                            errors.expiryDate ? 'border-red-500' : 'border-gray-300'
                          }`}
                        />
                        {errors.expiryDate && <p className="text-red-500 text-sm mt-1">{errors.expiryDate}</p>}
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          CVV *
                        </label>
                        <input
                          type="text"
                          value={paymentInfo.cvv}
                          onChange={(e) => setPaymentInfo(prev => ({...prev, cvv: e.target.value}))}
                          placeholder="123"
                          className={`w-full px-3 py-2 border rounded-md focus:ring-red-500 focus:border-red-500 ${
                            errors.cvv ? 'border-red-500' : 'border-gray-300'
                          }`}
                        />
                        {errors.cvv && <p className="text-red-500 text-sm mt-1">{errors.cvv}</p>}
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Name on Card *
                      </label>
                      <input
                        type="text"
                        value={paymentInfo.nameOnCard}
                        onChange={(e) => setPaymentInfo(prev => ({...prev, nameOnCard: e.target.value}))}
                        className={`w-full px-3 py-2 border rounded-md focus:ring-red-500 focus:border-red-500 ${
                          errors.nameOnCard ? 'border-red-500' : 'border-gray-300'
                        }`}
                      />
                      {errors.nameOnCard && <p className="text-red-500 text-sm mt-1">{errors.nameOnCard}</p>}
                    </div>

                    {/* Billing Address */}
                    <div className="pt-4 border-t">
                      <h3 className="text-lg font-medium text-gray-900 mb-4">Billing Address</h3>

                      <div className="space-y-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Address *
                          </label>
                          <input
                            type="text"
                            value={paymentInfo.billingAddress}
                            onChange={(e) => setPaymentInfo(prev => ({...prev, billingAddress: e.target.value}))}
                            className={`w-full px-3 py-2 border rounded-md focus:ring-red-500 focus:border-red-500 ${
                              errors.billingAddress ? 'border-red-500' : 'border-gray-300'
                            }`}
                          />
                          {errors.billingAddress && <p className="text-red-500 text-sm mt-1">{errors.billingAddress}</p>}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              City *
                            </label>
                            <input
                              type="text"
                              value={paymentInfo.billingCity}
                              onChange={(e) => setPaymentInfo(prev => ({...prev, billingCity: e.target.value}))}
                              className={`w-full px-3 py-2 border rounded-md focus:ring-red-500 focus:border-red-500 ${
                                errors.billingCity ? 'border-red-500' : 'border-gray-300'
                              }`}
                            />
                            {errors.billingCity && <p className="text-red-500 text-sm mt-1">{errors.billingCity}</p>}
                          </div>

                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              State
                            </label>
                            <select
                              value={paymentInfo.billingState}
                              onChange={(e) => setPaymentInfo(prev => ({...prev, billingState: e.target.value}))}
                              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-red-500 focus:border-red-500"
                            >
                              <option value="KS">Kansas</option>
                            </select>
                          </div>

                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              ZIP Code *
                            </label>
                            <input
                              type="text"
                              value={paymentInfo.billingZipCode}
                              onChange={(e) => setPaymentInfo(prev => ({...prev, billingZipCode: e.target.value}))}
                              className={`w-full px-3 py-2 border rounded-md focus:ring-red-500 focus:border-red-500 ${
                                errors.billingZipCode ? 'border-red-500' : 'border-gray-300'
                              }`}
                            />
                            {errors.billingZipCode && <p className="text-red-500 text-sm mt-1">{errors.billingZipCode}</p>}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Error Message */}
                {errors.submit && (
                  <div className="bg-red-50 border border-red-200 rounded-md p-4 mt-6">
                    <div className="flex items-center">
                      <AlertCircle className="h-5 w-5 text-red-500 mr-2" />
                      <p className="text-red-700">{errors.submit}</p>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Navigation Buttons */}
            <div className="flex justify-between">
              <button
                onClick={() => setCurrentStep(Math.max(1, currentStep - 1))}
                disabled={currentStep === 1}
                className={`px-6 py-2 border border-gray-300 rounded-md font-medium ${
                  currentStep === 1
                    ? 'text-gray-400 cursor-not-allowed'
                    : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                Previous
              </button>

              {currentStep < 3 ? (
                <button
                  onClick={handleNext}
                  className="px-6 py-2 bg-red-600 text-white rounded-md font-medium hover:bg-red-700"
                >
                  Next
                </button>
              ) : (
                <button
                  onClick={handleSubmitOrder}
                  disabled={loading}
                  className="px-8 py-2 bg-red-600 text-white rounded-md font-medium hover:bg-red-700 disabled:opacity-50 flex items-center"
                >
                  {loading ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Processing...
                    </>
                  ) : (
                    'Complete Order'
                  )}
                </button>
              )}
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm p-6 sticky top-4">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Order Summary</h3>

              {/* Cart Items */}
              <div className="space-y-3 mb-6">
                {items.map((item) => (
                  <div key={item.id} className="flex justify-between">
                    <div>
                      <p className="font-medium text-sm">{item.name}</p>
                      <p className="text-gray-500 text-sm">
                        {item.quantity} × ${item.price.toFixed(2)}/{item.unit}
                      </p>
                    </div>
                    <p className="font-medium">${(item.quantity * item.price).toFixed(2)}</p>
                  </div>
                ))}
              </div>

              {/* Promo Code & Loyalty Points */}
              <div className="border-t pt-4">
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Promo Code
                  </label>
                  <div className="flex">
                    <input
                      type="text"
                      placeholder="Enter code"
                      className="w-full px-3 py-2 border border-gray-300 rounded-l-md focus:ring-red-500 focus:border-red-500"
                    />
                    <button className="px-4 py-2 bg-gray-200 text-gray-700 rounded-r-md hover:bg-gray-300">
                      Apply
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Loyalty Points
                  </label>
                  <div className="flex items-center justify-between bg-gray-50 p-3 rounded-md">
                    <p className="text-sm">You have <span className="font-bold text-red-600">125</span> points available.</p>
                    <button className="text-sm font-medium text-red-600 hover:text-red-800">
                      Use Points
                    </button>
                  </div>
                </div>
              </div>

              {/* Totals */}
              <div className="border-t pt-4 space-y-2 mt-6">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span>${subtotal.toFixed(2)}</span>
                </div>
                {deliveryFee > 0 && (
                  <div className="flex justify-between">
                    <span>Delivery Fee:</span>
                    <span>${deliveryFee.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Tax (8.75%):</span>
                  <span>${tax.toFixed(2)}</span>
                </div>
                <div className="flex justify-between font-bold text-lg border-t pt-2">
                  <span>Total:</span>
                  <span>${total.toFixed(2)}</span>
                </div>
              </div>

              {/* Order Details Summary */}
              <div className="mt-6 pt-6 border-t">
                <h4 className="font-medium text-gray-900 mb-2">Order Details</h4>
                <div className="text-sm text-gray-600 space-y-1">
                  <p>Items: {getTotalItems()}</p>
                  <p>Method: {deliveryInfo.method === 'pickup' ? 'Pickup' : 'Delivery'}</p>
                  {deliveryInfo.method === 'pickup' ? (
                    <p className="flex items-center">
                      <Clock className="h-4 w-4 mr-1" />
                      Ready in 2-4 hours
                    </p>
                  ) : (
                    deliveryInfo.deliveryDate && deliveryInfo.deliveryTime && (
                      <p className="flex items-center">
                        <Calendar className="h-4 w-4 mr-1" />
                        {new Date(deliveryInfo.deliveryDate).toLocaleDateString()} at {deliveryInfo.deliveryTime}
                      </p>
                    )
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;