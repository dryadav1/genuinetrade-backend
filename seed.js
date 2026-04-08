require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const User = require('./models/User');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/genuinetrade';

async function seedAdmin() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(MONGO_URI, { serverSelectionTimeoutMS: 5000 });
    console.log('Connected.');
    
    const adminEmail = 'admin@genuinetrade.com';
    const password = 'admin123';
    
    // Check if admin exists
    const existingAdmin = await User.findOne({ email: adminEmail });
    if (existingAdmin) {
      console.log('Admin already exists.');
      process.exit(0);
    }
    
    const hashedPassword = await bcrypt.hash(password, 10);
    const adminUser = new User({
      email: adminEmail,
      password: hashedPassword,
      role: 'admin',
      name: 'Super Admin',
      verification_status: 'Verified',
      trust_level: 'Top Supplier'
    });
    
    await adminUser.save();
    console.log('\n==================================');
    console.log('✅ ADMIN ACCOUNT CREATED!');
    console.log('Email:', adminEmail);
    console.log('Password:', password);
    console.log('==================================\n');
    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error.message);
    process.exit(1);
  }
}

seedAdmin();
