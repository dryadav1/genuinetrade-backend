const mongoose = require('mongoose');

const buyerProfileSchema = new mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  company_name: { type: String, required: true },
  country: { type: String },
  import_categories: [{ type: String }],
});

module.exports = mongoose.model('BuyerProfile', buyerProfileSchema);
