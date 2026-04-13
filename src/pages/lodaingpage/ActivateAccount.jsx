import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle, Mail, Loader2, AlertCircle, ArrowRight } from 'lucide-react';
import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

export default function ActivateAccount() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const [status, setStatus] = useState(token ? 'activating' : 'pending');
  const [error, setError] = useState('');

  useEffect(() => {
    if (token && status === 'activating') {
      const activate = async () => {
        try {
          await axios.post(`${API_BASE_URL}/auth/activate`, { token });
          setStatus('success');
        } catch (err) {
          setStatus('error');
          setError(err.response?.data?.message || 'Activation failed. The link may be invalid or expired.');
        }
      };
      activate();
    }
  }, [token, status]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-stone-50 via-amber-50/30 to-stone-100 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="backdrop-blur-xl bg-white/60 border border-stone-200/50 rounded-[2.5rem] p-10 shadow-2xl shadow-stone-200/20 text-center">
          
          {status === 'pending' && (
            <div className="animate-in fade-in zoom-in duration-700">
              <div className="w-20 h-20 bg-cyan-50 dark:bg-cyan-900/20 rounded-full flex items-center justify-center mx-auto mb-8 shadow-inner">
                <Mail className="w-10 h-10 text-cyan-600" />
              </div>
              <h2 className="text-3xl font-black text-stone-900 mb-4 tracking-tight" style={{ fontFamily: '"Space Grotesk", sans-serif' }}>Check Your Email</h2>
              <p className="text-stone-600 mb-8 leading-relaxed font-medium">
                We've sent an activation link to your inbox. Please click the link to verify your account and start your journey.
              </p>
              <Link 
                to="/login"
                className="w-full py-4 bg-stone-900 hover:bg-black text-white rounded-2xl font-bold transition-all flex items-center justify-center gap-2"
              >
                Back to Login
              </Link>
            </div>
          )}

          {status === 'activating' && (
            <div className="py-10">
              <div className="relative w-24 h-24 mx-auto mb-8">
                <div className="absolute inset-0 bg-cyan-500/10 rounded-full animate-ping opacity-20"></div>
                <div className="relative w-full h-full bg-white border border-stone-100 rounded-full flex items-center justify-center shadow-lg">
                  <Loader2 className="w-10 h-10 text-cyan-600 animate-spin" />
                </div>
              </div>
              <h2 className="text-2xl font-black text-stone-900 mb-2 truncate" style={{ fontFamily: '"Space Grotesk", sans-serif' }}>Activating Account</h2>
              <p className="text-stone-400 font-bold uppercase tracking-[0.2em] text-[10px]">Verifying Protocol Matrix...</p>
            </div>
          )}

          {status === 'success' && (
            <div className="animate-in fade-in zoom-in duration-700">
              <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-8 shadow-inner shadow-green-200/50">
                <CheckCircle className="w-10 h-10 text-green-500" />
              </div>
              <h2 className="text-3xl font-black text-stone-900 mb-4 tracking-tight" style={{ fontFamily: '"Space Grotesk", sans-serif' }}>Account Ready</h2>
              <p className="text-stone-600 mb-10 leading-relaxed font-medium">
                Your account has been successfully verified. You can now access your secure digital archive.
              </p>
              <Link 
                to="/login"
                className="w-full py-4 bg-gradient-to-r from-cyan-500 to-blue-600 hover:shadow-2xl hover:shadow-cyan-500/40 text-white rounded-2xl font-bold transition-all flex items-center justify-center gap-2 group"
              >
                Sign In Now
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          )}

          {status === 'error' && (
            <div className="animate-in fade-in zoom-in duration-700">
              <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-8 shadow-inner shadow-red-200/50">
                <AlertCircle className="w-10 h-10 text-red-500" />
              </div>
              <h2 className="text-2xl font-black text-stone-900 mb-4 tracking-tight" style={{ fontFamily: '"Space Grotesk", sans-serif' }}>Activation Failed</h2>
              <p className="text-red-500 mb-10 font-bold text-sm bg-red-50 py-3 rounded-xl border border-red-100">
                {error}
              </p>
              <div className="space-y-4">
                <Link 
                  to="/signup"
                  className="w-full py-4 bg-stone-900 hover:bg-black text-white rounded-2xl font-bold transition-all flex items-center justify-center gap-2"
                >
                  Create New Account
                </Link>
                <Link 
                  to="/login"
                  className="block text-sm text-stone-400 font-bold uppercase tracking-widest hover:text-stone-900 transition-colors"
                >
                  Return to Archive
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
      
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;700;800&display=swap');
        .animate-in { animation-fill-mode: both; }
        .zoom-in { animation-name: zoomIn; }
        @keyframes zoomIn { from { scale: 0.95; opacity: 0; } to { scale: 1; opacity: 1; } }
      `}</style>
    </div>
  );
}
