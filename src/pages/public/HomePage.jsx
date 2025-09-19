import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useSEO } from '../../contexts/SEOContext';
import {
  ArrowRight,
  Star,
  Clock,
  MapPin,
  Award,
  Users,
  Phone,
  Truck
} from 'lucide-react';

const HomePage = () => {
  const { updateSEO, updateBreadcrumbSchema } = useSEO();

  useEffect(() => {
    updateSEO({
      title: 'Walnut Valley Meat Market | Premium Kansas Meats Since 1950',
      description: 'Premium quality meats from Kansas farms. Family-owned butcher shop serving Butler, Cowley & Sedgwick counties with fresh beef, pork, chicken, and custom processing since 1950.',
      keywords: 'kansas meat market, fresh beef, local butcher, meat processing, el dorado ks, winfield ks, premium meats, family owned',
      url: 'https://www.walnutvalleypacking.com',
      type: 'website'
    });

    updateBreadcrumbSchema([
      { name: 'Home', path: '/' }
    ]);
  }, [updateSEO, updateBreadcrumbSchema]);
  const features = [
    {
      icon: <Award className="h-8 w-8 text-red-600" />,
      title: "Premium Quality",
      description: "USDA inspected, locally sourced premium meats from trusted Kansas farms."
    },
    {
      icon: <Users className="h-8 w-8 text-red-600" />,
      title: "Family Owned",
      description: "Serving Kansas families since 1950 with traditional butcher expertise."
    },
    {
      icon: <Truck className="h-8 w-8 text-red-600" />,
      title: "Local Delivery",
      description: "Fresh delivery across Butler, Cowley, and Sedgwick counties."
    },
    {
      icon: <Clock className="h-8 w-8 text-red-600" />,
      title: "Always Fresh",
      description: "Cut fresh daily with same-day processing and packaging."
    }
  ];

  const testimonials = [
    {
      name: "Sarah Johnson",
      location: "El Dorado, KS",
      rating: 5,
      text: "Best meat quality in Kansas! Been shopping here for 15 years and never disappointed."
    },
    {
      name: "Mike Peterson",
      location: "Winfield, KS",
      rating: 5,
      text: "Their custom cuts are perfect for our family BBQs. Great customer service too!"
    },
    {
      name: "Lisa Chen",
      location: "Wichita, KS",
      rating: 5,
      text: "Love the convenience of online ordering. Fresh meat delivered right to my door!"
    }
  ];

  const quickStats = [
    { number: "75+", label: "Years in Business" },
    { number: "10k+", label: "Happy Customers" },
    { number: "4", label: "Locations" },
    { number: "3", label: "Counties Served" }
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-r from-red-900 to-red-700 text-white">
        <div className="absolute inset-0 bg-black opacity-20"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              Premium Kansas Meats
              <span className="block text-red-200">Delivered Fresh</span>
            </h1>
            <p className="text-xl md:text-2xl mb-8 max-w-3xl mx-auto">
              Family-owned since 1950, serving Butler, Cowley, and Sedgwick counties
              with the finest locally-sourced meats and expert butcher services.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/order-online"
                className="bg-white text-red-800 px-8 py-4 rounded-lg font-semibold text-lg hover:bg-gray-100 transition-colors inline-flex items-center justify-center"
              >
                Order Online <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
              <Link
                to="/products"
                className="border-2 border-white text-white px-8 py-4 rounded-lg font-semibold text-lg hover:bg-white hover:text-red-800 transition-colors"
              >
                View Products
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {quickStats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-3xl md:text-4xl font-bold text-red-800 mb-2">
                  {stat.number}
                </div>
                <div className="text-gray-600 font-medium">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Why Choose Walnut Valley?
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Three generations of expertise, bringing you the finest meats with
              unmatched quality and service.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="text-center group">
                <div className="bg-red-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-red-100 transition-colors">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  {feature.title}
                </h3>
                <p className="text-gray-600">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products Preview */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Featured Products
            </h2>
            <p className="text-xl text-gray-600">
              From premium steaks to specialty sausages, we have everything for your table.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
            <div className="bg-white rounded-lg shadow-lg overflow-hidden">
              <div className="h-48 bg-gray-200 flex items-center justify-center">
                <span className="text-gray-500">Premium Ribeye Steaks</span>
              </div>
              <div className="p-6">
                <h3 className="text-xl font-semibold mb-2">Premium Ribeye Steaks</h3>
                <p className="text-gray-600 mb-4">
                  Hand-cut, premium marbled ribeye steaks from local Kansas beef.
                </p>
                <div className="text-lg font-bold text-red-800">Starting at $24.99/lb</div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-lg overflow-hidden">
              <div className="h-48 bg-gray-200 flex items-center justify-center">
                <span className="text-gray-500">Ground Beef Variety</span>
              </div>
              <div className="p-6">
                <h3 className="text-xl font-semibold mb-2">Fresh Ground Beef</h3>
                <p className="text-gray-600 mb-4">
                  Daily ground beef in multiple fat percentages, never frozen.
                </p>
                <div className="text-lg font-bold text-red-800">Starting at $6.99/lb</div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-lg overflow-hidden">
              <div className="h-48 bg-gray-200 flex items-center justify-center">
                <span className="text-gray-500">Specialty Sausages</span>
              </div>
              <div className="p-6">
                <h3 className="text-xl font-semibold mb-2">Artisan Sausages</h3>
                <p className="text-gray-600 mb-4">
                  House-made sausages with traditional and unique flavor profiles.
                </p>
                <div className="text-lg font-bold text-red-800">Starting at $8.99/lb</div>
              </div>
            </div>
          </div>

          <div className="text-center">
            <Link
              to="/products"
              className="bg-red-800 text-white px-8 py-3 rounded-lg font-semibold hover:bg-red-900 transition-colors inline-flex items-center"
            >
              View All Products <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              What Our Customers Say
            </h2>
            <p className="text-xl text-gray-600">
              Trusted by thousands of Kansas families for over 75 years.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <div key={index} className="bg-white p-6 rounded-lg shadow-lg">
                <div className="flex items-center mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className="h-5 w-5 text-yellow-400 fill-current" />
                  ))}
                </div>
                <p className="text-gray-600 mb-4 italic">
                  "{testimonial.text}"
                </p>
                <div className="font-semibold text-gray-900">{testimonial.name}</div>
                <div className="text-sm text-gray-500 flex items-center">
                  <MapPin className="h-4 w-4 mr-1" />
                  {testimonial.location}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-red-800 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Ready to Order Premium Kansas Meats?
          </h2>
          <p className="text-xl mb-8 max-w-2xl mx-auto">
            Start your order online for pickup or delivery. Fresh, quality meats
            delivered to your door across Butler, Cowley, and Sedgwick counties.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/order-online"
              className="bg-white text-red-800 px-8 py-4 rounded-lg font-semibold text-lg hover:bg-gray-100 transition-colors inline-flex items-center justify-center"
            >
              Start Your Order <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
            <a
              href="tel:(620)555-0123"
              className="border-2 border-white text-white px-8 py-4 rounded-lg font-semibold text-lg hover:bg-white hover:text-red-800 transition-colors inline-flex items-center justify-center"
            >
              <Phone className="mr-2 h-5 w-5" />
              Call (620) 555-0123
            </a>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;