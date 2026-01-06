const mongoose = require('mongoose');
const User = require('../models/user');
const env = require('dotenv');

env.config();

// Connect to MongoDB
mongoose.connect(
  `mongodb+srv://${process.env.MONGO_DB_USER}:${process.env.MONGO_DB_PASSWORD}@cluster0.07v8s.mongodb.net/${process.env.MONGO_DB_DATABASE}?retryWrites=true&w=majority`,
  {
    useNewUrlParser: true,
    useUnifiedTopology: true
  }
).then(async () => {
  console.log('Database connected');
  
  // Check if admin already exists
  const existingAdmin = await User.findOne({ email: 'admin@programmersbattle.com' });
  
  if (existingAdmin) {
    console.log('Admin account already exists!');
    console.log('Email: admin@programmersbattle.com');
    console.log('If you forgot the password, you need to reset it manually in the database.');
    process.exit(0);
  }
  
  // Create default admin
  const admin = new User({
    firstName: 'Admin',
    lastName: 'User',
    email: 'admin@programmersbattle.com',
    password: 'admin123', // Default password - CHANGE THIS IN PRODUCTION!
    username: 'admin' + Math.random().toString(36).substring(7),
    role: 'admin'
  });
  
  try {
    await admin.save();
    console.log('✅ Default admin account created successfully!');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('📧 Email: admin@programmersbattle.com');
    console.log('🔑 Password: admin123');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('⚠️  IMPORTANT: Change the password after first login!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error creating admin account:', error.message);
    process.exit(1);
  }
}).catch((error) => {
  console.error('❌ Database connection error:', error.message);
  process.exit(1);
});

