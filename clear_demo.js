const mongoose = require('mongoose');
require('dotenv').config();
const User = require('./src/models/User');
const Doctor = require('./src/models/Doctor');
const Clinic = require('./src/models/Clinic');

const clearDemo = async () => {
  try {
    const mongoUri = 'mongodb+srv://asmitrajaramkarlinkingera_db_user:vcsNeJF3D8tJLpbi@cluster0.vo8egvv.mongodb.net/janseva_medical_erp?retryWrites=true&w=majority';
    await mongoose.connect(mongoUri);
    console.log('Connected to MongoDB Atlas');

    await User.deleteMany({});
    await Doctor.deleteMany({});
    await Clinic.deleteMany({});

    console.log('All demo data cleared successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Clear error:', error);
    process.exit(1);
  }
};

clearDemo();