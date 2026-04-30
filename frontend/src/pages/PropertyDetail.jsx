import { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { MapPin, DollarSign, ArrowLeft, Send, MessageSquare, Trash2 } from 'lucide-react';

const PropertyDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProperty = async () => {
      try {
        const { data } = await axios.get(`/api/properties/${id}`);
        setProperty(data);
      } catch (error) {
        console.error('Error fetching property', error);
      } finally {
        setLoading(false);
      }
    };
    fetchProperty();
  }, [id]);

  const handleContactLandlord = () => {
    if (!user) {
      navigate('/login');
      return;
    }
    navigate('/messages', {
      state: {
        landlordId: property.landlordId._id,
        landlordName: property.landlordId.name
      }
    });
  };

  const handleDeleteProperty = async () => {
    if (window.confirm('Are you sure you want to permanently delete this property?')) {
      try {
        const config = { headers: { Authorization: `Bearer ${user.token}` } };
        await axios.delete(`/api/properties/${property._id}`, config);
        navigate('/dashboard');
      } catch (error) {
        console.error('Error deleting property', error);
        alert('Failed to delete property.');
      }
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-primary"></div>
      </div>
    );
  }

  if (!property) {
    return (
      <div className="text-center py-20">
        <h2 className="text-2xl font-bold text-gray-700">Property not found</h2>
        <button onClick={() => navigate('/')} className="mt-4 text-primary hover:underline">
          Go back home
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
      <button 
        onClick={() => navigate(-1)} 
        className="flex items-center text-gray-600 hover:text-primary mb-6 transition-colors font-medium"
      >
        <ArrowLeft className="w-5 h-5 mr-2" /> Back
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column - Details */}
        <div className="lg:col-span-2 space-y-8">
          <div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 mb-4">{property.title}</h1>
            <div className="flex items-center text-gray-600 mb-6 text-lg">
              <MapPin className="w-5 h-5 mr-2 text-primary" />
              {property.location}
            </div>
            
            {/* Image Gallery */}
            <div className="rounded-xl overflow-hidden shadow-md">
              {property.images && property.images.length > 0 ? (
                <div className="grid grid-cols-1 gap-2">
                  <img 
                    src={property.images[0]} 
                    alt="Main view" 
                    className="w-full h-96 object-cover"
                  />
                  {property.images.length > 1 && (
                    <div className="grid grid-cols-2 gap-2">
                      {property.images.slice(1, 3).map((img, idx) => (
                        <img key={idx} src={img} alt={`View ${idx+1}`} className="w-full h-48 object-cover" />
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div className="w-full h-96 bg-gray-200 flex items-center justify-center text-gray-400">
                  No images available
                </div>
              )}
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Description</h2>
            <p className="text-gray-700 whitespace-pre-line leading-relaxed">
              {property.description}
            </p>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Amenities</h2>
            <div className="flex flex-wrap gap-3">
              {property.amenities && property.amenities.map((amenity, idx) => (
                <span key={idx} className="bg-indigo-50 border border-indigo-100 text-indigo-700 px-4 py-2 rounded-lg font-medium shadow-sm">
                  {amenity}
                </span>
              ))}
              {(!property.amenities || property.amenities.length === 0) && (
                <p className="text-gray-500">No amenities listed.</p>
              )}
            </div>
          </div>
        </div>

        {/* Right Column - Contact & Price */}
        <div className="lg:col-span-1">
          <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100 sticky top-24">
            <div className="flex items-center text-3xl font-extrabold text-primary mb-6">
              <DollarSign className="w-8 h-8 mr-1" />
              {property.price}
              <span className="text-lg text-gray-500 font-normal ml-1">/ month</span>
            </div>
            
            <div className="border-t border-b border-gray-100 py-4 mb-6">
              <h3 className="font-semibold text-gray-900 mb-1">Landlord</h3>
              <p className="text-gray-700">{property.landlordId?.name || 'Unknown'}</p>
            </div>

            {user && property.landlordId?._id === user._id ? (
              <>
                <h3 className="font-bold text-lg text-gray-900 mb-4">Manage Property</h3>
                <button
                  onClick={handleDeleteProperty}
                  className="w-full bg-red-50 hover:bg-red-100 text-red-600 font-bold py-3 px-4 rounded-lg flex justify-center items-center gap-2 transition-all border border-red-200 shadow-sm"
                >
                  <Trash2 className="w-5 h-5" /> Delete Property
                </button>
              </>
            ) : (
              <>
                <h3 className="font-bold text-lg text-gray-900 mb-4">Contact Landlord</h3>
                <button
                  onClick={handleContactLandlord}
                  className="w-full bg-primary hover:bg-indigo-700 text-white font-bold py-3 px-4 rounded-lg flex justify-center items-center gap-2 transition-all shadow-md"
                >
                  <MessageSquare className="w-5 h-5" /> Message {property.landlordId?.name?.split(' ')[0] || 'Landlord'}
                </button>
                {!user && (
                  <p className="text-sm text-center text-gray-500 mt-3">
                    Please log in to send a message.
                  </p>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PropertyDetail;
