import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import axios from 'axios';
import { Plus, Edit2, Trash2, Home as HomeIcon } from 'lucide-react';
import { Link } from 'react-router-dom';

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tenantFilter, setTenantFilter] = useState({ location: '', maxPrice: '' });
  
  // Form State
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    location: '',
    amenities: ''
  });
  const [files, setFiles] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      fetchMyProperties();
    }
  }, [user]);

  const fetchMyProperties = async () => {
    try {
      const { data } = await axios.get('/api/properties');
      if (user.role === 'landlord') {
        const myProps = data.filter(p => p.landlordId?._id === user._id || p.landlordId === user._id);
        setProperties(myProps);
      } else {
        setProperties(data); // Tenants see all properties
      }
    } catch (error) {
      console.error('Error fetching properties', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e) => {
    setFiles(e.target.files);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    
    try {
      const config = {
        headers: {
          Authorization: `Bearer ${user.token}`,
          'Content-Type': 'multipart/form-data',
        },
      };
      
      const formDataToSend = new FormData();
      formDataToSend.append('title', formData.title);
      formDataToSend.append('description', formData.description);
      formDataToSend.append('price', formData.price);
      formDataToSend.append('location', formData.location);
      formDataToSend.append('amenities', formData.amenities);
      
      for (let i = 0; i < files.length; i++) {
        formDataToSend.append('images', files[i]);
      }

      await axios.post('/api/properties', formDataToSend, config);
      
      setShowForm(false);
      setFormData({ title: '', description: '', price: '', location: '', amenities: '' });
      setFiles([]);
      fetchMyProperties();
    } catch (error) {
      console.error('Error creating property', error);
      alert('Failed to create property.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this property?')) {
      try {
        const config = {
          headers: { Authorization: `Bearer ${user.token}` },
        };
        await axios.delete(`/api/properties/${id}`, config);
        fetchMyProperties();
      } catch (error) {
        console.error('Error deleting property', error);
      }
    }
  };

  if (!user) {
    return <div className="text-center py-20 text-xl text-gray-600">Please log in to view this page.</div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Welcome, {user.name}</h1>
          <p className="text-gray-600 mt-1">Manage your account and properties</p>
        </div>
        
        {user.role === 'landlord' && (
          <button
            onClick={() => setShowForm(!showForm)}
            className="mt-4 md:mt-0 bg-primary hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded-lg flex items-center transition-colors"
          >
            {showForm ? 'Cancel' : <><Plus className="w-5 h-5 mr-1" /> Add New Property</>}
          </button>
        )}
      </div>

      {user.role === 'landlord' && showForm && (
        <div className="bg-white p-6 md:p-8 rounded-xl shadow-md border border-gray-100 mb-10">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 border-b pb-4">Add New Property Listing</h2>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                <input
                  required type="text" className="w-full px-4 py-2 border rounded-md focus:ring-primary focus:border-primary"
                  value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                <input
                  required type="text" className="w-full px-4 py-2 border rounded-md focus:ring-primary focus:border-primary"
                  value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Price per month ($)</label>
                <input
                  required type="number" className="w-full px-4 py-2 border rounded-md focus:ring-primary focus:border-primary"
                  value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Amenities (comma separated)</label>
                <input
                  type="text" className="w-full px-4 py-2 border rounded-md focus:ring-primary focus:border-primary" placeholder="e.g. WiFi, Pool, Gym"
                  value={formData.amenities} onChange={e => setFormData({...formData, amenities: e.target.value})}
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  required rows="4" className="w-full px-4 py-2 border rounded-md focus:ring-primary focus:border-primary"
                  value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})}
                ></textarea>
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Images</label>
                <input
                  type="file" multiple accept="image/*" onChange={handleFileChange}
                  className="w-full px-4 py-2 border rounded-md file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
                />
              </div>
            </div>
            <div className="flex justify-end">
              <button
                type="submit" disabled={submitting}
                className="bg-primary hover:bg-indigo-700 text-white font-bold py-3 px-8 rounded-md transition-colors disabled:opacity-50"
              >
                {submitting ? 'Creating...' : 'Create Listing'}
              </button>
            </div>
          </form>
        </div>
      )}

      {user.role === 'landlord' ? (
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Your Properties</h2>
          {loading ? (
            <div className="flex justify-center py-10"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary"></div></div>
          ) : properties.length === 0 ? (
            <div className="bg-white rounded-xl p-10 text-center border border-gray-100 shadow-sm">
              <HomeIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-xl text-gray-600 mb-4">You haven't listed any properties yet.</p>
              <button onClick={() => setShowForm(true)} className="text-primary font-medium hover:underline">Create your first listing</button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {properties.map(property => (
                <Link to={`/property/${property._id}`} key={property._id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden flex flex-col hover:shadow-md transition-shadow">
                  <div className="h-48 relative">
                    {property.images && property.images.length > 0 ? (
                      <img src={property.images[0]} alt={property.title} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full bg-gray-200 flex items-center justify-center"><HomeIcon className="w-8 h-8 text-gray-400" /></div>
                    )}
                    <div className="absolute top-2 right-2 flex gap-2">
                      <button onClick={(e) => { e.preventDefault(); handleDelete(property._id); }} className="bg-white p-2 rounded-full text-red-500 hover:bg-red-50 shadow-sm transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <div className="p-5 flex-grow flex flex-col">
                    <h3 className="font-bold text-lg text-gray-900 mb-1 truncate">{property.title}</h3>
                    <p className="text-gray-500 text-sm mb-4">{property.location}</p>
                    <div className="mt-auto font-bold text-primary">${property.price}/mo</div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Available Properties for Rent</h2>
          
          {!loading && properties.length > 0 && (
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 mb-6 flex flex-col sm:flex-row gap-4">
              <input 
                type="text" 
                placeholder="Filter by location..." 
                className="flex-1 px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                value={tenantFilter.location}
                onChange={e => setTenantFilter({...tenantFilter, location: e.target.value})}
              />
              <input 
                type="number" 
                placeholder="Max Price ($)" 
                className="flex-1 px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                value={tenantFilter.maxPrice}
                onChange={e => setTenantFilter({...tenantFilter, maxPrice: e.target.value})}
              />
              <button 
                onClick={() => setTenantFilter({ location: '', maxPrice: '' })}
                className="text-gray-500 hover:text-primary px-4 py-2 font-medium"
              >
                Clear
              </button>
            </div>
          )}

          {loading ? (
            <div className="flex justify-center py-10"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary"></div></div>
          ) : properties.length === 0 ? (
            <div className="bg-white rounded-xl p-10 text-center border border-gray-100 shadow-sm">
              <HomeIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-xl text-gray-600">No properties available yet.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {properties
                .filter(p => {
                  if (tenantFilter.location && !p.location.toLowerCase().includes(tenantFilter.location.toLowerCase())) return false;
                  if (tenantFilter.maxPrice && p.price > Number(tenantFilter.maxPrice)) return false;
                  return true;
                })
                .map(property => (
                <Link to={`/property/${property._id}`} key={property._id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden flex flex-col hover:shadow-md transition-shadow">
                  <div className="h-48 relative">
                    {property.images && property.images.length > 0 ? (
                      <img src={property.images[0]} alt={property.title} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full bg-gray-200 flex items-center justify-center"><HomeIcon className="w-8 h-8 text-gray-400" /></div>
                    )}
                  </div>
                  <div className="p-5 flex-grow flex flex-col">
                    <h3 className="font-bold text-lg text-gray-900 mb-1 truncate">{property.title}</h3>
                    <p className="text-gray-500 text-sm mb-4">{property.location}</p>
                    <div className="mt-auto font-bold text-primary">${property.price}/mo</div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Dashboard;
