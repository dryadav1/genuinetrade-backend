const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['exporter', 'buyer', 'admin'], required: true },
  name: { type: String, required: true },
  
  // G-Check System
  verification_status: { type: String, enum: ['Pending', 'Verified', 'Rejected'], default: 'Pending' },
  trust_level: { type: String, enum: ['New', 'Verified', 'Top Supplier'], default: 'New' },
  
  // Subscription System
  subscription_plan: { type: String, enum: ['Free', 'Premium'], default: 'Free' },
  rfqs_used: { type: Number, default: 0 },
  
  created_at: { type: Date, default: Date.now },
  is_suspended: { type: Boolean, default: false },
  is_banned: { type: Boolean, default: false },
  last_login: { type: Date, default: Date.now },
  documents: [{
    document_type: String,
    file_data: String,
    file_name: String,
    status: { type: String, enum: ['Pending', 'Approved', 'Rejected'], default: 'Pending' },
    uploaded_at: { type: Date, default: Date.now }
  }],
  
  // Profile Data
  company_name: { type: String },
  country: { type: String },
  country_code: { type: String },
  phone_number: { type: String },
  phone_verified: { type: Boolean, default: false },
  hsn_code: { type: String },
  product_category: { type: String },
  
  // OTP Auth Mechanism
  current_otp: { type: String }
});

module.exports = mongoose.model('User', userSchema);
