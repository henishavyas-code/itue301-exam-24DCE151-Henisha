const path = require('path');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Hub = require('./models/Hub');

dotenv.config();
if (!process.env.MONGO_URI) {
  dotenv.config({ path: path.resolve(__dirname, '../.env') });
}

const SAMPLE_HUBS = [
  { name: 'Anand Central Hub', city: 'Anand', pincode: '388001', isOperational: true },
  { name: 'Ahmedabad West Hub', city: 'Ahmedabad', pincode: '380015', isOperational: true },
  { name: 'Vadodara North Hub', city: 'Vadodara', pincode: '390001', isOperational: false },
];

async function seedHubs() {
  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI is not set');
  }

  await mongoose.connect(process.env.MONGO_URI);
  const existing = await Hub.countDocuments();
  if (existing === 0) {
    await Hub.insertMany(SAMPLE_HUBS);
    console.log(`Seeded ${SAMPLE_HUBS.length} hubs.`);
  } else {
    console.log(`Hubs collection already has ${existing} documents; skipping seed.`);
  }
  await mongoose.disconnect();
}

seedHubs().catch((err) => {
  console.error('Seed error:', err.message);
  process.exit(1);
});

