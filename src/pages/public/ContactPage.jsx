import React, { useState } from 'react';
import {
  Phone,
  Mail,
  MapPin,
  Clock,
  Send,
  CheckCircle,
  AlertCircle,
  Facebook,
  Instagram,
  Car,
  Truck,
  MessageCircle
} from 'lucide-react';

const ContactPage = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    location: 'el-dorado',
    subject: 'general',
    message: ''
  });
  const [submitStatus, setSubmitStatus] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const locations = [
    {
      id: 'el-dorado',
      name: 'El Dorado (Main Location)',
      address: '123 Main Street',
      city: 'El Dorado, KS 67042',
      phone: '(620) 321-4567',
      email: 'eldorado@walnutvalleypacking.com',
      hours: {
        weekdays: 'Monday - Friday: 8:00 AM - 6:00 PM',
        saturday: 'Saturday: 8:00 AM - 4:00 PM',
        sunday: 'Sunday: Closed'
      },
      services: ['Custom Butchery', 'Meat Processing', 'Retail Sales', 'Home Delivery', 'Special Orders'],
      mapEmbed: 'https://maps.google.com/maps?q=El+Dorado+KS&output=embed',
      manager: 'David Thompson',
      specialNote: 'Main processing facility with full service capabilities'
    },
    {
      id: 'winfield',
      name: 'Winfield Retail Store',
      address: '456 Oak Avenue',
      city: 'Winfield, KS 67156',
      phone: '(620) 221-3456',
      email: 'winfield@walnutvalleypacking.com',
      hours: {
        weekdays: 'Monday - Friday: 9:00 AM - 7:00 PM',
        saturday: 'Saturday: 9:00 AM - 5:00 PM',
        sunday: 'Sunday: 12:00 PM - 4:00 PM'
      },
      services: ['Custom Butchery', 'Retail Sales', 'Home Delivery', 'Special Orders'],
      mapEmbed: 'https://maps.google.com/maps?q=Winfield+KS&output=embed',
      manager: 'Sarah Martinez',
      specialNote: 'Extended weekend hours for your convenience'
    },
    {
      id: 'arkansas-city',
      name: 'Arkansas City Outpost',
      address: '789 Summit Street',
      city: 'Arkansas City, KS 67005',
      phone: '(620) 442-5678',
      email: 'arkansascity@walnutvalleypacking.com',
      hours: {
        weekdays: 'Monday - Friday: 10:00 AM - 6:00 PM',
        saturday: 'Saturday: 10:00 AM - 3:00 PM',
        sunday: 'Sunday: Closed'
      },
      services: ['Retail Sales', 'Special Orders'],
      mapEmbed: 'https://maps.google.com/maps?q=Arkansas+City+KS&output=embed',
      manager: 'Jim Wilson',
      specialNote: 'Pre-orders recommended for best selection'
    },
    {
      id: 'wichita',
      name: 'Wichita Farmers Market',
      address: 'Century II, 225 W Douglas Ave',
      city: 'Wichita, KS 67202',
      phone: '(316) 268-4567',
      email: 'wichita@walnutvalleypacking.com',
      hours: {
        weekdays: 'Monday - Friday: Closed',
        saturday: 'Saturday: 8:00 AM - 2:00 PM (Market Days)',
        sunday: 'Sunday: Closed'
      },
      services: ['Retail Sales', 'Special Orders'],
      mapEmbed: 'https://maps.google.com/maps?q=Wichita+KS+Century+II&output=embed',
      manager: 'Maria Rodriguez',
      specialNote: 'Weekend farmers market location with samples and specials'
    }
  ];

  const subjects = [
    { value: 'general', label: 'General Inquiry' },
    { value: 'processing', label: 'Meat Processing Services' },
    { value: 'delivery', label: 'Home Delivery' },
    { value: 'catering', label: 'Bulk/Catering Orders' },
    { value: 'feedback', label: 'Feedback/Complaint' },
    { value: 'wholesale', label: 'Wholesale Opportunities' }
  ];

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Simulate form submission
      await new Promise(resolve => setTimeout(resolve, 1000));

      // In production, this would send to your backend
      console.log('Form submitted:', formData);

      setSubmitStatus('success');
      setFormData({
        name: '',
        email: '',
        phone: '',
        location: 'el-dorado',
        subject: 'general',
        message: ''
      });
    } catch (error) {
      setSubmitStatus('error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const deliveryAreas = [
    { county: 'Butler County', cities: ['El Dorado', 'Augusta', 'Andover', 'Rose Hill', 'Douglass'] },
    { county: 'Cowley County', cities: ['Winfield', 'Arkansas City', 'Udall', 'Oxford', 'Burden'] },
    { county: 'Sedgwick County', cities: ['Wichita', 'Derby', 'Haysville', 'Valley Center', 'Goddard'] }
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-red-900 to-red-700 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              Contact Us
              <span className="block text-red-200">We're Here to Help</span>
            </h1>
            <p className="text-xl md:text-2xl mb-8 max-w-3xl mx-auto">
              Four convenient locations across Kansas, ready to serve you with
              premium meats and exceptional customer service.
            </p>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Quick Contact Options */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="bg-white rounded-lg shadow-md p-6 text-center">
            <div className="bg-red-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <Phone className="h-8 w-8 text-red-600" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Call Us</h3>
            <p className="text-gray-600 mb-3">Speak directly with our team</p>
            <div className="space-y-1">
              <a href="tel:(620)321-4567" className="block text-red-600 hover:text-red-800">
                El Dorado: (620) 321-4567
              </a>
              <a href="tel:(620)221-3456" className="block text-red-600 hover:text-red-800">
                Winfield: (620) 221-3456
              </a>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6 text-center">
            <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <Mail className="h-8 w-8 text-blue-600" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Email Us</h3>
            <p className="text-gray-600 mb-3">Send us your questions</p>
            <a
              href="mailto:info@walnutvalleypacking.com"
              className="text-blue-600 hover:text-blue-800"
            >
              info@walnutvalleypacking.com
            </a>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6 text-center">
            <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <MessageCircle className="h-8 w-8 text-green-600" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Follow Us</h3>
            <p className="text-gray-600 mb-3">Stay connected on social media</p>
            <div className="flex justify-center space-x-3">
              <a href="https://facebook.com" className="text-blue-600 hover:text-blue-800">
                <Facebook className="h-6 w-6" />
              </a>
              <a href="https://instagram.com" className="text-pink-600 hover:text-pink-800">
                <Instagram className="h-6 w-6" />
              </a>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Contact Form */}
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-6">Send Us a Message</h2>

            {submitStatus === 'success' && (
              <div className="bg-green-50 border border-green-200 rounded-md p-4 mb-6">
                <div className="flex items-center">
                  <CheckCircle className="h-5 w-5 text-green-600 mr-2" />
                  <p className="text-green-700">
                    Thank you for your message! We'll get back to you within 24 hours.
                  </p>
                </div>
              </div>
            )}

            {submitStatus === 'error' && (
              <div className="bg-red-50 border border-red-200 rounded-md p-4 mb-6">
                <div className="flex items-center">
                  <AlertCircle className="h-5 w-5 text-red-600 mr-2" />
                  <p className="text-red-700">
                    Sorry, there was an error sending your message. Please try again or call us directly.
                  </p>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                    Name *
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-red-500 focus:border-red-500"
                  />
                </div>

                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                    Email *
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-red-500 focus:border-red-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-2">
                    Phone
                  </label>
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    placeholder="(620) 555-0123"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-red-500 focus:border-red-500"
                  />
                </div>

                <div>
                  <label htmlFor="location" className="block text-sm font-medium text-gray-700 mb-2">
                    Preferred Location
                  </label>
                  <select
                    id="location"
                    name="location"
                    value={formData.location}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-red-500 focus:border-red-500"
                  >
                    {locations.map(location => (
                      <option key={location.id} value={location.id}>
                        {location.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="subject" className="block text-sm font-medium text-gray-700 mb-2">
                  Subject *
                </label>
                <select
                  id="subject"
                  name="subject"
                  value={formData.subject}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-red-500 focus:border-red-500"
                >
                  {subjects.map(subject => (
                    <option key={subject.value} value={subject.value}>
                      {subject.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-2">
                  Message *
                </label>
                <textarea
                  id="message"
                  name="message"
                  value={formData.message}
                  onChange={handleInputChange}
                  rows={6}
                  required
                  placeholder="Tell us how we can help you..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-red-500 focus:border-red-500"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-red-600 text-white py-3 px-6 rounded-md font-semibold hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
              >
                {isSubmitting ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Sending...
                  </>
                ) : (
                  <>
                    Send Message <Send className="ml-2 h-4 w-4" />
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Location Information */}
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-6">Our Locations</h2>

            <div className="space-y-8">
              {locations.map((location) => (
                <div key={location.id} className="bg-white rounded-lg shadow-md p-6">
                  <h3 className="text-xl font-semibold text-gray-900 mb-4">
                    {location.name}
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <div className="flex items-start mb-3">
                        <MapPin className="h-5 w-5 text-red-600 mr-2 mt-0.5 flex-shrink-0" />
                        <div>
                          <p className="text-gray-700">{location.address}</p>
                          <p className="text-gray-700">{location.city}</p>
                        </div>
                      </div>

                      <div className="flex items-center mb-3">
                        <Phone className="h-5 w-5 text-red-600 mr-2" />
                        <a
                          href={`tel:${location.phone}`}
                          className="text-red-600 hover:text-red-800"
                        >
                          {location.phone}
                        </a>
                      </div>

                      <div className="flex items-center mb-3">
                        <Mail className="h-5 w-5 text-red-600 mr-2" />
                        <a
                          href={`mailto:${location.email}`}
                          className="text-red-600 hover:text-red-800 text-sm"
                        >
                          {location.email}
                        </a>
                      </div>
                    </div>

                    <div>
                      <div className="flex items-start mb-3">
                        <Clock className="h-5 w-5 text-red-600 mr-2 mt-0.5 flex-shrink-0" />
                        <div className="text-sm text-gray-700">
                          <p>{location.hours.weekdays}</p>
                          <p>{location.hours.saturday}</p>
                          <p>{location.hours.sunday}</p>
                        </div>
                      </div>

                      <p className="text-sm text-gray-600 mb-2">
                        <strong>Manager:</strong> {location.manager}
                      </p>
                    </div>
                  </div>

                  <div className="mb-4">
                    <h4 className="font-medium text-gray-900 mb-2">Services Available:</h4>
                    <div className="flex flex-wrap gap-2">
                      {location.services.map((service, index) => (
                        <span
                          key={index}
                          className="px-3 py-1 bg-red-100 text-red-800 text-sm rounded-full"
                        >
                          {service}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="bg-blue-50 p-3 rounded-md">
                    <p className="text-blue-800 text-sm">
                      <strong>Note:</strong> {location.specialNote}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Delivery Areas */}
        <div className="mt-16">
          <h2 className="text-3xl font-bold text-gray-900 mb-8 text-center">
            Delivery Service Areas
          </h2>

          <div className="bg-white rounded-lg shadow-md p-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {deliveryAreas.map((area, index) => (
                <div key={index} className="text-center">
                  <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Truck className="h-8 w-8 text-green-600" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-3">
                    {area.county}
                  </h3>
                  <ul className="text-gray-600 space-y-1">
                    {area.cities.map((city, cityIndex) => (
                      <li key={cityIndex}>{city}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            <div className="mt-8 pt-8 border-t text-center">
              <div className="flex items-center justify-center mb-4">
                <Car className="h-6 w-6 text-blue-600 mr-2" />
                <h3 className="text-lg font-semibold text-gray-900">
                  Outside Our Delivery Area?
                </h3>
              </div>
              <p className="text-gray-600 mb-4">
                We also serve customers throughout Kansas with special arrangements for larger orders.
                Contact us to discuss your needs.
              </p>
              <p className="text-sm text-gray-500">
                Delivery fee: $5.99 (Free delivery on orders over $75)
              </p>
            </div>
          </div>
        </div>

        {/* Emergency Contact */}
        <div className="mt-16 bg-red-50 rounded-lg p-8 text-center">
          <h3 className="text-2xl font-bold text-gray-900 mb-4">
            Need Immediate Assistance?
          </h3>
          <p className="text-gray-600 mb-6">
            For urgent orders, same-day delivery requests, or processing emergencies,
            call our main location directly.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a
              href="tel:(620)321-4567"
              className="bg-red-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-red-700 transition-colors inline-flex items-center justify-center"
            >
              <Phone className="mr-2 h-5 w-5" />
              Call El Dorado: (620) 321-4567
            </a>
            <div className="text-sm text-gray-600 self-center">
              Available during business hours: Mon-Fri 8AM-6PM
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContactPage;