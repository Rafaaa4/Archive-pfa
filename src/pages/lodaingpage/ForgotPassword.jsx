import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowRight, CheckCircle, AlertCircle } from 'lucide-react';
import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      await axios.post(`${API_BASE_URL}/auth/forgot-password`, { email });
      setIsSubmitted(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send reset link. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-stone-50 via-amber-50/30 to-stone-100 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="backdrop-blur-xl bg-white/60 border border-stone-200/50 rounded-3xl p-8 shadow-2xl shadow-stone-200/20">
          <div className="mb-8">
            <h2 
              className="text-3xl font-bold text-stone-900 mb-2"
              style={{ fontFamily: '"Space Grotesk", sans-serif' }}
            >
              Reset <span className="bg-gradient-to-r from-cyan-500 to-blue-600 bg-clip-text text-transparent">Password</span>
            </h2>
            <p className="text-stone-600">
              {isSubmitted 
                ? "Check your inbox for instructions" 
                : "Enter your email to receive a password reset link"}
            </p>
          </div>

          {isSubmitted ? (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="p-6 bg-green-50 border border-green-200 rounded-2xl flex flex-col items-center text-center">
                <CheckCircle className="w-12 h-12 text-green-500 mb-4" />
                <p className="text-green-800 font-medium">Reset link sent successfully!</p>
                <p className="text-green-600 text-sm mt-1">If an account exists for {email}, you will receive an email shortly.</p>
              </div>
              <Link 
                to="/login"
                className="w-full py-4 bg-stone-900 rounded-xl font-bold text-white hover:bg-black transition-all flex items-center justify-center gap-2"
              >
                Back to Login
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              {error && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-xl flex items-center gap-3">
                  <AlertCircle className="w-5 h-5 text-red-500" />
                  <p className="text-red-600 text-sm">{error}</p>
                </div>
              )}

              <div>
                <label className="block text-sm font-semibold text-stone-700 mb-2">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-stone-400" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full pl-12 pr-4 py-3 bg-white border border-stone-200 rounded-xl text-stone-900 placeholder-stone-300 focus:outline-none focus:border-cyan-500 focus:ring-4 focus:ring-cyan-500/10 transition-all font-medium"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-4 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-xl font-bold text-white hover:shadow-xl hover:shadow-cyan-500/30 disabled:opacity-50 transition-all duration-300 flex items-center justify-center gap-2 group"
              >
                {isLoading ? (
                  <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    Send Reset Link
                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </button>
            </form>
          )}

          <p className="mt-8 text-center text-sm text-stone-600">
            Remember your password?{' '}
            <Link to="/login" className="text-cyan-600 hover:text-cyan-700 font-bold transition-colors">
              Sign In
            </Link>
          </p>
        </div>
      </div>
      
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;700;800&family=Inter:wght@400;500;600&display=swap');
      `}</style>
    </div>
  );
}
