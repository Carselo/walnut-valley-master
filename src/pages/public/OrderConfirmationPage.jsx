import React, { useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  CheckCircle,
  Calendar,
  Clock,
  MapPin,
  Phone,
  Mail,
  Printer,
  Download,
  ArrowRight,
  Truck,
  Store
} from 'lucide-react';

const OrderConfirmationPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const order = location.state?.order;

  useEffect(() => {
    // Redirect if no order data
    if (!order) {
      navigate('/');
    }
  }, [order, navigate]);

  if (!order) {
    return null;
  }

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadReceipt = () => {
    // In a real app, this would generate and download a PDF receipt
    const receiptData = `
Order Confirmation - Walnut Valley Meat Market
Order #: ${order.id}
Date: ${new Date(order.orderDate).toLocaleDateString()}

Customer: ${order.customer.firstName} ${order.customer.lastName}
Email: ${order.customer.email}
Phone: ${order.customer.phone}

${order.delivery.method === 'pickup' ? 'Pickup' : 'Delivery'} Details:
${order.delivery.method === 'pickup'
  ? `Location: ${order.delivery.location}
Ready: ${new Date(order.estimatedReady).toLocaleString()}`
  : `Address: ${order.delivery.address}, ${order.delivery.city}, ${order.delivery.state} ${order.delivery.zipCode}
Delivery: ${new Date(order.delivery.deliveryDate).toLocaleDateString()} ${order.delivery.deliveryTime}`
}

Order Items:
${order.items.map(item => `${item.name} - Qty: ${item.quantity} - $${(item.price * item.quantity).toFixed(2)}`).join('\n')}

Subtotal: $${order.subtotal.toFixed(2)}
${order.deliveryFee > 0 ? `Delivery Fee: $${order.deliveryFee.toFixed(2)}` : ''}
Tax: $${order.tax.toFixed(2)}
Total: $${order.total.toFixed(2)}

Payment Method: ${order.payment.method === 'card' ? 'Credit/Debit Card' : 'Cash'}
${order.payment.method === 'card' ? `Card: ${order.payment.cardNumber}` : ''}
    `;

    const blob = new Blob([receiptData], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `walnut-valley-receipt-${order.id}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const getLocationDetails = () => {
    const locations = {
      'el-dorado': {
        name: 'El Dorado (Main Location)',
        address: '123 Main Street, El Dorado, KS 67042',
        phone: '(620) 321-4567',
        hours: 'Mon-Fri 8AM-6PM, Sat 8AM-4PM, Sun Closed'
      },
      'winfield': {
        name: 'Winfield Retail Store',
        address: '456 Oak Avenue, Winfield, KS 67156',
        phone: '(620) 221-3456',
        hours: 'Mon-Fri 9AM-7PM, Sat 9AM-5PM, Sun 12PM-4PM'
      },
      'arkansas-city': {
        name: 'Arkansas City Outpost',
        address: '789 Summit Street, Arkansas City, KS 67005',
        phone: '(620) 442-5678',
        hours: 'Mon-Fri 10AM-6PM, Sat 10AM-3PM, Sun Closed'
      },
      'wichita': {
        name: 'Wichita Farmers Market',
        address: 'Century II, 225 W Douglas Ave, Wichita, KS 67202',
        phone: '(316) 268-4567',
        hours: 'Sat 8AM-2PM (Market Days Only)'
      }
    };
    return locations[order.delivery.location] || locations['el-dorado'];
  };

  const locationDetails = getLocationDetails();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Success Header */}
      <div className="bg-green-600 text-white py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <CheckCircle className="h-16 w-16 mx-auto mb-4" />
          <h1 className="text-3xl md:text-4xl font-bold mb-2">
            Order Confirmed!
          </h1>
          <p className="text-xl">
            Thank you for your order, {order.customer.firstName}!
          </p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Order Summary Card */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Order #{order.id}</h2>
              <p className="text-gray-600">
                Placed on {new Date(order.orderDate).toLocaleDateString('en-US', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={handlePrint}
                className="flex items-center px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
              >
                <Printer className="h-4 w-4 mr-2" />
                Print
              </button>
              <button
                onClick={handleDownloadReceipt}
                className="flex items-center px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
              >
                <Download className="h-4 w-4 mr-2" />
                Receipt
              </button>
            </div>
          </div>

          {/* Order Status */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
            {/* Left Column - Order Details */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                {order.delivery.method === 'pickup' ? 'Pickup' : 'Delivery'} Information
              </h3>

              <div className="space-y-4">
                {order.delivery.method === 'pickup' ? (
                  <>
                    <div className="flex items-start">
                      <Store className="h-5 w-5 text-red-600 mr-3 mt-1" />
                      <div>
                        <p className="font-medium text-gray-900">{locationDetails.name}</p>
                        <p className="text-gray-600">{locationDetails.address}</p>
                        <p className="text-gray-600">{locationDetails.phone}</p>
                        <p className="text-sm text-gray-500">{locationDetails.hours}</p>
                      </div>
                    </div>
                    <div className="flex items-center">
                      <Clock className="h-5 w-5 text-green-600 mr-3" />
                      <div>
                        <p className="font-medium text-gray-900">Ready for Pickup</p>
                        <p className="text-gray-600">
                          {new Date(order.estimatedReady).toLocaleDateString('en-US', {
                            weekday: 'long',
                            month: 'long',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </p>
                        <p className="text-sm text-green-600 font-medium">
                          We'll call you when your order is ready!
                        </p>
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="flex items-start">
                      <MapPin className="h-5 w-5 text-red-600 mr-3 mt-1" />
                      <div>
                        <p className="font-medium text-gray-900">Delivery Address</p>
                        <p className="text-gray-600">
                          {order.delivery.address}<br />
                          {order.delivery.city}, {order.delivery.state} {order.delivery.zipCode}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center">
                      <Truck className="h-5 w-5 text-green-600 mr-3" />
                      <div>
                        <p className="font-medium text-gray-900">Scheduled Delivery</p>
                        <p className="text-gray-600">
                          {new Date(order.delivery.deliveryDate).toLocaleDateString('en-US', {
                            weekday: 'long',
                            month: 'long',
                            day: 'numeric'
                          })} between {order.delivery.deliveryTime}
                        </p>
                        <p className="text-sm text-green-600 font-medium">
                          We'll call 30 minutes before delivery
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start">
                      <Store className="h-5 w-5 text-blue-600 mr-3 mt-1" />
                      <div>
                        <p className="font-medium text-gray-900">Delivering From</p>
                        <p className="text-gray-600">{locationDetails.name}</p>
                      </div>
                    </div>
                  </>
                )}

                {order.delivery.specialInstructions && (
                  <div className="bg-blue-50 p-3 rounded-md">
                    <p className="font-medium text-blue-900 text-sm">Special Instructions:</p>
                    <p className="text-blue-800 text-sm">{order.delivery.specialInstructions}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Right Column - Contact & Payment */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Contact & Payment</h3>

              <div className="space-y-4">
                <div className="flex items-center">
                  <Mail className="h-5 w-5 text-gray-400 mr-3" />
                  <div>
                    <p className="font-medium text-gray-900">Email Confirmation</p>
                    <p className="text-gray-600">{order.customer.email}</p>
                    <p className="text-sm text-gray-500">Confirmation sent to this email</p>
                  </div>
                </div>

                <div className="flex items-center">
                  <Phone className="h-5 w-5 text-gray-400 mr-3" />
                  <div>
                    <p className="font-medium text-gray-900">Phone Number</p>
                    <p className="text-gray-600">{order.customer.phone}</p>
                    <p className="text-sm text-gray-500">We'll call with any updates</p>
                  </div>
                </div>

                <div className="flex items-center">
                  <CreditCard className="h-5 w-5 text-gray-400 mr-3" />
                  <div>
                    <p className="font-medium text-gray-900">Payment Method</p>
                    <p className="text-gray-600">
                      {order.payment.method === 'card'
                        ? `Card ending in ${order.payment.cardNumber.slice(-4)}`
                        : `Cash on ${order.delivery.method === 'pickup' ? 'Pickup' : 'Delivery'}`
                      }
                    </p>
                    <p className="text-sm text-green-600 font-medium">
                      {order.payment.method === 'card' ? 'Payment processed' : 'Payment due on receipt'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Order Items */}
          <div className="border-t pt-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Order Items</h3>

            <div className="space-y-3 mb-6">
              {order.items.map((item) => (
                <div key={item.id} className="flex justify-between items-center py-2">
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">{item.name}</p>
                    <p className="text-sm text-gray-600">
                      Quantity: {item.quantity} × ${item.price.toFixed(2)}/{item.unit}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">${(item.quantity * item.price).toFixed(2)}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Order Total */}
            <div className="border-t pt-4 space-y-2">
              <div className="flex justify-between">
                <span>Subtotal:</span>
                <span>${order.subtotal.toFixed(2)}</span>
              </div>
              {order.deliveryFee > 0 && (
                <div className="flex justify-between">
                  <span>Delivery Fee:</span>
                  <span>${order.deliveryFee.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Tax (8.75%):</span>
                <span>${order.tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between font-bold text-lg border-t pt-2">
                <span>Total:</span>
                <span>${order.total.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* What's Next */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-8">
          <h3 className="text-lg font-semibold text-blue-900 mb-4">What happens next?</h3>
          <div className="space-y-3">
            <div className="flex items-start">
              <div className="bg-blue-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold mr-3 mt-0.5">
                1
              </div>
              <div>
                <p className="font-medium text-blue-900">Order Processing</p>
                <p className="text-blue-800 text-sm">
                  We're preparing your order with fresh, premium cuts from our daily selection.
                </p>
              </div>
            </div>
            <div className="flex items-start">
              <div className="bg-blue-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold mr-3 mt-0.5">
                2
              </div>
              <div>
                <p className="font-medium text-blue-900">Quality Check</p>
                <p className="text-blue-800 text-sm">
                  Each item is inspected by our expert butchers to ensure top quality.
                </p>
              </div>
            </div>
            <div className="flex items-start">
              <div className="bg-blue-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold mr-3 mt-0.5">
                3
              </div>
              <div>
                <p className="font-medium text-blue-900">
                  {order.delivery.method === 'pickup' ? 'Pickup Notification' : 'Delivery'}
                </p>
                <p className="text-blue-800 text-sm">
                  {order.delivery.method === 'pickup'
                    ? "We'll call you when your order is ready for pickup."
                    : "Our delivery team will contact you 30 minutes before arrival."
                  }
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Contact Information */}
        <div className="bg-gray-100 rounded-lg p-6 mb-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Need Help?</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <p className="font-medium text-gray-900 mb-2">Questions about your order?</p>
              <p className="text-gray-600 mb-3">
                Contact the location handling your order:
              </p>
              <div className="flex items-center text-red-600">
                <Phone className="h-4 w-4 mr-2" />
                <a href={`tel:${locationDetails.phone}`} className="hover:underline">
                  {locationDetails.phone}
                </a>
              </div>
            </div>
            <div>
              <p className="font-medium text-gray-900 mb-2">Need to make changes?</p>
              <p className="text-gray-600 mb-3">
                Call us as soon as possible. Changes may not be possible once processing begins.
              </p>
              <p className="text-sm text-gray-500">
                Order changes accepted up to 1 hour after placement.
              </p>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            to="/products"
            className="bg-red-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-red-700 transition-colors text-center inline-flex items-center justify-center"
          >
            Continue Shopping
            <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
          <Link
            to="/"
            className="border border-gray-300 text-gray-700 px-8 py-3 rounded-lg font-semibold hover:bg-gray-50 transition-colors text-center"
          >
            Return Home
          </Link>
        </div>
      </div>
    </div>
  );
};

export default OrderConfirmationPage;