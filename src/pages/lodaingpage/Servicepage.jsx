import React from 'react';
import { Cloud, Shield, Share2, Smartphone, Zap, Database, CheckCircle } from 'lucide-react';

export default function Services() {
  const services = [
    {
      icon: Cloud,
      title: 'Cloud Storage',
      description: 'Secure unlimited storage for all your files, accessible from anywhere in the world.',
      features: ['Unlimited space', 'Auto-sync', 'Version history']
    },
    {
      icon: Shield,
      title: 'Advanced Security',
      description: 'Enterprise-grade encryption and security measures to protect your sensitive data.',
      features: ['End-to-end encryption', '2FA authentication', 'Regular backups']
    },
    {
      icon: Share2,
      title: 'Easy Sharing',
      description: 'Share files and folders with anyone, with granular permission controls.',
      features: ['Custom permissions', 'Expiring links', 'Team collaboration']
    },
    {
      icon: Smartphone,
      title: 'Multi-Platform',
      description: 'Access your files on any device - mobile, tablet, desktop, or web.',
      features: ['iOS & Android apps', 'Desktop sync', 'Web interface']
    },
    {
      icon: Zap,
      title: 'Lightning Fast',
      description: 'Blazing fast upload and download speeds with global CDN infrastructure.',
      features: ['Global servers', 'Smart caching', 'Optimized delivery']
    },
    {
      icon: Database,
      title: 'Smart Organization',
      description: 'AI-powered organization and search to find your files instantly.',
      features: ['Auto-tagging', 'Smart folders', 'Advanced search']
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-stone-50 via-amber-50/30 to-stone-100 py-20">
      <div className="max-w-[1400px] mx-auto px-6 md:px-8">
        {/* Section Header */}
        <div className="text-center mb-20 pt-20">
          <h2 
            className="text-5xl md:text-6xl font-black mb-6 bg-gradient-to-r from-stone-900 via-cyan-600 to-blue-600 bg-clip-text text-transparent"
            style={{ fontFamily: '"Space Grotesk", sans-serif' }}
          >
            Our Services
          </h2>
          <p className="text-xl text-stone-600 font-light max-w-3xl mx-auto">
            Comprehensive cloud solutions designed for individuals and enterprises
          </p>
        </div>

        {/* Services Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {services.map((service, i) => (
            <div 
              key={i}
              className="group p-10 bg-white/60 backdrop-blur-sm border border-stone-200/50 rounded-3xl hover:shadow-2xl hover:shadow-stone-200/50 hover:border-cyan-500/30 transition-all duration-300"
            >
              {/* Icon */}
              <div className="w-16 h-16 bg-gradient-to-br from-cyan-500 to-blue-500 rounded-2xl flex items-center justify-center mb-8 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
                <service.icon className="w-8 h-8 text-white" />
              </div>

              {/* Title */}
              <h3 
                className="text-2xl font-bold text-stone-900 mb-4 group-hover:text-cyan-600 transition-colors"
                style={{ fontFamily: '"Space Grotesk", sans-serif' }}
              >
                {service.title}
              </h3>

              {/* Description */}
              <p className="text-stone-600 font-light leading-relaxed mb-6">
                {service.description}
              </p>

              {/* Features */}
              <ul className="space-y-3">
                {service.features.map((feature, j) => (
                  <li 
                    key={j} 
                    className="flex items-center gap-3 text-sm text-stone-700 font-medium"
                  >
                    <CheckCircle className="w-5 h-5 text-cyan-500 flex-shrink-0" />
                    {feature}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom CTA */}
        <div className="mt-20 text-center p-12 bg-white/60 backdrop-blur-sm border border-stone-200/50 rounded-3xl">
          <h3 
            className="text-3xl md:text-4xl font-black mb-4 text-stone-900"
            style={{ fontFamily: '"Space Grotesk", sans-serif' }}
          >
            Need a Custom Solution?
          </h3>
          <p className="text-lg text-stone-600 mb-8 max-w-2xl mx-auto">
            Our enterprise team can help you build a tailored cloud storage solution for your organization.
          </p>
          <button className="px-10 py-4 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-xl font-bold text-lg hover:shadow-xl hover:shadow-cyan-500/50 transition-all duration-300">
            Contact Sales
          </button>
        </div>
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700;800;900&display=swap');
      `}</style>
    </div>
  );
}