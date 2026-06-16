const mongoose = require('mongoose');

const careerSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, required: true },
  position: { type: String, required: true },
  experience: { type: String, required: true },
  message: { type: String, default: '' },
  resumePath: { type: String, required: true },  // stores file path
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Career', careerSchema);