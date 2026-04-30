const mongoose = require('mongoose');
const Property = require('./models/Property');
require('dotenv').config();

const workingImages = [
  'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&q=80&w=1000',
  'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&q=80&w=1000',
  'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&q=80&w=1000',
  'https://images.unsplash.com/photo-1449844908441-8829872d2607?auto=format&fit=crop&q=80&w=1000',
  'https://images.unsplash.com/photo-1510627489930-0c1b0bfb6785?auto=format&fit=crop&q=80&w=1000',
  'https://images.unsplash.com/photo-1512915922686-57c11dde9b6b?auto=format&fit=crop&q=80&w=1000',
  'https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&q=80&w=1000',
  'https://images.unsplash.com/photo-1524813686514-a57563d77965?auto=format&fit=crop&q=80&w=1000'
];

const fixImages = async () => {
  try {
    await require('./config/db')();
    
    // Find all properties that have unsplash images
    const properties = await Property.find({});
    
    let imageIndex = 0;
    for (let p of properties) {
      if (p.images && p.images.length > 0 && p.images[0].includes('unsplash')) {
        p.images = [workingImages[imageIndex % workingImages.length]];
        await p.save();
        imageIndex++;
      }
    }
    
    console.log(`Successfully assigned unique images to ${imageIndex} properties.`);
    process.exit(0);
  } catch (error) {
    console.error('Error fixing images:', error);
    process.exit(1);
  }
};

fixImages();
