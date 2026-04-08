require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const User = require('./models/User');

const MONGO_URI = process.env.MONGO_URI;

mongoose.connect(MONGO_URI).then(async () => {
  const hash = await bcrypt.hash('admin123', 10);
  await User.updateOne(
    { email: 'admin@genuinetrade.com' },
    { password: hash, role: 'admin' },
    { upsert: true }
  );
  console.log('Password successfully reset to: admin123');
  process.exit(0);
});
