const mongoose = require('mongoose');
const Property = require('./models/Property');
const User = require('./models/User');
require('dotenv').config({ path: './.env' });

const seedProperties = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB connected for seeding...');

    // Find any landlord to attach the properties to
    let landlord = await User.findOne({ role: 'landlord' });
    
    if (!landlord) {
      console.log('No landlord found. Creating a dummy landlord...');
      landlord = await User.create({
        name: 'Demo Landlord',
        email: 'demolandlord@rentease.com',
        password: 'hashedpassword',
        role: 'landlord'
      });
    }

    const propertiesToSeed = [
      {
        title: 'Modern Downtown Loft',
        description: 'Experience city living at its finest in this spacious downtown loft. Features exposed brick, high ceilings, and panoramic city views. Located right in the heart of the tech district.',
        price: 2500,
        location: 'Downtown San Francisco',
        amenities: ['In-unit Washer/Dryer', 'Gym', 'Rooftop Deck', 'Pet Friendly'],
        images: ['https://images.unsplash.com/photo-1502672260266-1c1de2d93688?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80'],
        landlordId: landlord._id
      },
      {
        title: 'Cozy Suburban House',
        description: 'Perfect for families! This 3-bedroom, 2-bathroom house includes a large backyard, newly renovated kitchen, and is located in a highly rated school district. Quiet neighborhood with friendly neighbors.',
        price: 3200,
        location: 'Sunnyvale, CA',
        amenities: ['Backyard', 'Garage', 'Central AC', 'Dishwasher'],
        images: ['https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80'],
        landlordId: landlord._id
      },
      {
        title: 'Oceanview Apartment',
        description: 'Wake up to the sound of waves. This stunning 2-bedroom apartment offers direct beach access, a private balcony facing the ocean, and modern appliances.',
        price: 4500,
        location: 'Santa Monica, CA',
        amenities: ['Ocean View', 'Balcony', 'Pool', 'Parking'],
        images: ['https://images.unsplash.com/photo-1512918728675-ed5a9ecdebfd?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80'],
        landlordId: landlord._id
      },
      {
        title: 'Compact Urban Studio',
        description: 'An affordable, efficient studio apartment perfect for students or young professionals. Walking distance to the university and public transit.',
        price: 1200,
        location: 'Austin, TX',
        amenities: ['Furnished', 'Utilities Included', 'Close to Transit'],
        images: ['https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80'],
        landlordId: landlord._id
      },
      {
        title: 'Luxury Penthouse',
        description: 'Unmatched luxury in this 4-bedroom penthouse. Includes a private elevator, wrap-around terrace, wine cellar, and 24/7 concierge service.',
        price: 15000,
        location: 'New York City, NY',
        amenities: ['Private Elevator', 'Terrace', 'Concierge', 'Wine Cellar', 'Doorman'],
        images: ['https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80'],
        landlordId: landlord._id
      }
    ];

    await Property.insertMany(propertiesToSeed);
    console.log('Successfully seeded 5 properties!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
};

seedProperties();
