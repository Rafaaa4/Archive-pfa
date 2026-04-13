import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, Outlet, useLocation } from 'react-router-dom';
import { 
  Home, FolderOpen, Star, Clock, Trash2, Settings, 
  User, LogOut, Search, Menu, X, HardDrive, Upload, 
  Share2, Bell, ChevronDown, Trash, MessageCircle
} from 'lucide-react';
import { getUserData } from '../utils/auth';
import { DashboardProvider, useDashboard } from '../context/DashboardContext';
import DarkModeToggle from '../components/DarkModeToggle';


function DashboardContent() {
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);
  const { searchQuery, setSearchQuery, setTriggerUpload } = useDashboard();
  
  const user = getUserData();

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('isAuthenticated');
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setDropdownOpen(false);
    navigate('/login');
  };

  const handleUpload = () => {
    setTriggerUpload(true);
    setDropdownOpen(false);
  };

  const handleSettings = () => {
    navigate('/dashboard/settings');
    setDropdownOpen(false);
  };

  const handleDeleteAccount = () => {
    navigate('/dashboard/settings?tab=security');
    setDropdownOpen(false);
  };

  const handleProfile = () => {
    navigate('/dashboard/settings');
    setDropdownOpen(false);
  };

  const handleUpgrade = () => {
    navigate('/dashboard/upgrade');
    setSidebarOpen(false);
  };

  const menuItems = [
    { icon: Home, label: 'My Files', path: '/dashboard' },
    { icon: FolderOpen, label: 'Folders', path: '/dashboard/folders' },
    { icon: Star, label: 'Starred', path: '/dashboard/starred' },
    { icon: Clock, label: 'Recent', path: '/dashboard/recent' },
    { icon: Share2, label: 'Shared', path: '/dashboard/shared' },
    { icon: Trash2, label: 'Trash', path: '/dashboard/trash' },
    { icon: MessageCircle, label: 'Chat AI', path: '/dashboard/chat-ai' },
  ];

  const isActive = (path) => location.pathname === path;

  const storageUsed = 45.2; // GB
  const storageTotal = 100; // GB
  const storagePercentage = (storageUsed / storageTotal) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-stone-50 via-amber-50/30 to-stone-100 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      {/* Top Navbar */}
      <header className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl border-b border-stone-200/50 dark:border-gray-700 sticky top-0 z-50">
        <div className="px-4 md:px-6 py-4 flex items-center justify-between gap-4">
          {/* Left: Mobile Menu + Logo */}
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="lg:hidden p-2 hover:bg-stone-100 dark:hover:bg-gray-700 rounded-xl transition-colors"
            >
              <Menu className="w-6 h-6 text-stone-700 dark:text-gray-200" />
            </button>

            <Link to="/dashboard">
              <h1 
                className="text-2xl md:text-3xl font-black bg-gradient-to-r from-cyan-500 to-blue-600 bg-clip-text text-transparent"
                style={{ fontFamily: '"Space Grotesk", sans-serif' }}
              >
                ARCHIVE
              </h1>
            </Link>
          </div>

          {/* Center: Search Bar */}
          <div className="hidden md:flex items-center flex-1 max-w-2xl">
            <div className="relative w-full">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-stone-400" />
              <input
                type="text"
                placeholder="Search files and folders..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-white dark:bg-gray-700 border border-stone-200 dark:border-gray-600 rounded-xl focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all text-stone-900 dark:text-white placeholder-stone-400 dark:placeholder-gray-500"
              />
            </div>
          </div>

          {/* Right: Actions */}
          <div className="flex items-center gap-2">
            <DarkModeToggle />
            <button className="p-2 hover:bg-stone-100 dark:hover:bg-gray-700 rounded-xl transition-colors relative">
              <Bell className="w-5 h-5 text-stone-600 dark:text-gray-300" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
            </button>
            
            {/* Upload Button */}
            <button 
              onClick={handleUpload}
              className="hidden md:flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-xl hover:shadow-lg transition-all cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              <span>Upload</span>
            </button>
            
            {/* User Dropdown */}
            <div className="relative" ref={dropdownRef}>
              <button 
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center gap-2 p-2 hover:bg-stone-100 dark:hover:bg-gray-700 rounded-xl transition-colors"
              >
                <div className="w-8 h-8 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-full flex items-center justify-center">
                  <User className="w-4 h-4 text-white" />
                </div>
                <ChevronDown className={`w-4 h-4 text-stone-600 dark:text-gray-300 transition-transform ${dropdownOpen ? 'rotate-180' : ''}`} />
              </button>
              
              {/* Dropdown Menu */}
              {dropdownOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-gray-800 rounded-xl shadow-xl border border-stone-200 dark:border-gray-700 py-2 z-50">
                  {/* User Info */}
                  <div className="px-4 py-3 border-b border-stone-100 dark:border-gray-700">
                    <p className="text-sm font-semibold text-stone-900 dark:text-white">{user?.name || user?.email || 'User'}</p>
                    <p className="text-xs text-stone-500 dark:text-gray-400">{user?.email || ''}</p>
                  </div>
                  
                  {/* Dropdown Items */}
                  <button
                    onClick={handleProfile}
                    className="w-full flex items-center gap-3 px-4 py-2 text-stone-700 dark:text-gray-200 hover:bg-stone-50 dark:hover:bg-gray-700 transition-colors"
                  >
                    <User className="w-4 h-4" />
                    <span className="text-sm">Account</span>
                  </button>
                  
                  <button
                    onClick={handleSettings}
                    className="w-full flex items-center gap-3 px-4 py-2 text-stone-700 dark:text-gray-200 hover:bg-stone-50 dark:hover:bg-gray-700 transition-colors"
                  >
                    <Settings className="w-4 h-4" />
                    <span className="text-sm">Settings</span>
                  </button>
                  
                  <div className="border-t border-stone-100 dark:border-gray-700 mt-2 pt-2">
                    <button
                      onClick={handleDeleteAccount}
                      className="w-full flex items-center gap-3 px-4 py-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                    >
                      <Trash className="w-4 h-4" />
                      <span className="text-sm">Delete Account</span>
                    </button>
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-3 px-4 py-2 text-red-600 hover:bg-red-50 transition-colors"
                    >
                      <LogOut className="w-4 h-4" />
                      <span className="text-sm">Logout</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <aside 
          className={`fixed lg:static inset-y-0 left-0 top-[73px] w-64 bg-white/60 dark:bg-gray-800/60 backdrop-blur-xl border-r border-stone-200/50 dark:border-gray-700 transition-transform duration-300 z-40 ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
          }`}
        >
          <div className="flex flex-col h-[calc(100vh-73px)] p-4">
            {/* Mobile Close Button */}
            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden self-end p-2 hover:bg-stone-100 dark:hover:bg-gray-700 rounded-xl transition-colors mb-4"
            >
              <X className="w-5 h-5 text-stone-600 dark:text-gray-300" />
            </button>

            {/* Navigation Menu */}
            <nav className="flex-1 space-y-1">
              {menuItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                    isActive(item.path)
                      ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg'
                      : 'text-stone-700 dark:text-gray-200 hover:bg-stone-100 dark:hover:bg-gray-700'
                  }`}
                >
                  <item.icon className="w-5 h-5" />
                  <span className="font-medium">{item.label}</span>
                </Link>
              ))}

              {/* AI Chat Button */}
             
            </nav>

            {/* Storage Info */}
            <div className="mt-auto pt-4 border-t border-stone-200 dark:border-gray-700">
              <div className="p-4 bg-white/80 dark:bg-gray-700/80 rounded-xl border border-stone-200/50 dark:border-gray-600">
                <div className="flex items-center gap-2 mb-3">
                  <HardDrive className="w-5 h-5 text-cyan-600" />
                  <span className="text-sm font-semibold text-stone-900 dark:text-white">Storage</span>
                </div>
                
                {/* Progress Bar */}
                <div className="relative w-full h-2 bg-stone-200 dark:bg-gray-600 rounded-full overflow-hidden mb-2">
                  <div 
                    className="absolute inset-y-0 left-0 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-full transition-all"
                    style={{ width: `${storagePercentage}%` }}
                  />
                </div>
                
                <p className="text-xs text-stone-600 dark:text-gray-400">
                  {storageUsed} GB of {storageTotal} GB used
                </p>
                
                <button 
                  onClick={handleUpgrade}
                  className="w-full mt-3 px-4 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 text-white text-sm rounded-lg hover:shadow-lg transition-all cursor-pointer"
                >
                  Upgrade Plan
                </button>
              </div>
            </div>
          </div>
        </aside>

        {/* Mobile Sidebar Overlay */}
        {sidebarOpen && (
          <div 
            className="fixed inset-0 bg-black/50 z-30 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Main Content */}
        <main className="flex-1 min-h-[calc(100vh-73px)]">
          <Outlet />
        </main>
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700;800;900&display=swap');
      `}</style>
    </div>
  );
}

export default function DashboardLayout() {
  return (
    <DashboardProvider>
      <DashboardContent />
    </DashboardProvider>
  );
}
