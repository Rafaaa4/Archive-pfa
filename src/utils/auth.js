import { authAPI } from '../services/api';

// ==================== Auth Utilities ====================

/**
 * Check if user is authenticated
 */
export const isAuthenticated = () => {
  const token = localStorage.getItem('token');
  const isAuth = localStorage.getItem('isAuthenticated');
  return !!(token && isAuth);
};

/**
 * Get auth token
 */
export const getToken = () => {
  return localStorage.getItem('token');
};

/**
 * Get stored user data
 */
export const getUserData = () => {
  const userData = localStorage.getItem('user');
  return userData ? JSON.parse(userData) : null;
};

/**
 * Store user data
 */
export const setUserData = (data) => {
  localStorage.setItem('user', JSON.stringify(data));
};

/**
 * Login user
 */
export const login = async (credentials) => {
  const response = await authAPI.login(credentials);
  
  // Store auth data
  if (response.data?.token) {
    localStorage.setItem('token', response.data.token);
  }
  if (response.data?.user) {
    localStorage.setItem('user', JSON.stringify(response.data.user));
  }
  localStorage.setItem('isAuthenticated', 'true');
  
  return response;
};

/**
 * Register user
 */
export const register = async (userData) => {
  const response = await authAPI.register(userData);
  
  // Store auth data
  if (response.data?.token) {
    localStorage.setItem('token', response.data.token);
  }
  if (response.data?.user) {
    localStorage.setItem('user', JSON.stringify(response.data.user));
  }
  localStorage.setItem('isAuthenticated', 'true');
  
  return response;
};

/**
 * Logout user
 */
export const logout = async () => {
  // Clear all auth data
  localStorage.removeItem('token');
  localStorage.removeItem('isAuthenticated');
  localStorage.removeItem('user');
  
  // Redirect to login
  window.location.href = '/login';
};

/**
 * Get current user
 */
export const getCurrentUser = async () => {
  try {
    const response = await authAPI.getProfile();
    setUserData(response.data);
    return response.data;
  } catch (error) {
    // If token is invalid, logout
    if (error.response?.status === 401) {
      logout();
    }
    throw error;
  }
};

/**
 * Check if token is expired
 */
export const isTokenExpired = () => {
  const token = getToken();
  if (!token) return true;
  
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    const expiry = payload.exp * 1000; // Convert to milliseconds
    return Date.now() >= expiry;
  } catch {
    return true;
  }
};

/**
 * Refresh auth token
 */
export const refreshAuthToken = async () => {
  // Token refresh is handled by the backend
  // For now, just return success
  return { success: true };
};

// ==================== Protected Route Helper ====================

/**
 * Setup auth listener for protected routes
 */
export const setupAuthListener = () => {
  // Check auth on window focus
  window.addEventListener('focus', () => {
    if (!isAuthenticated() && !window.location.pathname.includes('/login')) {
      window.location.href = '/login';
    }
  });
};

// ==================== Error Handlers ====================

/**
 * Get user-friendly error message
 */
export const getErrorMessage = (error) => {
  if (error.response?.data?.message) {
    return error.response.data.message;
  }
  if (error.response?.data?.error) {
    return error.response.data.error;
  }
  if (error.message) {
    return error.message;
  }
  return 'An unexpected error occurred';
};

/**
 * Handle API errors
 */
export const handleApiError = (error, setErrorCallback) => {
  const message = getErrorMessage(error);
  
  if (setErrorCallback) {
    setErrorCallback(message);
  }
  
  // Log error for debugging
  console.error('API Error:', error);
  
  return message;
};

export default {
  isAuthenticated,
  getToken,
  getUserData,
  setUserData,
  login,
  register,
  logout,
  getCurrentUser,
  isTokenExpired,
  refreshAuthToken,
  setupAuthListener,
  getErrorMessage,
  handleApiError,
};
