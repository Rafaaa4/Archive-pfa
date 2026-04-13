import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Navbar from './components/NavbarLodaing/Navbar';
import Home from './pages/lodaingpage/Homepage';
import Login from './pages/lodaingpage/Loginpage';
import Signup from './pages/lodaingpage/Signuppage';
import Services from './pages/lodaingpage/Servicepage';
import About from './pages/lodaingpage/Aboutpage';
import DashboardLayout from './layouts/DashboardLayout';
import MyFiles from './pages/dashboard/MyFiles';
import Starred from './pages/dashboard/Starred';
import Trash from './pages/dashboard/Trash';
import Folders from './pages/dashboard/Folders';
import Recent from './pages/dashboard/Recent';
import Shared from './pages/dashboard/Shared';
import Settings from './pages/dashboard/Settings';
import UpgradePlan from './pages/dashboard/UpgradePlan';
import Payment from './pages/dashboard/Payment';
import ChatAi from './pages/dashboard/ChatAi';
import OAuthCallback from './pages/lodaingpage/OAuthCallback';
import ForgotPassword from './pages/lodaingpage/ForgotPassword';
import ActivateAccount from './pages/lodaingpage/ActivateAccount';
import ResetPassword from './pages/lodaingpage/ResetPassword';
import FileViewer from './view/FileViewer';
import SharedFilePage from './pages/SharedFilePage';
import { isAuthenticated, isTokenExpired, logout } from './utils/auth';
import './App.css';

// Protected Route Component
function ProtectedRoute({ children }) {
  const auth = isAuthenticated();
  
  // Check if not authenticated or token is expired
  if (!auth || isTokenExpired()) {
    // Clear auth data
    logout();
    return <Navigate to="/login" replace />;
  }
  
  return children;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes with Navbar */}
        <Route 
          path='/' 
          element={
            <>
              <Navbar />
              <Home />
            </>
          } 
        />
        
        <Route 
          path='/about' 
          element={
            <>
              <Navbar />
              <About />
            </>
          } 
        />
        
        <Route 
          path='/services' 
          element={
            <>
              <Navbar />
              <Services />
            </>
          } 
        />
        
        {/* Auth Routes - No Navbar */}
        <Route path='/login' element={<Login />} />
        <Route path='/signup' element={<Signup />} />
        <Route path='/forgot-password' element={<ForgotPassword />} />
        <Route path='/reset-password' element={<ResetPassword />} />
        <Route path='/activate-account' element={<ActivateAccount />} />
        <Route path='/auth/callback' element={<OAuthCallback />} />
        
        {/* Dashboard Routes - With Sidebar Layout */}
        <Route 
          path='/dashboard' 
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          {/* Nested Routes inside Dashboard */}
          <Route index element={<MyFiles />} />
          <Route path='folders' element={<Folders />} />
          <Route path='starred' element={<Starred />} />
          <Route path='recent' element={<Recent />} />
          <Route path='shared' element={<Shared />} />
          <Route path='trash' element={<Trash />} />
          <Route path='settings' element={<Settings />} />
          <Route path='upgrade' element={<UpgradePlan />} />
          <Route path='payment' element={<Payment />} />
          <Route path='chat-ai' element={<ChatAi />} />
        </Route>

        {/* File Viewer Route */}
        <Route path='/view/:id' element={<FileViewer />} />

        {/* Shared File Access Routes (no auth required) */}
        <Route path='/shared/:token' element={<SharedFilePage />} />
        <Route path='/s/:token' element={<SharedFilePage />} />

        {/* Redirect old routes */}
        <Route path='/storage' element={<Navigate to="/dashboard" replace />} />
        <Route path='/cloud' element={<Navigate to="/dashboard" replace />} />
        
        {/* 404 Catch-all route */}
        <Route path='*' element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;