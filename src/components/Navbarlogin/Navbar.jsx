import React, { useState } from 'react';
import {  Grid3x3, List, Search, Plus } from 'lucide-react';

export default function Navbar() {
    const [view, setView] = useState('grid');
     
      const [activeTab, setActiveTab] = useState('all');
  return (
    <header className="border-b border-stone-900/10 bg-white/80 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-[1800px] mx-auto px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-8">
              <h1 className="text-3xl font-light tracking-tight text-stone-900" style={{ fontFamily: '"Playfair Display", serif' }}>
                Archive
              </h1>
              <nav className="flex gap-1 bg-stone-100/50 rounded-full p-1">
                {['all', 'images', 'files', 'starred'].map(tab => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`px-6 py-2 rounded-full text-sm font-light transition-all duration-300 capitalize ${
                      activeTab === tab 
                        ? 'bg-white text-stone-900 shadow-sm' 
                        : 'text-stone-600 hover:text-stone-900'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </nav>
            </div>

            <div className="flex items-center gap-4">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
                <input
                  type="text"
                  placeholder="Search your archive..."
                  className="pl-12 pr-6 py-3 bg-stone-100/50 border border-stone-200/50 rounded-full text-sm text-stone-900 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-stone-900/20 focus:bg-white transition-all w-80"
                />
              </div>
              
              <div className="flex gap-2 border-l border-stone-200 pl-4">
                <button className={`p-3 rounded-full transition-all ${view === 'grid' ? 'bg-stone-900 text-white' : 'text-stone-600 hover:bg-stone-100'}`} onClick={() => setView('grid')}>
                  <Grid3x3 className="w-4 h-4" />
                </button>
                <button className={`p-3 rounded-full transition-all ${view === 'list' ? 'bg-stone-900 text-white' : 'text-stone-600 hover:bg-stone-100'}`} onClick={() => setView('list')}>
                  <List className="w-4 h-4" />
                </button>
              </div>

              <button className="flex items-center gap-2 px-6 py-3 bg-stone-900 text-white rounded-full hover:bg-stone-800 transition-all shadow-lg hover:shadow-xl">
                <Plus className="w-4 h-4" />
                <span className="text-sm font-light">Upload</span>
              </button>
            </div>
          </div>
        </div>
      </header>
  )
}
