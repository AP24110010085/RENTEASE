import { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { Search, MapPin, DollarSign, Home as HomeIcon } from 'lucide-react';

const Home = () => {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    location: '',
    minPrice: '',
    maxPrice: ''
  });

  const fetchProperties = async () => {
    try {
      setLoading(true);
      const query = new URLSearchParams(filters).toString();
      const { data } = await axios.get(`/api/properties?${query}`);
      setProperties(data);
    } catch (error) {
      console.error('Error fetching properties', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProperties();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchProperties();
  };

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <div className="bg-primary text-white py-20 px-4 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full opacity-10 bg-[url('https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&q=80&w=2000')] bg-cover bg-center"></div>
        <div className="max-w-7xl mx-auto relative z-10">
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-4">
            Find Your Perfect Home
          </h1>
          <p className="text-xl md:text-2xl text-indigo-100 max-w-2xl mb-10">
            Discover thousands of rental properties that fit your lifestyle and budget.
          </p>

          {/* Search Bar */}
          <form onSubmit={handleSearch} className="bg-white rounded-lg p-2 shadow-xl max-w-5xl flex flex-col md:flex-row gap-2">
            <div className="flex-[2] flex items-center border-b md:border-b-0 md:border-r border-gray-200 px-4 py-3">
              <MapPin className="text-gray-400 mr-2 w-5 h-5" />
              <input
                type="text"
                placeholder="City, neighborhood, or zip"
                className="w-full text-gray-900 focus:outline-none placeholder-gray-400"
                value={filters.location}
                onChange={(e) => setFilters({...filters, location: e.target.value})}
              />
            </div>
            <div className="flex-1 flex items-center border-b md:border-b-0 md:border-r border-gray-200 px-4 py-3">
              <DollarSign className="text-gray-400 mr-1 w-5 h-5" />
              <input
                type="number"
                placeholder="Min Price"
                className="w-full text-gray-900 focus:outline-none placeholder-gray-400"
                value={filters.minPrice}
                onChange={(e) => setFilters({...filters, minPrice: e.target.value})}
              />
            </div>
            <div className="flex-1 flex items-center px-4 py-3">
              <DollarSign className="text-gray-400 mr-1 w-5 h-5" />
              <input
                type="number"
                placeholder="Max Price"
                className="w-full text-gray-900 focus:outline-none placeholder-gray-400"
                value={filters.maxPrice}
                onChange={(e) => setFilters({...filters, maxPrice: e.target.value})}
              />
            </div>
            <button
              type="submit"
              className="bg-secondary hover:bg-emerald-600 text-white font-bold py-3 px-8 rounded-md transition-colors flex items-center justify-center gap-2"
            >
              <Search className="w-5 h-5" /> Search
            </button>
          </form>
        </div>
      </div>

      {/* Listings Section */}
      <div className="max-w-7xl mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold text-gray-900 mb-8">Latest Properties</h2>
        
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          </div>
        ) : properties.length === 0 ? (
          <div className="text-center py-20 text-gray-500 text-lg">
            No properties found matching your criteria.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {properties.map((property) => (
              <Link to={`/property/${property._id}`} key={property._id} className="bg-white rounded-xl shadow-sm hover:shadow-xl transition-shadow overflow-hidden border border-gray-100 flex flex-col">
                <div className="h-56 overflow-hidden relative">
                  {property.images && property.images.length > 0 ? (
                    <img
                      src={property.images[0]}
                      alt={property.title}
                      className="w-full h-full object-cover transform hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                      <HomeIcon className="w-12 h-12 text-gray-400" />
                    </div>
                  )}
                  <div className="absolute top-4 right-4 bg-white px-3 py-1 rounded-full font-bold text-primary shadow-sm">
                    ${property.price}/mo
                  </div>
                </div>
                <div className="p-6 flex-grow flex flex-col">
                  <h3 className="text-xl font-bold text-gray-900 mb-2 truncate">{property.title}</h3>
                  <div className="flex items-center text-gray-500 mb-4 text-sm">
                    <MapPin className="w-4 h-4 mr-1" />
                    <span className="truncate">{property.location}</span>
                  </div>
                  <p className="text-gray-600 line-clamp-2 text-sm flex-grow mb-4">
                    {property.description}
                  </p>
                  <div className="flex flex-wrap gap-2 mt-auto">
                    {property.amenities && property.amenities.slice(0, 3).map((amenity, idx) => (
                      <span key={idx} className="bg-indigo-50 text-indigo-700 text-xs px-2 py-1 rounded-md font-medium">
                        {amenity}
                      </span>
                    ))}
                    {property.amenities && property.amenities.length > 3 && (
                      <span className="bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded-md font-medium">
                        +{property.amenities.length - 3} more
                      </span>
                    )}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Home;
