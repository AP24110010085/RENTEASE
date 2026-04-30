const Property = require('../models/Property');
const cloudinary = require('../config/cloudinary');
const fs = require('fs');

// @desc    Get all properties with optional search/filter
// @route   GET /api/properties
// @access  Public
const getProperties = async (req, res) => {
  try {
    const { location, minPrice, maxPrice, type } = req.query;

    let query = {};
    if (location) query.location = { $regex: location, $options: 'i' };
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }
    // We could add property type to model, assuming it for now.

    const properties = await Property.find(query).populate('landlordId', 'name email phone');
    res.json(properties);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single property
// @route   GET /api/properties/:id
// @access  Public
const getPropertyById = async (req, res) => {
  try {
    const property = await Property.findById(req.params.id).populate('landlordId', 'name email phone');
    if (property) {
      res.json(property);
    } else {
      res.status(404).json({ message: 'Property not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a property
// @route   POST /api/properties
// @access  Private/Landlord
const createProperty = async (req, res) => {
  try {
    const { title, description, price, location, amenities } = req.body;
    let imageUrls = [];

    // Upload images
    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        if (process.env.CLOUDINARY_API_KEY === 'mock_key' || !process.env.CLOUDINARY_API_KEY) {
          // Use local file path for previewing if Cloudinary isn't set up
          imageUrls.push(`/${file.path}`);
        } else {
          try {
            const result = await cloudinary.uploader.upload(file.path, { folder: 'rentease' });
            imageUrls.push(result.secure_url);
            fs.unlinkSync(file.path);
          } catch (err) {
            console.error('Cloudinary upload error, using local fallback', err);
            imageUrls.push(`/${file.path}`);
          }
        }
      }
    }

    // amenities usually come as string or array
    let amenitiesArray = [];
    if (amenities) {
      amenitiesArray = Array.isArray(amenities) ? amenities : amenities.split(',').map(item => item.trim());
    }

    const property = await Property.create({
      title,
      description,
      price,
      location,
      amenities: amenitiesArray,
      images: imageUrls,
      landlordId: req.user._id
    });

    res.status(201).json(property);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update a property
// @route   PUT /api/properties/:id
// @access  Private/Landlord
const updateProperty = async (req, res) => {
  try {
    const property = await Property.findById(req.params.id);

    if (!property) {
      return res.status(404).json({ message: 'Property not found' });
    }

    // Make sure user is the property landlord
    if (property.landlordId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(401).json({ message: 'User not authorized' });
    }

    const updatedProperty = await Property.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updatedProperty);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a property
// @route   DELETE /api/properties/:id
// @access  Private/Landlord
const deleteProperty = async (req, res) => {
  try {
    const property = await Property.findById(req.params.id);

    if (!property) {
      return res.status(404).json({ message: 'Property not found' });
    }

    // Make sure user is the property landlord
    if (property.landlordId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(401).json({ message: 'User not authorized' });
    }

    await property.deleteOne();
    res.json({ message: 'Property removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getProperties,
  getPropertyById,
  createProperty,
  updateProperty,
  deleteProperty
};
