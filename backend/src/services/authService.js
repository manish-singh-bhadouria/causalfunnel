import jwt from 'jsonwebtoken';
import User from '../models/User.js';

/**
 * Generate JWT token
 */
const generateToken = (userId) => {
  return jwt.sign(
    { id: userId },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

/**
 * Register a new user
 */
export const registerUser = async (userData) => {
  const { name, email, password } = userData;

  // Check if user already exists
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new Error('User with this email already exists');
  }

  // Create new user
  const user = new User({
    name,
    email,
    password,
    role: 'user'
  });

  await user.save();

  // Generate token
  const token = generateToken(user._id);

  return {
    user: user.toPublicJSON(),
    token
  };
};

/**
 * Login admin (hardcoded)
 */
export const loginAdmin = async () => {
  // Return hardcoded admin user
  const adminUser = {
    id: 'admin',
    name: 'Administrator',
    email: 'admin',
    role: 'admin',
    createdAt: new Date()
  };

  // Generate token for admin
  const token = jwt.sign(
    { id: 'admin', role: 'admin' },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );

  return {
    user: adminUser,
    token
  };
};

/**
 * Login user
 */
export const loginUser = async (credentials) => {
  const { email, password } = credentials;

  // Find user and include password field
  const user = await User.findOne({ email }).select('+password');

  if (!user) {
    throw new Error('Invalid email or password');
  }

  // Check if user is active
  if (!user.isActive) {
    throw new Error('Account is deactivated. Please contact support.');
  }

  // Verify password
  const isPasswordValid = await user.comparePassword(password);

  if (!isPasswordValid) {
    throw new Error('Invalid email or password');
  }

  // Update last login
  user.lastLogin = new Date();
  await user.save();

  // Generate token
  const token = generateToken(user._id);

  return {
    user: user.toPublicJSON(),
    token
  };
};

/**
 * Get user by ID
 */
export const getUserById = async (userId) => {
  // Handle admin
  if (userId === 'admin') {
    return {
      id: 'admin',
      name: 'Administrator',
      email: 'admin',
      role: 'admin',
      createdAt: new Date()
    };
  }

  const user = await User.findById(userId);
  
  if (!user) {
    throw new Error('User not found');
  }

  return user.toPublicJSON();
};

/**
 * Verify JWT token
 */
export const verifyToken = (token) => {
  try {
    return jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    throw new Error('Invalid or expired token');
  }
};

/**
 * Get all users (admin only)
 */
export const getAllUsers = async () => {
  const users = await User.find({ role: 'user' })
    .select('name email createdAt lastLogin')
    .sort({ createdAt: -1 });

  return users.map(user => ({
    id: user._id,
    name: user.name,
    email: user.email,
    createdAt: user.createdAt,
    lastLogin: user.lastLogin
  }));
};
