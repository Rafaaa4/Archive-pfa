import React from "react";
import { Users, Rocket, Award, Target, Heart, TrendingUp } from "lucide-react";

export default function About() {
  const stats = [
    { icon: Users, value: "50k+", label: "Users Worldwide" },
    { icon: Rocket, value: "99.99%", label: "Uptime Guarantee" },
    { icon: Award, value: "10+", label: "Awards Won" }
  ];

  const values = [
    {
      icon: Target,
      title: "Mission Driven",
      description: "We're committed to making cloud storage accessible, secure, and effortless for everyone."
    },
    {
      icon: Heart,
      title: "User First",
      description: "Every feature we build starts with understanding and solving real user problems."
    },
    {
      icon: TrendingUp,
      title: "Innovation",
      description: "We continuously push boundaries with cutting-edge technology and forward-thinking solutions."
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-stone-50 via-amber-50/30 to-stone-100">
      {/* Hero Section */}
      <section className="relative min-h-screen flex flex-col justify-center items-center px-6 md:px-8 text-center pt-24 pb-16">
        <div className="max-w-6xl mx-auto">
          <h1 
            className="text-6xl md:text-7xl lg:text-8xl font-black mb-8 leading-tight bg-gradient-to-r from-stone-900 via-cyan-600 to-blue-600 bg-clip-text text-transparent"
            style={{ fontFamily: '"Space Grotesk", sans-serif' }}
          >
            About Archive
          </h1>
          <p className="text-xl md:text-2xl text-stone-600 max-w-4xl mx-auto mb-16 font-light leading-relaxed">
            We believe in pushing the boundaries of what cloud storage can be.
            <br />
            Our mission is to provide secure, fast, and innovative solutions that empower
            <br className="hidden md:block" />
            individuals and businesses to achieve more.
          </p>

          {/* Stats Cards */}
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {stats.map((stat, i) => (
              <div 
                key={i} 
                className="group p-8 bg-white/60 backdrop-blur-sm border border-stone-200/50 rounded-3xl hover:shadow-xl hover:border-cyan-500/30 transition-all duration-300"
              >
                {/* Icon */}
                <div className="w-16 h-16 mx-auto mb-6 flex items-center justify-center bg-gradient-to-br from-cyan-500 to-blue-500 rounded-2xl group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300">
                  <stat.icon className="w-8 h-8 text-white" />
                </div>

                {/* Value */}
                <div 
                  className="text-5xl font-black mb-2 bg-gradient-to-r from-cyan-600 to-blue-600 bg-clip-text text-transparent"
                  style={{ fontFamily: '"Space Grotesk", sans-serif' }}
                >
                  {stat.value}
                </div>

                {/* Label */}
                <div className="text-stone-600 font-medium text-sm uppercase tracking-wider">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Vision Section */}
      <section className="relative py-20 px-6 md:px-8 bg-white/40">
        <div className="max-w-6xl mx-auto">
          {/* Section Header */}
          <div className="text-center mb-16">
            <h2 
              className="text-4xl md:text-5xl font-black mb-6 text-stone-900"
              style={{ fontFamily: '"Space Grotesk", sans-serif' }}
            >
              Our Vision
            </h2>
            <p className="text-lg text-stone-600 max-w-3xl mx-auto">
              Building the future of cloud storage, one innovation at a time
            </p>
          </div>

          {/* Content Grid */}
          <div className="grid md:grid-cols-3 gap-8">
            {values.map((value, i) => (
              <div 
                key={i}
                className="p-8 bg-white/60 backdrop-blur-sm border border-stone-200/50 rounded-3xl hover:shadow-xl hover:border-cyan-500/30 transition-all duration-300"
              >
                {/* Icon */}
                <div className="w-14 h-14 mb-6 flex items-center justify-center bg-gradient-to-br from-cyan-500 to-blue-500 rounded-xl">
                  <value.icon className="w-7 h-7 text-white" />
                </div>

                {/* Title */}
                <h3 
                  className="text-2xl font-bold text-stone-900 mb-4"
                  style={{ fontFamily: '"Space Grotesk", sans-serif' }}
                >
                  {value.title}
                </h3>

                {/* Description */}
                <p className="text-stone-600 leading-relaxed">
                  {value.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Story Section */}
      <section className="relative py-20 px-6 md:px-8">
        <div className="max-w-5xl mx-auto">
          <div className="p-12 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-3xl shadow-2xl text-center text-white">
            <h2 
              className="text-4xl md:text-5xl font-black mb-6"
              style={{ fontFamily: '"Space Grotesk", sans-serif' }}
            >
              Join Our Journey
            </h2>
            <p className="text-xl text-cyan-50 mb-10 max-w-3xl mx-auto leading-relaxed">
              We're redefining cloud storage with next-generation technology, military-grade security, 
              and global accessibility. Whether you're an individual or an enterprise, Archive empowers 
              you to store, share, and organize your data effortlessly.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button className="px-10 py-4 bg-white text-cyan-600 rounded-xl font-bold text-lg hover:scale-105 transition-all duration-300 shadow-lg">
                Get Started
              </button>
              <button className="px-10 py-4 border-2 border-white text-white rounded-xl font-bold text-lg hover:bg-white/10 transition-all duration-300">
                Contact Us
              </button>
            </div>
          </div>
        </div>
      </section>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700;800;900&family=Inter:wght@300;400;500;600;700&display=swap');
      `}</style>
    </div>
  );
}