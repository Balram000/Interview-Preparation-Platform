require('dotenv').config();
const mongoose = require('mongoose');
const config = require('./config/config');
const User = require('./models/User');

const createAdmin = async () => {
  try {
    await mongoose.connect(config.mongoUri);
    console.log('MongoDB Connected');

    const adminEmail = process.env.ADMIN_EMAIL || 'admin@interviewprep.com';
    const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';

    const existingAdmin = await User.findOne({ email: adminEmail });
    if (existingAdmin) {
      console.log('Admin user already exists');
      await mongoose.disconnect();
      process.exit(0);
    }

    await User.create({
      name: 'Admin User',
      email: adminEmail,
      password: adminPassword,
      role: 'admin',
      targetRole: 'Full Stack Developer',
      experienceLevel: 'Advanced'
    });

    console.log('Admin user created successfully:');
    console.log(`Email: ${adminEmail}`);
    console.log('Role: admin');

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('Error creating admin:', error.message);
    process.exit(1);
  }
};

createAdmin();
