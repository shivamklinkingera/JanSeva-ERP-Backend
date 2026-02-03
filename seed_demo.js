const mongoose = require('mongoose');
require('dotenv').config();
const User = require('./src/models/User');
const Doctor = require('./src/models/Doctor');
const Clinic = require('./src/models/Clinic');

const seedDemo = async () => {
  try {
    const mongoUri = 'mongodb+srv://asmitrajaramkarlinkingera_db_user:vcsNeJF3D8tJLpbi@cluster0.vo8egvv.mongodb.net/janseva_medical_erp?retryWrites=true&w=majority';
    await mongoose.connect(mongoUri);
    console.log('Connected to MongoDB Atlas');

    // Clear existing data
    await User.deleteMany({});
    await Doctor.deleteMany({});
    await Clinic.deleteMany({});

    // Create clinic
    const clinic = await Clinic.create({
      name: 'Demo Medical Center',
      address: '123 Demo Street',
      contactNumber: '9876543210',
      email: 'demo@janseva.com',
      isActive: true
    });

    // Create users for each role
    const users = [
      { email: 'admin@demo.com', password: 'admin123', fullName: 'Super Admin', role: 'super_admin' },
      { email: 'clinic@demo.com', password: 'clinic123', fullName: 'Clinic Admin', role: 'clinic_admin', clinicId: clinic._id },
      { email: 'doctor@demo.com', password: 'doctor123', fullName: 'Dr. Demo', role: 'doctor', clinicId: clinic._id },
      { email: 'reception@demo.com', password: 'reception123', fullName: 'Reception Staff', role: 'receptionist', clinicId: clinic._id },
      { email: 'lab@demo.com', password: 'lab123', fullName: 'Lab Staff', role: 'lab_staff', clinicId: clinic._id }
    ];

    for (const userData of users) {
      const user = await User.create({
        ...userData,
        isActive: true
      });

      if (userData.role === 'doctor') {
        await Doctor.create({
          userId: user._id,
          specialization: 'General Medicine',
          licenseNumber: 'DEMO001',
          consultationFee: 1000
        });
      }

      console.log(`${userData.role}: ${userData.email} / ${userData.password}`);
    }

    console.log('\nAll demo users created successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
};

seedDemo();