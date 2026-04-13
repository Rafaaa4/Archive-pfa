import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

export default function OAuthCallback() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState('processing');
  const [error, setError] = useState(null);

  useEffect(() => {
    const handleOAuthCallback = async () => {
      try {
        // Get access_token from URL hash (Supabase OAuth returns it in hash)
        const hash = window.location.hash || '';
        let accessToken = null;

        // Parse hash fragment
        if (hash.includes('access_token')) {
          const params = new URLSearchParams(hash.substring(1)); // Remove '#'
          accessToken = params.get('access_token');
        }

        // Also check query params as fallback
        if (!accessToken) {
          accessToken = searchParams.get('access_token');
        }

        // Check for OAuth errors
        const oauthError = searchParams.get('error') || new URLSearchParams(hash.substring(1)).get('error');
        const errorDescription = searchParams.get('error_description') || new URLSearchParams(hash.substring(1)).get('error_description');

        if (oauthError) {
          console.error('OAuth error:', oauthError, errorDescription);
          setError(errorDescription || oauthError);
          setTimeout(() => navigate('/login?error=' + encodeURIComponent(errorDescription || oauthError)), 2000);
          return;
        }

        if (!accessToken) {
          console.error('No access token found in OAuth callback');
          setError('No access token received from Google');
          setTimeout(() => navigate('/login?error=no_token'), 2000);
          return;
        }

        console.log('Exchanging OAuth token...');

        // Exchange the Supabase token with our backend for a JWT using a clean axios instance
        const response = await axios.post(`${API_BASE_URL}/auth/exchange-token`, {
          access_token: accessToken,
          provider: 'google'
        }, {
          headers: { 'Content-Type': 'application/json' },
          timeout: 10000
        });
        
        console.log('Token exchange response:', response.data);
        
        if (response.data.success && response.data.data?.token) {
          // Store our JWT token
          localStorage.setItem('token', response.data.data.token);
          localStorage.setItem('isAuthenticated', 'true');
          setStatus('success');
          setTimeout(() => navigate('/dashboard'), 500);
        } else {
          console.error('Token exchange failed:', response.data.message);
          setError(response.data.message || 'Token exchange failed');
          setTimeout(() => navigate('/login?error=token_exchange_failed'), 2000);
        }
      } catch (err) {
        console.error('Token exchange error:', err.response?.data || err.message);
        setError(err.response?.data?.message || 'Failed to complete authentication');
        setTimeout(() => navigate('/login?error=auth_failed'), 2000);
      }
    };

    // Small delay to ensure page is loaded
    const timer = setTimeout(handleOAuthCallback, 100);
    return () => clearTimeout(timer);
  }, [navigate, searchParams]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-stone-50 via-amber-50/30 to-stone-100 flex items-center justify-center">
      <div className="text-center">
        {status === 'processing' ? (
          <>
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-500 mx-auto mb-4"></div>
            <p className="text-stone-600">Completing sign in...</p>
          </>
        ) : status === 'success' ? (
          <>
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500 mx-auto mb-4"></div>
            <p className="text-stone-600">Redirecting to dashboard...</p>
          </>
        ) : (
          <>
            <div className="w-12 h-12 mx-auto mb-4 bg-red-100 rounded-full flex items-center justify-center">
              <svg className="w-6 h-6 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </div>
            <p className="text-stone-600">Error: {error}</p>
            <p className="text-stone-500 text-sm mt-2">Redirecting to login...</p>
          </>
        )}
      </div>
    </div>
  );
}
