const express = require('express');
const router = express.Router();
const {
  getProperties,
  getPropertyById,
  createProperty,
  updateProperty,
  deleteProperty
} = require('../controllers/propertyController');
const { protect, authorize } = require('../middlewares/authMiddleware');
const upload = require('../middlewares/uploadMiddleware');

router.route('/')
  .get(getProperties)
  .post(protect, authorize('landlord', 'admin'), upload.array('images', 5), createProperty);

router.route('/:id')
  .get(getPropertyById)
  .put(protect, authorize('landlord', 'admin'), updateProperty)
  .delete(protect, authorize('landlord', 'admin'), deleteProperty);

module.exports = router;
