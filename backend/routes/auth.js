const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');

const router = express.Router();

// Super key configuration
const SUPER_KEY = process.env.SUPER_KEY || 'admin123';

// Generate JWT Token
const generateToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET || 'fallback-secret-key', {
    expiresIn: '7d'
  });
};

// Unified Registration with Super Key Support
router.post('/register', [
  body('name').trim().isLength({ min: 2 }).withMessage('Name must be at least 2 characters'),
  body('email').isEmail().withMessage('Please enter a valid email'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('phone').isMobilePhone().withMessage('Please enter a valid phone number')
], async (req, res) => {
  try {
    console.log('📝 Registration attempt received');
    console.log('Request body:', JSON.stringify(req.body, null, 2));
    
    // Check validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      console.log('❌ Validation errors:', errors.array());
      return res.status(400).json({ 
        message: 'Validation failed',
        errors: errors.array() 
      });
    }

    const { 
      name, 
      email, 
      password, 
      phone, 
      address, 
      state, 
      city, 
      pincode, 
      country,
      role = 'user', // Default to user
      superKey 
    } = req.body;

    // Check if user exists
    console.log('🔍 Checking if user exists for email:', email);
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      console.log('❌ User already exists with email:', email);
      return res.status(400).json({ 
        message: 'User already exists with this email' 
      });
    }
    console.log('✅ No existing user found');

    // Determine user role based on superKey
    let userRole = 'user';
    
    if (role === 'admin') {
      if (!superKey) {
        return res.status(400).json({
          message: 'Super key is required for admin registration'
        });
      }
      
      if (superKey !== SUPER_KEY) {
        return res.status(400).json({
          message: 'Invalid super key for admin registration'
        });
      }
      
      userRole = 'admin';
      console.log('👑 Admin registration approved with valid super key');
    }

    // Hash password
    console.log('🔐 Hashing password...');
    const hashedPassword = await bcrypt.hash(password, 12);
    console.log('✅ Password hashed successfully');

    // Create user object
    console.log('👤 Creating user object with role:', userRole);
    const userData = {
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password: hashedPassword,
      phone: phone.trim(),
      address: (address || '').trim(),
      state: (state || '').trim(),
      city: (city || '').trim(),
      pincode: (pincode || '').trim(),
      country: (country || 'India').trim(),
      role: userRole // Use the determined role
    };
    
    console.log('User data to save:', JSON.stringify(userData, null, 2));

    const user = new User(userData);

    // Save user to database
    console.log('💾 Attempting to save user to database...');
    const savedUser = await user.save();
    console.log('✅ User saved successfully with ID:', savedUser._id, 'and role:', savedUser.role);

    // Generate token
    console.log('🎫 Generating JWT token...');
    const token = generateToken(savedUser._id);
    console.log('✅ Token generated');

    // Prepare response
    const responseUser = {
      id: savedUser._id,
      name: savedUser.name,
      email: savedUser.email,
      role: savedUser.role,
      phone: savedUser.phone,
      address: savedUser.address,
      state: savedUser.state,
      city: savedUser.city,
      country: savedUser.country
    };

    console.log('🎉 Registration completed successfully for:', responseUser.email, 'with role:', responseUser.role);
    
    res.status(201).json({
      success: true,
      token,
      user: responseUser
    });

  } catch (error) {
    console.error('💥 REGISTRATION ERROR:');
    console.error('Error name:', error.name);
    console.error('Error message:', error.message);
    console.error('Error code:', error.code);
    
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => ({
        field: err.path,
        message: err.message
      }));
      console.error('Validation errors:', errors);
      return res.status(400).json({ 
        message: 'Validation failed',
        errors 
      });
    }
    
    if (error.code === 11000) {
      console.error('Duplicate key error for email');
      return res.status(400).json({ 
        message: 'User with this email already exists' 
      });
    }

    if (error.name === 'MongoNetworkError' || error.name === 'MongoTimeoutError') {
      console.error('Database connection error');
      return res.status(500).json({ 
        message: 'Database connection error. Please try again.' 
      });
    }
    
    console.error('Full error stack:', error.stack);
    
    res.status(500).json({ 
      message: 'Server error during registration',
      ...(process.env.NODE_ENV === 'development' && { 
        error: error.message,
        stack: error.stack 
      })
    });
  }
});

// Admin Registration (Protected - only existing admins can create new admins)
router.post('/admin/register', [
  auth,
  admin,
  body('name').trim().isLength({ min: 2 }).withMessage('Name must be at least 2 characters'),
  body('email').isEmail().withMessage('Please enter a valid email'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('phone').isMobilePhone().withMessage('Please enter a valid phone number')
], async (req, res) => {
  try {
    console.log('👑 Admin Registration attempt by:', req.user.email);
    
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed',
        errors: errors.array() 
      });
    }

    const { name, email, password, phone, address, state, city, pincode, country } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ 
        message: 'User already exists with this email' 
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const adminUser = new User({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password: hashedPassword,
      phone: phone.trim(),
      address: (address || '').trim(),
      state: (state || '').trim(),
      city: (city || '').trim(),
      pincode: (pincode || '').trim(),
      country: (country || 'India').trim(),
      role: 'admin'
    });

    const savedAdmin = await adminUser.save();

    const responseAdmin = {
      id: savedAdmin._id,
      name: savedAdmin.name,
      email: savedAdmin.email,
      role: savedAdmin.role
    };

    console.log('🎉 Admin created successfully by:', req.user.email, 'for:', responseAdmin.email);
    
    res.status(201).json({
      success: true,
      message: 'Admin user created successfully',
      user: responseAdmin
    });

  } catch (error) {
    console.error('💥 ADMIN REGISTRATION ERROR:', error);
    
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => ({
        field: err.path,
        message: err.message
      }));
      return res.status(400).json({ 
        message: 'Validation failed',
        errors 
      });
    }
    
    if (error.code === 11000) {
      return res.status(400).json({ 
        message: 'User with this email already exists' 
      });
    }
    
    res.status(500).json({ 
      message: 'Server error during admin registration'
    });
  }
});

// Get current user info
router.get('/me', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    res.json({
      success: true,
      user
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ 
      message: 'Server error'
    });
  }
});

// Login route
router.post('/login', [
  body('email').isEmail().withMessage('Please enter a valid email'),
  body('password').exists().withMessage('Password is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const token = generateToken(user._id);

    console.log('✅ Login successful for:', user.email, 'Role:', user.role);

    res.json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        address: user.address,
        state: user.state,
        city: user.city,
        country: user.country
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error during login' });
  }
});

module.exports = router;