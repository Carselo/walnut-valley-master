import React from 'react';
import { Link } from 'react-router-dom';
import {
  Scissors,
  Package,
  Truck,
  Calendar,
  Clock,
  Users,
  Award,
  ChefHat,
  ShoppingCart,
  Phone,
  ArrowRight,
  CheckCircle,
  Star,
  MapPin
} from 'lucide-react';

const ServicesPage = () => {
  const mainServices = [
    {
      icon: <Scissors className="h-12 w-12 text-red-600" />,
      title: 'Custom Butchery',
      subtitle: 'Expert cuts tailored to your needs',
      description: 'Our master butchers provide custom cutting services for any occasion. From special event portions to family meal prep, we cut meat exactly how you want it.',
      features: [
        'Custom portion sizes',
        'Special occasion cuts',
        'Thickness specifications',
        'Trimming preferences',
        'Packaging options'
      ],
      pricing: 'Starting at $2.50/lb processing fee',
      availability: 'Available at El Dorado and Winfield locations'
    },
    {
      icon: <Package className="h-12 w-12 text-red-600" />,
      title: 'Meat Processing',
      subtitle: 'Full-service processing for farmers',
      description: 'Complete processing services for local farmers and ranchers. From field to freezer, we handle your livestock with care and expertise.',
      features: [
        'USDA-inspected processing',
        'Hanging and aging',
        'Custom cut sheets',
        'Vacuum packaging',
        'Freezer ready preparation'
      ],
      pricing: 'Call for current processing rates',
      availability: 'El Dorado main facility only'
    },
    {
      icon: <Truck className="h-12 w-12 text-red-600" />,
      title: 'Home Delivery',
      subtitle: 'Fresh meats delivered to your door',
      description: 'Convenient home delivery service across Butler, Cowley, and Sedgwick counties. Fresh, quality meats delivered on your schedule.',
      features: [
        'Same-day delivery available',
        'Insulated transport',
        'Contactless delivery options',
        'Delivery tracking',
        'Flexible scheduling'
      ],
      pricing: '$5.99 delivery fee, free over $75',
      availability: 'Butler, Cowley, and Sedgwick counties'
    },
    {
      icon: <Calendar className="h-12 w-12 text-red-600" />,
      title: 'Special Orders',
      subtitle: 'Hard-to-find cuts and specialty items',
      description: 'Don\'t see what you need? We can special order almost any cut or specialty meat product with advance notice.',
      features: [
        'Exotic and game meats',
        'Specialty sausages',
        'Large quantity orders',
        'Holiday specialties',
        'Ethnic cuisine cuts'
      ],
      pricing: 'Pricing varies by item',
      availability: 'All locations with 48-72 hour notice'
    }
  ];

  const additionalServices = [
    {
      icon: <ChefHat className="h-8 w-8 text-blue-600" />,
      title: 'Cooking Consultation',
      description: 'Free advice on preparation methods, cooking times, and recipe suggestions.'
    },
    {
      icon: <Users className="h-8 w-8 text-green-600" />,
      title: 'Bulk Orders',
      description: 'Special pricing for restaurants, caterers, and large family orders.'
    },
    {
      icon: <Award className="h-8 w-8 text-purple-600" />,
      title: 'Quality Guarantee',
      description: '100% satisfaction guarantee on all products and services.'
    },
    {
      icon: <ShoppingCart className="h-8 w-8 text-orange-600" />,
      title: 'Online Ordering',
      description: 'Convenient online ordering with pickup or delivery options.'
    }
  ];

  const processSteps = [
    {
      step: 1,
      title: 'Contact Us',
      description: 'Call or visit to discuss your needs and get a quote.',
      icon: <Phone className="h-6 w-6" />
    },
    {
      step: 2,
      title: 'Schedule Service',
      description: 'Book your appointment or delivery time.',
      icon: <Calendar className="h-6 w-6" />
    },
    {
      step: 3,
      title: 'Expert Processing',
      description: 'Our skilled butchers handle your order with care.',
      icon: <Scissors className="h-6 w-6" />
    },
    {
      step: 4,
      title: 'Quality Check',
      description: 'Every order is inspected before packaging.',
      icon: <CheckCircle className="h-6 w-6" />
    },
    {
      step: 5,
      title: 'Pickup/Delivery',
      description: 'Receive your perfectly prepared meats.',
      icon: <Package className="h-6 w-6" />
    }
  ];

  const testimonials = [
    {
      name: 'Tom Miller',
      business: 'Miller Family Ranch',
      location: 'Butler County, KS',
      text: 'Been using Walnut Valley for processing our cattle for over 20 years. Professional, reliable, and the quality is always outstanding.',
      rating: 5
    },
    {
      name: 'Lisa Chen',
      business: 'Homemaker',
      location: 'Wichita, KS',
      text: 'The delivery service is a game-changer for our family. Fresh meat delivered right to our door - couldn\'t ask for better service!',
      rating: 5
    },
    {
      name: 'Chef Roberto Martinez',
      business: 'El Dorado Bistro',
      location: 'El Dorado, KS',
      text: 'Their custom cutting service helps me serve the best dishes to my customers. True professionals who understand food service needs.',
      rating: 5
    }
  ];

  const locationServices = [
    {
      name: 'El Dorado (Main Location)',
      address: '123 Main Street, El Dorado, KS 67042',
      phone: '(620) 321-4567',
      services: ['Custom Butchery', 'Meat Processing', 'Home Delivery', 'Special Orders', 'Retail Sales'],
      specialties: ['USDA Processing', 'Large Volume Orders', 'Farmer Services']
    },
    {
      name: 'Winfield Retail Store',
      address: '456 Oak Avenue, Winfield, KS 67156',
      phone: '(620) 221-3456',
      services: ['Custom Butchery', 'Home Delivery', 'Special Orders', 'Retail Sales'],
      specialties: ['Family Packs', 'Weekly Specials', 'Meal Planning']
    },
    {
      name: 'Arkansas City Outpost',
      address: '789 Summit Street, Arkansas City, KS 67005',
      phone: '(620) 442-5678',
      services: ['Special Orders', 'Retail Sales'],
      specialties: ['Pre-Orders', 'Community Events', 'Local Delivery']
    },
    {
      name: 'Wichita Farmers Market',
      address: 'Century II, 225 W Douglas Ave, Wichita, KS 67202',
      phone: '(316) 268-4567',
      services: ['Retail Sales', 'Special Orders'],
      specialties: ['Market Specials', 'Sample Tastings', 'Weekend Service']
    }
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-red-900 to-red-700 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              Our Services
              <span className="block text-red-200">Expert Care for Every Cut</span>
            </h1>
            <p className="text-xl md:text-2xl mb-8 max-w-3xl mx-auto">
              From custom butchery to home delivery, we provide comprehensive meat services
              tailored to your needs with three generations of expertise.
            </p>
          </div>
        </div>
      </section>

      {/* Main Services */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Our Core Services
            </h2>
            <p className="text-xl text-gray-600">
              Comprehensive meat services from processing to delivery
            </p>
          </div>

          <div className="space-y-16">
            {mainServices.map((service, index) => (
              <div key={index} className={`grid grid-cols-1 lg:grid-cols-2 gap-12 items-center ${
                index % 2 === 1 ? 'lg:grid-flow-col-dense' : ''
              }`}>
                <div className={index % 2 === 1 ? 'lg:col-start-2' : ''}>
                  <div className="bg-red-50 w-20 h-20 rounded-full flex items-center justify-center mb-6">
                    {service.icon}
                  </div>
                  <h3 className="text-3xl font-bold text-gray-900 mb-2">
                    {service.title}
                  </h3>
                  <p className="text-xl text-red-600 mb-4">{service.subtitle}</p>
                  <p className="text-gray-600 text-lg mb-6">{service.description}</p>

                  <div className="mb-6">
                    <h4 className="font-semibold text-gray-900 mb-3">What's Included:</h4>
                    <ul className="space-y-2">
                      {service.features.map((feature, featureIndex) => (
                        <li key={featureIndex} className="flex items-center">
                          <CheckCircle className="h-5 w-5 text-green-600 mr-3" />
                          <span className="text-gray-700">{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-2 mb-6">
                    <p className="text-sm font-medium text-gray-900">
                      Pricing: <span className="text-red-600">{service.pricing}</span>
                    </p>
                    <p className="text-sm text-gray-600">
                      <MapPin className="inline h-4 w-4 mr-1" />
                      {service.availability}
                    </p>
                  </div>
                </div>

                <div className={index % 2 === 1 ? 'lg:col-start-1' : ''}>
                  <div className="aspect-w-16 aspect-h-10">
                    <img
                      src={`/images/services/${service.title.toLowerCase().replace(' ', '-')}.jpg`}
                      alt={service.title}
                      className="rounded-lg shadow-lg object-cover w-full h-80"
                      onError={(e) => {
                        e.target.style.display = 'none';
                        e.target.nextSibling.style.display = 'flex';
                      }}
                    />
                    <div className="hidden w-full h-80 bg-gray-200 rounded-lg shadow-lg items-center justify-center">
                      <div className="text-center">
                        {service.icon}
                        <p className="text-gray-500 mt-4">{service.title}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Process Steps */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              How It Works
            </h2>
            <p className="text-xl text-gray-600">
              Simple steps to get the exact meat services you need
            </p>
          </div>

          <div className="relative">
            {/* Process line */}
            <div className="hidden md:block absolute top-16 left-0 right-0 h-0.5 bg-red-300"></div>

            <div className="grid grid-cols-1 md:grid-cols-5 gap-8">
              {processSteps.map((step, index) => (
                <div key={index} className="relative text-center">
                  <div className="bg-red-600 text-white w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4 relative z-10">
                    {step.icon}
                  </div>
                  <div className="bg-red-600 text-white text-sm font-bold w-6 h-6 rounded-full flex items-center justify-center mx-auto mb-3 -mt-2 relative z-10">
                    {step.step}
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    {step.title}
                  </h3>
                  <p className="text-gray-600">{step.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Additional Services */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Additional Services
            </h2>
            <p className="text-xl text-gray-600">
              Extra value-added services to enhance your experience
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {additionalServices.map((service, index) => (
              <div key={index} className="text-center bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow">
                <div className="mb-4">
                  {service.icon}
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">
                  {service.title}
                </h3>
                <p className="text-gray-600">{service.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Service Locations */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Service Locations
            </h2>
            <p className="text-xl text-gray-600">
              Different services available at each of our four locations
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {locationServices.map((location, index) => (
              <div key={index} className="bg-white rounded-lg shadow-md p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-2">
                  {location.name}
                </h3>
                <div className="space-y-2 mb-4">
                  <p className="flex items-center text-gray-600">
                    <MapPin className="h-4 w-4 mr-2" />
                    {location.address}
                  </p>
                  <p className="flex items-center text-gray-600">
                    <Phone className="h-4 w-4 mr-2" />
                    {location.phone}
                  </p>
                </div>

                <div className="mb-4">
                  <h4 className="font-semibold text-gray-900 mb-2">Services Available:</h4>
                  <div className="flex flex-wrap gap-2">
                    {location.services.map((service, serviceIndex) => (
                      <span
                        key={serviceIndex}
                        className="px-3 py-1 bg-red-100 text-red-800 text-sm rounded-full"
                      >
                        {service}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold text-gray-900 mb-2">Specialties:</h4>
                  <ul className="text-sm text-gray-600">
                    {location.specialties.map((specialty, specialtyIndex) => (
                      <li key={specialtyIndex} className="flex items-center">
                        <Star className="h-3 w-3 text-yellow-500 mr-2" />
                        {specialty}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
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
              Trusted by farmers, families, and food service professionals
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
                <div>
                  <div className="font-semibold text-gray-900">{testimonial.name}</div>
                  <div className="text-sm text-red-600">{testimonial.business}</div>
                  <div className="text-sm text-gray-500 flex items-center">
                    <MapPin className="h-3 w-3 mr-1" />
                    {testimonial.location}
                  </div>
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
            Ready to Experience Our Services?
          </h2>
          <p className="text-xl mb-8 max-w-2xl mx-auto">
            Contact us today to discuss your meat service needs. Our experts are ready
            to provide you with personalized solutions.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/contact"
              className="bg-white text-red-800 px-8 py-4 rounded-lg font-semibold text-lg hover:bg-gray-100 transition-colors inline-flex items-center justify-center"
            >
              Contact Us <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
            <Link
              to="/order-online"
              className="border-2 border-white text-white px-8 py-4 rounded-lg font-semibold text-lg hover:bg-white hover:text-red-800 transition-colors"
            >
              Start Online Order
            </Link>
          </div>

          <div className="mt-12 pt-8 border-t border-red-700">
            <p className="text-lg mb-4">Need immediate assistance?</p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center text-center">
              <a
                href="tel:(620)321-4567"
                className="flex items-center justify-center hover:text-red-200 transition-colors"
              >
                <Phone className="h-5 w-5 mr-2" />
                El Dorado: (620) 321-4567
              </a>
              <a
                href="tel:(620)221-3456"
                className="flex items-center justify-center hover:text-red-200 transition-colors"
              >
                <Phone className="h-5 w-5 mr-2" />
                Winfield: (620) 221-3456
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default ServicesPage;