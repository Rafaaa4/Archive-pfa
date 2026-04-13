import React, { useState, useEffect } from 'react';
import { 
  User, Bell, Shield, HardDrive, CreditCard, 
  LogOut, X, Save, Upload, Eye, EyeOff
} from 'lucide-react';
import { usersAPI } from '../../services/api';
import { isAuthenticated, isTokenExpired, logout, getUserData } from '../../utils/auth';

export default function Settings() {
  const [activeTab, setActiveTab] = useState('profile');
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
  });
  const [notifications, setNotifications] = useState({
    email: true,
    push: true,
    files: true,
  });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false
  });
  const [changingPassword, setChangingPassword] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState('');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const [showDeletePassword, setShowDeletePassword] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState(false);
  const [deleteMessage, setDeleteMessage] = useState('');

  useEffect(() => {
    if (!isAuthenticated()) {
      setLoading(false);
      return;
    }
    if (isTokenExpired()) {
      logout();
      setLoading(false);
      return;
    }
    
    // Load user data
    const userData = getUserData();
    if (userData) {
      setUser(userData);
      setFormData({
        name: userData.name || '',
        email: userData.email || '',
      });
    }
    setLoading(false);
  }, []);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const response = await usersAPI.updateProfile(formData);
      if (response.success) {
        setUser(response.data);
        localStorage.setItem('user', JSON.stringify(response.data));
        setMessage('Profile updated successfully');
        setTimeout(() => setMessage(''), 3000);
      }
    } catch (error) {
      setMessage(error.response?.data?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setPasswordMessage('New passwords do not match');
      return;
    }

    if (passwordData.newPassword.length < 6) {
      setPasswordMessage('New password must be at least 6 characters');
      return;
    }

    try {
      setChangingPassword(true);
      setPasswordMessage('');
      const response = await usersAPI.changePassword(
        passwordData.currentPassword,
        passwordData.newPassword
      );
      
      if (response.success) {
        setPasswordMessage('Password changed successfully!');
        setTimeout(() => {
          setShowPasswordModal(false);
          setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
          setPasswordMessage('');
        }, 2000);
      }
    } catch (error) {
      setPasswordMessage(error.response?.data?.message || 'Failed to change password');
    } finally {
      setChangingPassword(false);
    }
  };

  const handleDeleteAccount = async (e) => {
    e.preventDefault();
    
    // Check if user is OAuth (Google) - no password needed
    const isOAuth = user?.provider && user.provider !== 'email';
    
    if (!isOAuth && !deletePassword) {
      setDeleteMessage('Please enter your password');
      return;
    }

    try {
      setDeletingAccount(true);
      setDeleteMessage('');
      const response = await usersAPI.deleteAccount(deletePassword || '');
      
      if (response.success) {
        setDeleteMessage('Account deleted successfully!');
        setTimeout(() => {
          // Clear all local storage and redirect to login
          localStorage.clear();
          window.location.href = '/login';
        }, 1500);
      }
    } catch (error) {
      setDeleteMessage(error.response?.data?.message || 'Failed to delete account');
    } finally {
      setDeletingAccount(false);
    }
  };

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'storage', label: 'Storage', icon: HardDrive },
    { id: 'security', label: 'Security', icon: Shield },
  ];

  return (
    <div className="p-6 md:p-8">
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-black text-stone-900 mb-2" style={{ fontFamily: '"Space Grotesk", sans-serif' }}>
          Settings
        </h1>
        <p className="text-stone-600">Manage your account settings</p>
      </div>

      {/* Success/Error Message */}
      {message && (
        <div className="mb-6 bg-cyan-100 border border-cyan-400 text-cyan-700 px-4 py-3 rounded">
          {message}
        </div>
      )}

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar Tabs */}
        <div className="lg:w-64 flex-shrink-0">
          <div className="bg-white/60 backdrop-blur-sm border border-stone-200/50 rounded-2xl p-4">
            <nav className="space-y-1">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                    activeTab === tab.id
                      ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg'
                      : 'text-stone-700 hover:bg-stone-100'
                  }`}
                >
                  <tab.icon className="w-5 h-5" />
                  <span className="font-medium">{tab.label}</span>
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1">
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-500"></div>
            </div>
          ) : !isAuthenticated() ? (
            <div className="flex flex-col items-center justify-center py-20">
              <h3 className="text-xl font-bold text-stone-900 mb-2">Please log in</h3>
              <p className="text-stone-600">You need to be logged in to view settings</p>
            </div>
          ) : (
            <div className="bg-white/60 backdrop-blur-sm border border-stone-200/50 rounded-2xl p-6">
              {/* Profile Tab */}
              {activeTab === 'profile' && (
                <div>
                  <h2 className="text-xl font-bold text-stone-900 mb-6">Profile Settings</h2>
                  <form onSubmit={handleSaveProfile}>
                    <div className="mb-6">
                      <label className="block text-sm font-medium text-stone-700 mb-2">
                        Full Name
                      </label>
                      <input
                        type="text"
                        value={formData.name}
                        onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                        className="w-full px-4 py-3 bg-white border border-stone-200 rounded-xl focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all"
                      />
                    </div>
                    
                    <div className="mb-6">
                      <label className="block text-sm font-medium text-stone-700 mb-2">
                        Email Address
                      </label>
                      <input
                        type="email"
                        value={formData.email}
                        disabled
                        className="w-full px-4 py-3 bg-stone-100 border border-stone-200 rounded-xl focus:outline-none cursor-not-allowed"
                      />
                      <p className="text-xs text-stone-500 mt-1">Email cannot be changed</p>
                    </div>
                    
                    <div className="flex justify-end">
                      <button
                        type="submit"
                        disabled={saving}
                        className="flex items-center gap-2 px-6 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-xl hover:shadow-lg transition-all disabled:opacity-50"
                      >
                        <Save className="w-4 h-4" />
                        {saving ? 'Saving...' : 'Save Changes'}
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* Notifications Tab */}
              {activeTab === 'notifications' && (
                <div>
                  <h2 className="text-xl font-bold text-stone-900 mb-6">Notification Preferences</h2>
                  <div className="space-y-4">
                    <label className="flex items-center justify-between p-4 bg-white/50 rounded-xl cursor-pointer">
                      <div>
                        <p className="font-medium text-stone-900">Email Notifications</p>
                        <p className="text-sm text-stone-500">Receive updates via email</p>
                      </div>
                      <input
                        type="checkbox"
                        checked={notifications.email}
                        onChange={(e) => setNotifications(prev => ({ ...prev, email: e.target.checked }))}
                        className="w-5 h-5 text-cyan-500 rounded focus:ring-cyan-500"
                      />
                    </label>
                    
                    <label className="flex items-center justify-between p-4 bg-white/50 rounded-xl cursor-pointer">
                      <div>
                        <p className="font-medium text-stone-900">Push Notifications</p>
                        <p className="text-sm text-stone-500">Receive browser notifications</p>
                      </div>
                      <input
                        type="checkbox"
                        checked={notifications.push}
                        onChange={(e) => setNotifications(prev => ({ ...prev, push: e.target.checked }))}
                        className="w-5 h-5 text-cyan-500 rounded focus:ring-cyan-500"
                      />
                    </label>
                    
                    <label className="flex items-center justify-between p-4 bg-white/50 rounded-xl cursor-pointer">
                      <div>
                        <p className="font-medium text-stone-900">File Activity</p>
                        <p className="text-sm text-stone-500">Notifications for file uploads and shares</p>
                      </div>
                      <input
                        type="checkbox"
                        checked={notifications.files}
                        onChange={(e) => setNotifications(prev => ({ ...prev, files: e.target.checked }))}
                        className="w-5 h-5 text-cyan-500 rounded focus:ring-cyan-500"
                      />
                    </label>
                  </div>
                </div>
              )}

              {/* Storage Tab */}
              {activeTab === 'storage' && (
                <div>
                  <h2 className="text-xl font-bold text-stone-900 mb-6">Storage</h2>
                  <div className="mb-6">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium text-stone-900">Storage Used</span>
                      <span className="text-stone-600">
                        {user?.storage_used ? (user.storage_used / 1024 / 1024 / 1024).toFixed(2) : 0} GB of {user?.storage_limit ? (user.storage_limit / 1024 / 1024 / 1024).toFixed(0) : 5} GB
                      </span>
                    </div>
                    <div className="relative w-full h-4 bg-stone-200 rounded-full overflow-hidden">
                      <div 
                        className="absolute inset-y-0 left-0 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-full transition-all"
                        style={{ width: `${user ? (user.storage_used / user.storage_limit) * 100 : 0}%` }}
                      />
                    </div>
                  </div>
                  <button className="flex items-center gap-2 px-6 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-xl hover:shadow-lg transition-all">
                    <CreditCard className="w-4 h-4" />
                    Upgrade Plan
                  </button>
                </div>
              )}

              {/* Security Tab */}
              {activeTab === 'security' && (
                <div>
                  <h2 className="text-xl font-bold text-stone-900 mb-6">Security</h2>
                  <div className="space-y-4">
                    {/* Only show Change Password for non-OAuth users */}
                    {(!user?.provider || user.provider === 'email') && (
                      <button 
                        onClick={() => setShowPasswordModal(true)}
                        className="w-full flex items-center justify-between p-4 bg-white/50 rounded-xl hover:bg-stone-100 transition-colors"
                      >
                        <div>
                          <p className="font-medium text-stone-900">Change Password</p>
                          <p className="text-sm text-stone-500">Update your account password</p>
                        </div>
                        <ChevronRight className="w-5 h-5 text-stone-400" />
                      </button>
                    )}
                    
                    <button className="w-full flex items-center justify-between p-4 bg-white/50 rounded-xl hover:bg-stone-100 transition-colors">
                      <div>
                        <p className="font-medium text-stone-900">Two-Factor Authentication</p>
                        <p className="text-sm text-stone-500">Add an extra layer of security</p>
                      </div>
                      <span className="px-3 py-1 bg-stone-200 text-stone-600 text-sm rounded-full">Disabled</span>
                    </button>
                    
                    <button 
                      onClick={() => setShowDeleteModal(true)}
                      className="w-full flex items-center justify-between p-4 bg-red-50 rounded-xl hover:bg-red-100 transition-colors"
                    >
                      <div>
                        <p className="font-medium text-red-600">Delete Account</p>
                        <p className="text-sm text-red-500">Permanently delete your account and data</p>
                      </div>
                      <X className="w-5 h-5 text-red-400" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Password Change Modal */}
      {showPasswordModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-stone-900">Change Password</h3>
              <button 
                onClick={() => {
                  setShowPasswordModal(false);
                  setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
                  setPasswordMessage('');
                }}
                className="p-2 hover:bg-stone-100 rounded-xl transition-colors"
              >
                <X className="w-5 h-5 text-stone-500" />
              </button>
            </div>

            {passwordMessage && (
              <div className={`mb-4 px-4 py-3 rounded-xl ${passwordMessage.includes('success') || passwordMessage.includes('successfully') ? 'bg-green-100 text-green-700 border border-green-400' : 'bg-red-100 text-red-700 border border-red-400'}`}>
                {passwordMessage}
              </div>
            )}

            <form onSubmit={handleChangePassword}>
              <div className="mb-4">
                <label className="block text-sm font-medium text-stone-700 mb-2">
                  Current Password
                </label>
                <div className="relative">
                  <input
                    type={showPasswords.current ? 'text' : 'password'}
                    value={passwordData.currentPassword}
                    onChange={(e) => setPasswordData(prev => ({ ...prev, currentPassword: e.target.value }))}
                    className="w-full px-4 py-3 pr-12 bg-white border border-stone-200 rounded-xl focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPasswords(prev => ({ ...prev, current: !prev.current }))}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-stone-500 hover:text-stone-700"
                  >
                    {showPasswords.current ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-stone-700 mb-2">
                  New Password
                </label>
                <div className="relative">
                  <input
                    type={showPasswords.new ? 'text' : 'password'}
                    value={passwordData.newPassword}
                    onChange={(e) => setPasswordData(prev => ({ ...prev, newPassword: e.target.value }))}
                    className="w-full px-4 py-3 pr-12 bg-white border border-stone-200 rounded-xl focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPasswords(prev => ({ ...prev, new: !prev.new }))}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-stone-500 hover:text-stone-700"
                  >
                    {showPasswords.new ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              <div className="mb-6">
                <label className="block text-sm font-medium text-stone-700 mb-2">
                  Confirm New Password
                </label>
                <div className="relative">
                  <input
                    type={showPasswords.confirm ? 'text' : 'password'}
                    value={passwordData.confirmPassword}
                    onChange={(e) => setPasswordData(prev => ({ ...prev, confirmPassword: e.target.value }))}
                    className="w-full px-4 py-3 pr-12 bg-white border border-stone-200 rounded-xl focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPasswords(prev => ({ ...prev, confirm: !prev.confirm }))}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-stone-500 hover:text-stone-700"
                  >
                    {showPasswords.confirm ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowPasswordModal(false);
                    setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
                    setPasswordMessage('');
                  }}
                  className="flex-1 px-6 py-3 border border-stone-200 text-stone-700 rounded-xl hover:bg-stone-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={changingPassword}
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-xl hover:shadow-lg transition-all disabled:opacity-50"
                >
                  {changingPassword ? 'Changing...' : 'Change Password'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Account Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-red-600">Delete Account</h3>
              <button 
                onClick={() => {
                  setShowDeleteModal(false);
                  setDeletePassword('');
                  setDeleteMessage('');
                }}
                className="p-2 hover:bg-stone-100 rounded-xl transition-colors"
              >
                <X className="w-5 h-5 text-stone-500" />
              </button>
            </div>

            <div className="mb-4 p-4 bg-red-50 rounded-xl">
              <p className="text-red-700 text-sm">
                <strong>Warning:</strong> This action cannot be undone. All your files, folders, and data will be permanently deleted.
              </p>
            </div>

            {deleteMessage && (
              <div className={`mb-4 px-4 py-3 rounded-xl ${deleteMessage.includes('success') ? 'bg-green-100 text-green-700 border border-green-400' : 'bg-red-100 text-red-700 border border-red-400'}`}>
                {deleteMessage}
              </div>
            )}

            <form onSubmit={handleDeleteAccount}>
              {/* Only show password field for non-OAuth users */}
              {(!user?.provider || user.provider === 'email') && (
                <div className="mb-6">
                  <label className="block text-sm font-medium text-stone-700 mb-2">
                    Enter your password to confirm
                  </label>
                  <div className="relative">
                    <input
                      type={showDeletePassword ? 'text' : 'password'}
                      value={deletePassword}
                      onChange={(e) => setDeletePassword(e.target.value)}
                      className="w-full px-4 py-3 pr-12 bg-white border border-stone-200 rounded-xl focus:outline-none focus:border-red-500 focus:ring-2 focus:ring-red-500/20 transition-all"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowDeletePassword(!showDeletePassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-stone-500 hover:text-stone-700"
                    >
                      {showDeletePassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>
              )}

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowDeleteModal(false);
                    setDeletePassword('');
                    setDeleteMessage('');
                  }}
                  className="flex-1 px-6 py-3 border border-stone-200 text-stone-700 rounded-xl hover:bg-stone-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={deletingAccount}
                  className="flex-1 px-6 py-3 bg-red-600 text-white rounded-xl hover:bg-red-700 transition-colors disabled:opacity-50"
                >
                  {deletingAccount ? 'Deleting...' : 'Delete Account'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function ChevronRight(props) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="m9 18 6-6-6-6" />
    </svg>
  );
}
