const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

async function run() {
  try {
    const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/machine_test';
    await mongoose.connect(uri);
    const email = 'admin@example.com';
    let user = await User.findOne({ email });
    if (!user) {
      user = new User({ email, password: 'admin123' });
      await user.save();
      console.log('Admin created');
    } else {
      user.password = 'admin123';
      await user.save();
      console.log('Admin password reset');
    }
    process.exit(0);
  } catch (e) {
    console.error('Seed admin error:', e);
    process.exit(1);
  }
}

run();


