import apiClient from '../api/client';

/**
 * Register a new user
 */
export const register = async (name, email, password) => {
  try {
    const response = await apiClient.post('/auth/register', {
      name,
      email,
      password
    });
    return response.data;
  } catch (error) {
    return {
      success: false,
      message: error.message || 'Registration failed'
    };
  }
};

/**
 * Login user
 */
export const login = async (email, password) => {
  try {
    const response = await apiClient.post('/auth/login', {
      email,
      password
    });
    return response.data;
  } catch (error) {
    return {
      success: false,
      message: error.message || 'Login failed'
    };
  }
};

/**
 * Get current user profile
 */
export const getProfile = async () => {
  const response = await apiClient.get('/auth/me');
  return response.data;
};

/**
 * Get all users (admin only)
 */
export const getAllUsers = async () => {
  const response = await apiClient.get('/auth/users');
  return response.data;
};
