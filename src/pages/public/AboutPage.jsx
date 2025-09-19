import React from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  Users,
  Clock,
  MapPin,
  Heart,
  Star,
  Truck,
  Shield,
  ChefHat,
  ArrowRight
} from 'lucide-react';

const AboutPage = () => {
  const milestones = [
    { year: '1950', event: 'Walnut Valley Meat Market founded by John and Mary Thompson' },
    { year: '1967', event: 'Expanded to include custom processing services for local farmers' },
    { year: '1985', event: 'Second generation takes over - Mike and Susan Thompson' },
    { year: '1998', event: 'Opened first retail location in Winfield' },
    { year: '2010', event: 'Added Arkansas City outpost for expanded service area' },
    { year: '2018', event: 'Third generation joins - David Thompson' },
    { year: '2023', event: 'Launched online ordering and home delivery services' },
    { year: '2024', event: 'Expanded to Wichita Farmers Market presence' }
  ];

  const values = [
    {
      icon: <Award className="h-8 w-8 text-red-600" />,
      title: 'Quality First',
      description: 'We never compromise on quality. Every cut meets our family\'s high standards before it reaches your table.'
    },
    {
      icon: <Users className="h-8 w-8 text-red-600" />,
      title: 'Family Tradition',
      description: 'Three generations of butcher expertise, passed down through our family and shared with our community.'
    },
    {
      icon: <Heart className="h-8 w-8 text-red-600" />,
      title: 'Community Focus',
      description: 'Supporting local Kansas farmers and families is at the heart of everything we do.'
    },
    {
      icon: <Shield className="h-8 w-8 text-red-600" />,
      title: 'Food Safety',
      description: 'USDA-inspected facilities with the highest safety standards and rigorous quality control.'
    }
  ];

  const teamMembers = [
    {
      name: 'David Thompson',
      title: 'Owner & Master Butcher',
      experience: '25+ years',
      description: 'Third-generation owner with expertise in custom cuts and traditional butchery techniques.',
      image: '/images/team/david-thompson.jpg'
    },
    {
      name: 'Sarah Martinez',
      title: 'Head of Operations',
      experience: '15+ years',
      description: 'Oversees quality control and manages our four-location operation with precision.',
      image: '/images/team/sarah-martinez.jpg'
    },
    {
      name: 'Jim Wilson',
      title: 'Senior Butcher',
      experience: '20+ years',
      description: 'Specializes in premium cuts and custom processing for both retail and wholesale customers.',
      image: '/images/team/jim-wilson.jpg'
    },
    {
      name: 'Maria Rodriguez',
      title: 'Customer Service Manager',
      experience: '12+ years',
      description: 'Ensures every customer receives exceptional service and personalized attention.',
      image: '/images/team/maria-rodriguez.jpg'
    }
  ];

  const stats = [
    { number: '75+', label: 'Years Serving Kansas', icon: <Clock className="h-6 w-6" /> },
    { number: '10,000+', label: 'Happy Customers', icon: <Users className="h-6 w-6" /> },
    { number: '50+', label: 'Local Farm Partners', icon: <Heart className="h-6 w-6" /> },
    { number: '4', label: 'Locations', icon: <MapPin className="h-6 w-6" /> }
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-red-900 to-red-700 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              Meet Us
              <span className="block text-red-200">Kansas Tradition Since 1950</span>
            </h1>
            <p className="text-xl md:text-2xl mb-8 max-w-3xl mx-auto">
              Three generations of the Thompson family have been serving Kansas with
              premium meats, expert butchery, and unwavering commitment to quality.
            </p>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="flex justify-center items-center mb-4">
                  <div className="bg-red-100 p-3 rounded-full text-red-600">
                    {stat.icon}
                  </div>
                </div>
                <div className="text-3xl md:text-4xl font-bold text-red-800 mb-2">
                  {stat.number}
                </div>
                <div className="text-gray-600 font-medium">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Our Story Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">
                Our Story
              </h2>
              <div className="space-y-6 text-gray-600 text-lg">
                <p>
                  In 1950, John and Mary Thompson opened a small meat market in El Dorado, Kansas,
                  with a simple mission: provide the community with the highest quality meats
                  from local farmers they knew and trusted.
                </p>
                <p>
                  What started as a single storefront has grown into a four-location operation
                  serving Butler, Cowley, and Sedgwick counties. But our commitment remains the same -
                  treating every customer like family and every cut like it's going to our own table.
                </p>
                <p>
                  Today, the third generation of Thompsons continues the tradition, combining
                  time-honored butchery techniques with modern convenience like online ordering
                  and home delivery. We're proud to be Kansas-grown, family-owned, and
                  community-focused.
                </p>
              </div>
              <div className="mt-8">
                <Link
                  to="/products"
                  className="bg-red-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-red-700 transition-colors inline-flex items-center"
                >
                  Shop Our Products <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </div>
            </div>
            <div className="relative">
              <div className="aspect-w-4 aspect-h-3">
                <img
                  src="/images/about/family-story.jpg"
                  alt="Thompson family tradition"
                  className="rounded-lg shadow-lg object-cover w-full h-96"
                  onError={(e) => {
                    e.target.style.display = 'none';
                    e.target.nextSibling.style.display = 'flex';
                  }}
                />
                <div className="hidden w-full h-96 bg-gray-200 rounded-lg shadow-lg items-center justify-center">
                  <span className="text-gray-500">Thompson Family Legacy</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Timeline Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Our Journey
            </h2>
            <p className="text-xl text-gray-600">
              75 years of growth, innovation, and unwavering commitment to quality
            </p>
          </div>

          <div className="relative">
            {/* Timeline line */}
            <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-red-300 lg:left-1/2"></div>

            <div className="space-y-8">
              {milestones.map((milestone, index) => (
                <div key={index} className={`relative flex items-center ${
                  index % 2 === 0 ? 'lg:flex-row' : 'lg:flex-row-reverse'
                }`}>
                  {/* Timeline dot */}
                  <div className="absolute left-6 w-4 h-4 bg-red-600 rounded-full border-4 border-white lg:left-1/2 lg:transform lg:-translate-x-1/2"></div>

                  {/* Content */}
                  <div className={`ml-16 lg:ml-0 lg:w-1/2 ${
                    index % 2 === 0 ? 'lg:pr-16' : 'lg:pl-16'
                  }`}>
                    <div className="bg-white p-6 rounded-lg shadow-md">
                      <div className="text-2xl font-bold text-red-600 mb-2">{milestone.year}</div>
                      <p className="text-gray-700">{milestone.event}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Our Values
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              These core principles have guided our family business for over seven decades
              and continue to shape how we serve our community today.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {values.map((value, index) => (
              <div key={index} className="text-center">
                <div className="bg-red-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  {value.icon}
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">
                  {value.title}
                </h3>
                <p className="text-gray-600">
                  {value.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Meet Our Team
            </h2>
            <p className="text-xl text-gray-600">
              Expert butchers and dedicated staff committed to serving you the best
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {teamMembers.map((member, index) => (
              <div key={index} className="bg-white rounded-lg shadow-md overflow-hidden">
                <div className="h-64 bg-gray-200 flex items-center justify-center">
                  <img
                    src={member.image}
                    alt={member.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.style.display = 'none';
                      e.target.nextSibling.style.display = 'flex';
                    }}
                  />
                  <div className="hidden w-full h-full items-center justify-center">
                    <ChefHat className="h-16 w-16 text-gray-400" />
                  </div>
                </div>
                <div className="p-6">
                  <h3 className="text-xl font-semibold text-gray-900 mb-1">
                    {member.name}
                  </h3>
                  <p className="text-red-600 font-medium mb-2">{member.title}</p>
                  <p className="text-sm text-gray-500 mb-3">{member.experience} experience</p>
                  <p className="text-gray-600 text-sm">{member.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Quality Promise Section */}
      <section className="py-20 bg-red-800 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-6">
              Our Quality Promise
            </h2>
            <p className="text-xl max-w-3xl mx-auto">
              Every piece of meat that leaves our shop meets the same high standards
              we'd expect for our own family's table.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="bg-red-700 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Shield className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-semibold mb-3">USDA Inspected</h3>
              <p className="text-red-100">
                All our facilities meet or exceed USDA inspection standards for
                safety and cleanliness.
              </p>
            </div>

            <div className="text-center">
              <div className="bg-red-700 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Truck className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-semibold mb-3">Local Sourcing</h3>
              <p className="text-red-100">
                We partner with over 50 local Kansas farms to bring you the
                freshest, highest-quality meats.
              </p>
            </div>

            <div className="text-center">
              <div className="bg-red-700 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <ChefHat className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-semibold mb-3">Expert Butchery</h3>
              <p className="text-red-100">
                Three generations of butcher expertise ensure perfect cuts
                and handling every time.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Community Involvement */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Community Involvement
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Giving back to the Kansas communities that have supported us for over 75 years
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white p-6 rounded-lg shadow-md text-center">
              <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Heart className="h-8 w-8 text-green-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-3">
                Local Sponsorships
              </h3>
              <p className="text-gray-600">
                Proud sponsors of youth sports teams, school programs, and community
                events across Butler, Cowley, and Sedgwick counties.
              </p>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-md text-center">
              <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="h-8 w-8 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-3">
                Charity Partnerships
              </h3>
              <p className="text-gray-600">
                Regular donations to local food banks and fundraising support
                for community organizations and causes.
              </p>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-md text-center">
              <div className="bg-yellow-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Award className="h-8 w-8 text-yellow-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-3">
                Agricultural Support
              </h3>
              <p className="text-gray-600">
                Supporting local farmers through fair partnerships and promoting
                Kansas agriculture throughout our communities.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-red-800 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Experience the Walnut Valley Difference
          </h2>
          <p className="text-xl mb-8 max-w-2xl mx-auto">
            Join thousands of Kansas families who trust us for premium quality meats,
            expert service, and community values.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/order-online"
              className="bg-white text-red-800 px-8 py-4 rounded-lg font-semibold text-lg hover:bg-gray-100 transition-colors inline-flex items-center justify-center"
            >
              Start Shopping <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
            <Link
              to="/contact"
              className="border-2 border-white text-white px-8 py-4 rounded-lg font-semibold text-lg hover:bg-white hover:text-red-800 transition-colors"
            >
              Visit Our Locations
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default AboutPage;