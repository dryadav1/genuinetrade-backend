const mongoose = require('mongoose');

const exporterProfileSchema = new mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  company_name: { type: String, required: true },
  iec_gst: { type: String },
  products: [{ type: String }],
  documents: [{ type: String }],
});

module.exports = mongoose.model('ExporterProfile', exporterProfileSchema);
