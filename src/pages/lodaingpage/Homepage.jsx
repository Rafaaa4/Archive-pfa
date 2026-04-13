import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Shield, Zap, Globe, CheckCircle } from "lucide-react";

export default function Home() {
  const features = [
    {
      icon: Shield,
      title: "Military-Grade Security",
      description: "Your data protected with quantum-resistant encryption and advanced security protocols"
    },
    {
      icon: Zap,
      title: "Lightning Speed",
      description: "Transfer files at unprecedented speeds with our global CDN infrastructure"
    },
    {
      icon: Globe,
      title: "Worldwide Access",
      description: "Access your files from anywhere on Earth with seamless synchronization"
    }
  ];

  const stats = [
    { value: "99.99%", label: "Uptime Guarantee" },
    { value: "256-bit", label: "Encryption" },
    { value: "50k+", label: "Active Users" },
    { value: "<10ms", label: "Response Time" }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-stone-50 via-amber-50/30 to-stone-100">
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center px-6 md:px-8 pt-24 pb-16">
        <div className="max-w-7xl mx-auto w-full">
          <div className="text-center mb-16">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-6 py-2.5 mb-8 border border-cyan-500/30 rounded-full bg-white/60 backdrop-blur-sm">
              <div className="w-2 h-2 bg-cyan-500 rounded-full"></div>
              <span className="text-sm text-cyan-600 font-semibold tracking-wide">NEXT-GEN CLOUD STORAGE</span>
            </div>

            {/* Main Heading */}
            <h1 
              className="text-6xl md:text-7xl lg:text-8xl font-black mb-8 leading-tight bg-gradient-to-r from-stone-900 via-cyan-600 to-blue-600 bg-clip-text text-transparent"
              style={{ fontFamily: '"Space Grotesk", sans-serif' }}
            >
              Store. Share.
              <br />
              Secure.
            </h1>

            {/* Subheading */}
            <p className="text-xl md:text-2xl text-stone-600 mb-12 max-w-3xl mx-auto font-light">
              Experience the future of cloud storage with enterprise-grade security,
              <br className="hidden md:block" />
              <span className="text-cyan-600 font-medium">blazing-fast speeds, and unlimited space.</span>
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-16">
              <Link to="/storage">
                <button className="group px-10 py-4 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-xl font-bold text-lg hover:shadow-xl hover:shadow-cyan-500/50 transition-all duration-300">
                  <span className="flex items-center gap-3">
                    Start Free Trial
                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </span>
                </button>
              </Link>
              
              <Link to="/services">
                <button className="px-10 py-4 border-2 border-stone-300 text-stone-700 rounded-xl font-bold text-lg hover:bg-white hover:border-cyan-500 transition-all duration-300">
                  Learn More
                </button>
              </Link>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-5xl mx-auto">
              {stats.map((stat, i) => (
                <div 
                  key={i} 
                  className="p-6 bg-white/60 backdrop-blur-sm border border-stone-200/50 rounded-2xl hover:shadow-lg hover:border-cyan-500/30 transition-all duration-300"
                >
                  <div 
                    className="text-4xl md:text-5xl font-black mb-2 bg-gradient-to-r from-cyan-600 to-blue-600 bg-clip-text text-transparent"
                    style={{ fontFamily: '"Space Grotesk", sans-serif' }}
                  >
                    {stat.value}
                  </div>
                  <div className="text-sm text-stone-600 font-medium">
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="relative py-20 px-6 md:px-8 bg-white/40">
        <div className="max-w-7xl mx-auto">
          {/* Section Header */}
          <div className="text-center mb-16">
            <h2 
              className="text-4xl md:text-5xl font-black mb-6 text-stone-900"
              style={{ fontFamily: '"Space Grotesk", sans-serif' }}
            >
              Why Choose Archive?
            </h2>
            <p className="text-xl text-stone-600 max-w-2xl mx-auto">
              Built with the latest technology to give you the best experience
            </p>
          </div>

          {/* Features Grid */}
          <div className="grid md:grid-cols-3 gap-8">
            {features.map((feature, i) => (
              <div 
                key={i}
                className="group p-8 bg-white/60 backdrop-blur-sm border border-stone-200/50 rounded-3xl hover:shadow-xl hover:border-cyan-500/30 transition-all duration-300"
              >
                {/* Icon */}
                <div className="w-16 h-16 mb-6 rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                  <feature.icon className="w-8 h-8 text-white" />
                </div>

                {/* Content */}
                <h3 
                  className="text-2xl font-bold mb-4 text-stone-900"
                  style={{ fontFamily: '"Space Grotesk", sans-serif' }}
                >
                  {feature.title}
                </h3>
                <p className="text-stone-600 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative py-20 px-6 md:px-8">
        <div className="max-w-5xl mx-auto text-center">
          <div className="p-12 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-3xl shadow-2xl">
            <h2 
              className="text-4xl md:text-5xl font-black mb-6 text-white"
              style={{ fontFamily: '"Space Grotesk", sans-serif' }}
            >
              Ready to Get Started?
            </h2>
            <p className="text-xl text-cyan-50 mb-10 max-w-2xl mx-auto">
              Join thousands of users who trust Archive for their cloud storage needs.
              <br />
              Start your free trial today, no credit card required.
            </p>
            
            <Link to="/storage">
              <button className="group px-12 py-5 bg-white text-cyan-600 rounded-xl font-black text-xl hover:scale-105 transition-all duration-300 shadow-lg">
                <span className="flex items-center gap-3 justify-center">
                  Get Started Now
                  <ArrowRight className="w-6 h-6 group-hover:translate-x-2 transition-transform" />
                </span>
              </button>
            </Link>
          </div>
        </div>
      </section>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700;800;900&family=Inter:wght@300;400;500;600;700&display=swap');
      `}</style>
    </div>
  );
}