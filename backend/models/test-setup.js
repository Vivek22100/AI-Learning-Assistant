// Simple test script to verify the setup
console.log('🧪 Testing AI Learning Assistant Backend Setup...\n');

try {
  // Test imports
  console.log('📦 Testing imports...');
  const express = require('express');
  const mongoose = require('mongoose');
  const bcrypt = require('bcryptjs');
  const jwt = require('jsonwebtoken');
  const dotenv = require('dotenv');
  
  console.log('✅ All dependencies imported successfully');
  
  // Test model import
  console.log('\n📋 Testing model imports...');
  const User = require('./models/User');
  console.log('✅ User model imported successfully');
  
  // Test middleware import
  console.log('\n🔐 Testing middleware imports...');
  const { protect } = require('./middlewares/auth');
  console.log('✅ Auth middleware imported successfully');
  
  // Test controller import
  console.log('\n🎮 Testing controller imports...');
  const { signup, login } = require('./controllers/authController');
  console.log('✅ Auth controller imported successfully');
  
  // Test routes import
  console.log('\n🛣️ Testing routes imports...');
  const authRoutes = require('./routes/auth');
  console.log('✅ Auth routes imported successfully');
  
  // Test config import
  console.log('\n⚙️ Testing config imports...');
  const connectDB = require('./config/database');
  console.log('✅ Database config imported successfully');
  
  console.log('\n🎉 All imports successful! Backend setup is ready.');
  console.log('\n📝 Next steps:');
  console.log('1. Create a .env file with your configuration');
  console.log('2. Start MongoDB');
  console.log('3. Run: npm run dev');
  
} catch (error) {
  console.error('❌ Setup test failed:', error.message);
  process.exit(1);
}
