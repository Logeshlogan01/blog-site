const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

async function createFirstAdmin() {
  try {
    const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/blogdb';
    console.log('Connecting to MongoDB...');
    
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    const User = require('./models/User');

    const adminData = {
      name: 'Super Admin',
      email: 'superadmin@example.com',
      password: await bcrypt.hash('admin123', 12),
      phone: '1234567890',
      address: 'Admin Headquarters',
      city: 'Admin City',
      state: 'Admin State',
      pincode: '123456',
      country: 'India',
      role: 'admin'
    };

    // Remove if exists and create fresh
    await User.deleteOne({ email: adminData.email });
    
    const admin = new User(adminData);
    await admin.save();
    
    console.log('🎉 First admin created successfully!');
    console.log('══════════════════════════════════════');
    console.log('🔑 Login Credentials:');
    console.log('   Email: superadmin@example.com');
    console.log('   Password: admin123');
    console.log('   Role: admin');
    console.log('══════════════════════════════════════');
    console.log('💡 Use these credentials to login and create more admins.');
    
    await mongoose.connection.close();
    console.log('✅ Database connection closed');
    
  } catch (error) {
    console.error('❌ Error creating first admin:', error);
    process.exit(1);
  }
}

createFirstAdmin();