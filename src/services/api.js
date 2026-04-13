import axios from 'axios';

// Create axios instance with default config
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Clear auth data and redirect to login
      localStorage.removeItem('token');
      localStorage.removeItem('isAuthenticated');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ==================== Auth API ====================

export const authAPI = {
  // Login
  login: async (credentials) => {
    const response = await api.post('/auth/login', credentials);
    return response.data;
  },

  // Register
  register: async (userData) => {
    const response = await api.post('/auth/register', userData);
    return response.data;
  },

  // Google OAuth
  googleOAuth: async (accessToken) => {
    const response = await api.post('/auth/google', { access_token: accessToken });
    return response.data;
  },

  // Exchange OAuth token for our JWT
  exchangeOAuthToken: async (data) => {
    const response = await api.post('/auth/exchange-token', data);
    return response.data;
  },

  // Get current user profile
  getProfile: async () => {
    const response = await api.get('/auth/profile');
    return response.data;
  },

  // Update profile
  updateProfile: async (data) => {
    const response = await api.put('/auth/profile', data);
    return response.data;
  },
};

// ==================== Files API ====================

export const filesAPI = {
  // Get all files with optional filters
  getFiles: async (params = {}) => {
    const response = await api.get('/files', { params });
    return response.data;
  },

  // Get single file
  getFile: async (id) => {
    const response = await api.get(`/files/${id}`);
    return response.data;
  },

  // Get upload URL for file upload
  getUploadUrl: async (fileData) => {
    const response = await api.post('/files/upload-url', fileData);
    return response.data;
  },

  // Confirm file upload after uploading to storage
  confirmUpload: async (fileData) => {
    const response = await api.post('/files/confirm-upload', fileData);
    return response.data;
  },

  // Upload file directly (alternative method)
  uploadFile: async (formData) => {
    const response = await api.post('/files/upload-url', {
      filename: formData.get('filename'),
      mime: formData.get('mime')
    });
    
    if (response.data.success) {
      // Upload file to storage using signed URL
      const uploadResponse = await fetch(response.data.data.uploadUrl, {
        method: 'PUT',
        body: formData.get('file'),
        headers: {
          'Content-Type': formData.get('mime')
        }
      });
      
      if (uploadResponse.ok) {
        // Confirm upload to save metadata
        const confirmResponse = await filesAPI.confirmUpload({
          path: response.data.data.path,
          size: formData.get('size'),
          mime: formData.get('mime'),
          name: formData.get('name'),
          folderId: formData.get('folderId') || null
        });
        return confirmResponse;
      }
      throw new Error('Upload to storage failed');
    }
    throw new Error(response.data.message || 'Failed to get upload URL');
  },

  // Get download URL
  getDownloadUrl: async (id) => {
    const response = await api.get(`/files/${id}/download`);
    return response.data;
  },

  // Get view/preview URL
  getViewUrl: async (id) => {
    const response = await api.get(`/files/${id}/view`);
    return response.data;
  },

  // Star/unstar file
  toggleStar: async (id) => {
    const response = await api.patch(`/files/${id}/star`);
    return response.data;
  },

  // Move file to trash
  moveToTrash: async (id) => {
    const response = await api.patch(`/files/${id}/trash`);
    return response.data;
  },

  // Restore file from trash
  restoreFile: async (id) => {
    const response = await api.patch(`/files/${id}/restore`);
    return response.data;
  },

  // Permanently delete file
  deleteFile: async (id) => {
    const response = await api.delete(`/files/${id}`);
    return response.data;
  },

  // Get starred files
  getStarredFiles: async () => {
    return await filesAPI.getFiles({ starred: 'true' });
  },

  // Get trashed files
  getTrashedFiles: async () => {
    return await filesAPI.getFiles({ trashed: 'true' });
  },

  // Get non-trashed files
  getMyFiles: async () => {
    return await filesAPI.getFiles({ trashed: 'false' });
  },

  // Get shared files (files shared with user)
  getSharedFiles: async () => {
    const response = await api.get('/files/shared/with-me');
    return response.data;
  },

  // Get files I've shared with others
  getMySharedFiles: async () => {
    const response = await api.get('/files/shared/my-shares');
    return response.data;
  },

  // Share file with URL
  shareFileWithUrl: async (id, data) => {
    const response = await api.post(`/files/${id}/share/url`, data);
    return response.data;
  },

  // Share file via email
  shareFileWithEmail: async (id, data) => {
    const response = await api.post(`/files/${id}/share/email`, data);
    return response.data;
  },

  // Share to social/meme platform
  shareToSocial: async (id, data) => {
    const response = await api.post(`/files/${id}/share/social`, data);
    return response.data;
  },

  // Access shared file via token (public)
  accessSharedFile: async (token) => {
    const response = await api.get(`/files/shared/access/${token}`);
    return response.data;
  },

  // Revoke sharing
  revokeShare: async (shareId) => {
    const response = await api.delete(`/files/shared/${shareId}`);
    return response.data;
  },

  // Get recent files
  getRecentFiles: async () => {
    const response = await api.get('/files', { params: { limit: 10 } });
    return response.data;
  },
};

// ==================== Folders API ====================

export const foldersAPI = {
  // Get all folders
  getFolders: async (params = {}) => {
    const response = await api.get('/folders', { params });
    return response.data;
  },

  // Get single folder
  getFolder: async (id) => {
    const response = await api.get(`/folders/${id}`);
    return response.data;
  },

  // Create folder
  createFolder: async (data) => {
    const response = await api.post('/folders', data);
    return response.data;
  },

  // Delete folder
  deleteFolder: async (id) => {
    const response = await api.delete(`/folders/${id}`);
    return response.data;
  },

  // Rename folder
  renameFolder: async (id, newName) => {
    const response = await api.patch(`/folders/${id}`, { name: newName });
    return response.data;
  },

  // Move folder
  moveFolder: async (id, destinationId) => {
    const response = await api.patch(`/folders/${id}/move`, { destinationId });
    return response.data;
  },

  // Get folder contents
  getFolderContents: async (id) => {
    const response = await api.get(`/folders/${id}/contents`);
    return response.data;
  },
};

// ==================== Users API ====================

export const usersAPI = {
  // Get user profile
  getProfile: async () => {
    const response = await api.get('/users/profile');
    return response.data;
  },

  // Update user profile
  updateProfile: async (data) => {
    const response = await api.patch('/users/profile', data);
    return response.data;
  },

  // Update password
  changePassword: async (currentPassword, newPassword) => {
    const response = await api.post('/auth/change-password', { currentPassword, newPassword });
    return response.data;
  },

  // Delete account
  deleteAccount: async (password) => {
    const response = await api.delete('/auth/account', { data: { password } });
    return response.data;
  },

  // Get storage info
  getStorageInfo: async () => {
    const response = await api.get('/users/storage');
    return response.data;
  },

  // Get user settings
  getSettings: async () => {
    const response = await api.get('/users/settings');
    return response.data;
  },

  // Update user settings
  updateSettings: async (settings) => {
    const response = await api.patch('/users/settings', settings);
    return response.data;
  },
};

// ==================== Generic Request Methods ====================

export const apiRequest = {
  get: async (url, params = {}) => {
    const response = await api.get(url, { params });
    return response.data;
  },

  post: async (url, data = {}) => {
    const response = await api.post(url, data);
    return response.data;
  },

  patch: async (url, data = {}) => {
    const response = await api.patch(url, data);
    return response.data;
  },

  put: async (url, data = {}) => {
    const response = await api.put(url, data);
    return response.data;
  },

  delete: async (url) => {
    const response = await api.delete(url);
    return response.data;
  },
};

export default api;
