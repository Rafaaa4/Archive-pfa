import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X, User } from "lucide-react";
import { getUserData, isAuthenticated } from "../../utils/auth";

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const user = getUserData();
  const isLoggedIn = isAuthenticated();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMobileMenuOpen(false);
  }, [location]);

  const pages = [
    { name: "Home", path: "/" },
    { name: "Services", path: "/services" },
    { name: "About", path: "/about" },
  ];

  const isActive = (path) => {
    if (path === "/") {
      return location.pathname === "/";
    }
    return location.pathname.startsWith(path);
  };

  return (
    <>
      <header 
        className={`fixed w-full z-50 transition-all duration-300 ${
          scrolled 
            ? "backdrop-blur-xl bg-white/80 dark:bg-gray-800/80 border-b border-stone-200 dark:border-gray-700 shadow-lg shadow-stone-200/20" 
            : "backdrop-blur-md bg-white/60 dark:bg-gray-800/60 border-b border-stone-200/50 dark:border-gray-700/50"
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 md:px-8 py-4 flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="group">
            <h1
              className="text-2xl md:text-3xl font-black bg-gradient-to-r from-cyan-500 to-blue-600 bg-clip-text text-transparent tracking-tight cursor-pointer group-hover:scale-105 transition-transform"
              style={{ fontFamily: '"Space Grotesk", sans-serif' }}
            >
              ARCHIVE
            </h1>
          </Link>

          {/* Desktop Menu */}
          <nav className="hidden md:flex gap-8 items-center">
            {pages.map((page) => (
              <Link
                key={page.name}
                to={page.path}
                className={`relative text-base font-bold capitalize transition-all ${
                  isActive(page.path)
                    ? "text-cyan-600"
                    : "text-stone-700 dark:text-stone-200 hover:text-cyan-600"
                }`}
                style={{ fontFamily: '"Space Grotesk", sans-serif' }}
              >
                {page.name}
                {isActive(page.path) && (
                  <div className="absolute -bottom-1 left-0 right-0 h-0.5 bg-cyan-500 rounded-full" />
                )}
              </Link>
            ))}
          </nav>

          {/* Action Buttons */}
          <div className="hidden md:flex items-center gap-4">
            {isLoggedIn && user ? (
              <Link
                to="/dashboard"
                className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-xl hover:shadow-lg transition-all"
                style={{ fontFamily: '"Space Grotesk", sans-serif' }}
              >
                <div className="w-6 h-6 bg-white/20 rounded-full flex items-center justify-center">
                  <User className="w-4 h-4 text-white" />
                </div>
                <span className="font-medium">{user?.name || user?.email || 'Dashboard'}</span>
              </Link>
            ) : (
              <>
                <Link
                  to="/signup"
                  className="px-6 py-2.5 text-stone-700 font-bold rounded-xl border-2 border-stone-300 hover:bg-white hover:border-cyan-500 transition-all"
                  style={{ fontFamily: '"Space Grotesk", sans-serif' }}
                >
                  Sign Up
                </Link>

                <Link
                  to="/login"
                  className="px-6 py-2.5 text-white font-bold rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:shadow-lg hover:shadow-cyan-500/50 transition-all"
                  style={{ fontFamily: '"Space Grotesk", sans-serif' }}
                >
                  Get Started
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden p-2 text-stone-700 hover:text-cyan-600 transition-colors"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </header>

      {/* Mobile Menu */}
      <div 
        className={`fixed inset-0 z-40 md:hidden transition-all duration-300 ${
          mobileMenuOpen 
            ? "opacity-100 pointer-events-auto" 
            : "opacity-0 pointer-events-none"
        }`}
      >
        {/* Backdrop */}
        <div 
          className="absolute inset-0 bg-stone-900/90 backdrop-blur-xl"
          onClick={() => setMobileMenuOpen(false)}
        />

        {/* Menu Content */}
        <div className="relative h-full flex flex-col justify-center items-center p-8">
          <nav className="flex flex-col gap-8 items-center mb-12">
            {pages.map((page) => (
              <Link
                key={page.name}
                to={page.path}
                onClick={() => setMobileMenuOpen(false)}
                className={`text-3xl font-bold capitalize transition-all ${
                  isActive(page.path) 
                    ? "text-cyan-400 scale-110" 
                    : "text-white hover:text-cyan-300 hover:scale-105"
                }`}
                style={{ fontFamily: '"Space Grotesk", sans-serif' }}
              >
                {page.name}
              </Link>
            ))}
          </nav>

          <div className="flex flex-col gap-4 w-full max-w-xs">
            <Link
              to="/signup"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full px-8 py-4 text-stone-700 font-bold rounded-xl border-2 border-stone-300 hover:bg-white transition-all text-center bg-white"
              style={{ fontFamily: '"Space Grotesk", sans-serif' }}
            >
              Sign Up
            </Link>

            <Link
              to="/login"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full px-8 py-4 text-white font-bold rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:scale-105 transition-all text-center"
              style={{ fontFamily: '"Space Grotesk", sans-serif' }}
            >
              Get Started
            </Link>
          </div>
        </div>
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700;800;900&display=swap');
      `}</style>
    </>
  );
}