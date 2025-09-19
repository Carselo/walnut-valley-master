import React, { createContext, useContext, useEffect } from 'react';

const SEOContext = createContext();

const defaultSEO = {
  title: 'Walnut Valley Meat Market | Premium Quality Meats in Kansas',
  description: 'Walnut Valley Meat Market offers premium quality meats, custom processing, and wholesale options in Butler, Cowley, and Sedgwick Counties, Kansas. Family-owned since 1950.',
  keywords: 'meat market, kansas, butler county, cowley county, sedgwick county, custom processing, wholesale meat, beef, pork, chicken, family owned',
  author: 'Walnut Valley Meat Market',
  image: '/images/walnut-valley-logo.jpg',
  url: 'https://www.walnutvalleypacking.com',
  type: 'website',
  locale: 'en_US',
  siteName: 'Walnut Valley Meat Market'
};

const localSEO = {
  businessName: 'Walnut Valley Meat Market',
  address: {
    streetAddress: '123 Main Street',
    addressLocality: 'Winfield',
    addressRegion: 'KS',
    postalCode: '67156',
    addressCountry: 'US'
  },
  phone: '+1-620-555-0123',
  email: 'info@walnutvalleypacking.com',
  hours: {
    monday: '8:00-17:00',
    tuesday: '8:00-17:00',
    wednesday: '8:00-17:00',
    thursday: '8:00-17:00',
    friday: '8:00-17:00',
    saturday: '8:00-14:00',
    sunday: 'closed'
  },
  coordinates: {
    latitude: '37.2403',
    longitude: '-96.9956'
  },
  serviceAreas: [
    'Butler County, KS',
    'Cowley County, KS',
    'Sedgwick County, KS',
    'Winfield, KS',
    'El Dorado, KS',
    'Arkansas City, KS',
    'Wichita, KS'
  ]
};

export const SEOProvider = ({ children }) => {
  const updateSEO = (seoData) => {
    const seo = { ...defaultSEO, ...seoData };

    // Update document title
    document.title = seo.title;

    // Update meta tags
    updateMetaTag('description', seo.description);
    updateMetaTag('keywords', seo.keywords);
    updateMetaTag('author', seo.author);

    // Open Graph tags
    updateMetaTag('og:title', seo.title, 'property');
    updateMetaTag('og:description', seo.description, 'property');
    updateMetaTag('og:image', seo.image, 'property');
    updateMetaTag('og:url', seo.url, 'property');
    updateMetaTag('og:type', seo.type, 'property');
    updateMetaTag('og:locale', seo.locale, 'property');
    updateMetaTag('og:site_name', seo.siteName, 'property');

    // Twitter Card tags
    updateMetaTag('twitter:card', 'summary_large_image');
    updateMetaTag('twitter:title', seo.title);
    updateMetaTag('twitter:description', seo.description);
    updateMetaTag('twitter:image', seo.image);

    // Local Business Schema
    updateLocalBusinessSchema();
  };

  const updateMetaTag = (name, content, attribute = 'name') => {
    let tag = document.querySelector(`meta[${attribute}="${name}"]`);
    if (!tag) {
      tag = document.createElement('meta');
      tag.setAttribute(attribute, name);
      document.head.appendChild(tag);
    }
    tag.setAttribute('content', content);
  };

  const updateLocalBusinessSchema = () => {
    const baseSchema = {
      "@context": "https://schema.org",
      "@type": ["LocalBusiness", "FoodEstablishment", "ButcherShop"],
      "@id": `${defaultSEO.url}#LocalBusiness`,
      "name": localSEO.businessName,
      "alternateName": "Walnut Valley Packing",
      "description": defaultSEO.description,
      "url": defaultSEO.url,
      "telephone": localSEO.phone,
      "email": localSEO.email,
      "foundingDate": "1950",
      "founder": {
        "@type": "Person",
        "name": "John Thompson"
      },
      "address": {
        "@type": "PostalAddress",
        "streetAddress": localSEO.address.streetAddress,
        "addressLocality": localSEO.address.addressLocality,
        "addressRegion": localSEO.address.addressRegion,
        "postalCode": localSEO.address.postalCode,
        "addressCountry": localSEO.address.addressCountry
      },
      "geo": {
        "@type": "GeoCoordinates",
        "latitude": localSEO.coordinates.latitude,
        "longitude": localSEO.coordinates.longitude
      },
      "openingHours": [
        "Mo-Fr 08:00-17:00",
        "Sa 08:00-14:00"
      ],
      "areaServed": localSEO.serviceAreas.map(area => ({
        "@type": "Place",
        "name": area
      })),
      "servesCuisine": ["American", "Barbecue"],
      "currenciesAccepted": "USD",
      "paymentAccepted": ["Cash", "Credit Card", "Debit Card"],
      "priceRange": "$$",
      "hasOfferCatalog": {
        "@type": "OfferCatalog",
        "name": "Premium Meat Products",
        "itemListElement": [
          {
            "@type": "Offer",
            "itemOffered": {
              "@type": "Product",
              "name": "Premium Beef Cuts",
              "category": "Fresh Beef",
              "description": "Hand-cut premium beef from local Kansas farms"
            }
          },
          {
            "@type": "Offer",
            "itemOffered": {
              "@type": "Product",
              "name": "Fresh Pork Products",
              "category": "Fresh Pork",
              "description": "Farm-fresh pork from local suppliers"
            }
          },
          {
            "@type": "Offer",
            "itemOffered": {
              "@type": "Product",
              "name": "Fresh Poultry",
              "category": "Fresh Chicken",
              "description": "Locally-raised, free-range poultry"
            }
          },
          {
            "@type": "Offer",
            "itemOffered": {
              "@type": "Product",
              "name": "Custom Sausages",
              "category": "Specialty Meats",
              "description": "House-made sausages with traditional and unique flavors"
            }
          }
        ]
      },
      "additionalProperty": [
        {
          "@type": "PropertyValue",
          "name": "Specialties",
          "value": "Custom Processing, Wholesale, Retail Sales, Home Delivery"
        },
        {
          "@type": "PropertyValue",
          "name": "Established",
          "value": "1950"
        },
        {
          "@type": "PropertyValue",
          "name": "Generation",
          "value": "Third-generation family owned"
        }
      ],
      "sameAs": [
        "https://facebook.com/walnutvalleymeatmarket",
        "https://instagram.com/walnutvalleymeatmarket"
      ]
    };

    updateJSONLDSchema('LocalBusiness', baseSchema);
  };

  const updateJSONLDSchema = (id, schema) => {
    let scriptTag = document.querySelector(`script[data-schema="${id}"]`);
    if (!scriptTag) {
      scriptTag = document.createElement('script');
      scriptTag.type = 'application/ld+json';
      scriptTag.setAttribute('data-schema', id);
      document.head.appendChild(scriptTag);
    }
    scriptTag.textContent = JSON.stringify(schema);
  };

  const updateProductSchema = (product) => {
    const productSchema = {
      "@context": "https://schema.org",
      "@type": "Product",
      "@id": `${defaultSEO.url}/products/${product.id}#Product`,
      "name": product.name,
      "description": product.description,
      "category": product.category,
      "brand": {
        "@type": "Brand",
        "name": localSEO.businessName
      },
      "offers": {
        "@type": "Offer",
        "price": product.price,
        "priceCurrency": "USD",
        "availability": product.inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
        "seller": {
          "@type": "Organization",
          "@id": `${defaultSEO.url}#LocalBusiness`
        }
      }
    };

    updateJSONLDSchema(`Product-${product.id}`, productSchema);
  };

  const updateBreadcrumbSchema = (breadcrumbs) => {
    const breadcrumbSchema = {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      "itemListElement": breadcrumbs.map((crumb, index) => ({
        "@type": "ListItem",
        "position": index + 1,
        "name": crumb.name,
        "item": `${defaultSEO.url}${crumb.path}`
      }))
    };

    updateJSONLDSchema('Breadcrumbs', breadcrumbSchema);
  };

  const value = {
    updateSEO,
    updateProductSchema,
    updateBreadcrumbSchema,
    defaultSEO,
    localSEO
  };

  // Set default SEO on mount
  useEffect(() => {
    updateSEO(defaultSEO);
  }, []);

  return (
    <SEOContext.Provider value={value}>
      {children}
    </SEOContext.Provider>
  );
};

export const useSEO = () => {
  const context = useContext(SEOContext);
  if (!context) {
    throw new Error('useSEO must be used within a SEOProvider');
  }
  return context;
};