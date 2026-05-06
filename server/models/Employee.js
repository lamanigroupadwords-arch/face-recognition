const mongoose = require('mongoose');

const employeeSchema = new mongoose.Schema({
  roll_no:{type:Number,required:true, unique:true},
  name: { type: String, required: true },
  email: { type: String, default: '' },
  faceDescriptor: { type: [Number], default: [] },
  registrationMethod: {
    type: String,
    enum: ['face', 'email'],
    default: 'face'
  },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Employee', employeeSchema);
