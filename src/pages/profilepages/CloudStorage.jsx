/* eslint-disable react-hooks/set-state-in-effect */
import React, { useState, useEffect } from 'react';
import { File, Folder, Heart, Share2, Download, Trash2, Star, Image as ImageIcon, Plus } from 'lucide-react';

export default function CloudStorageDesign() {
  const [view, setView] = useState('grid');
  const [selectedItems, setSelectedItems] = useState([]);
  const [files, setFiles] = useState([]);

  useEffect(() => {
    // Mock API data (simulate user uploads)
    setFiles([
      { id: 1, name: 'Summer Vacation', type: 'folder', items: 120, date: '2026-01-01' },
      { id: 2, name: 'Project Screenshots', type: 'folder', items: 45, date: '2026-01-03' },
      { id: 3, name: 'mountain.jpg', type: 'image', size: '2.4 MB', date: '2026-01-05', thumbnail: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400' },
      { id: 4, name: 'ocean.jpg', type: 'image', size: '3.1 MB', date: '2026-01-06', thumbnail: 'https://images.unsplash.com/photo-1505142468610-359e7d316be0?w=400' },
      { id: 5, name: 'document.pdf', type: 'file', size: '5.2 MB', date: '2026-01-07' },
    ]);
  }, []);

  const toggleSelection = (id) => {
    setSelectedItems(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const handleUpload = (type) => {
    alert(`Upload ${type} clicked!`);
    // Here you can open a file dialog or handle your API upload
  };

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-stone-50 via-amber-50/30 to-stone-100 p-8">
      {/* View Toggle & Upload Buttons */}
      <div className="flex flex-wrap justify-between items-center mb-6 gap-4">
        <div className="flex gap-2">
          <button
            onClick={() => setView('grid')}
            className={`px-4 py-2 rounded ${view === 'grid' ? 'bg-stone-200' : 'bg-white/60 hover:bg-stone-100'} transition`}
          >
            Grid
          </button>
          <button
            onClick={() => setView('list')}
            className={`px-4 py-2 rounded ${view === 'list' ? 'bg-stone-200' : 'bg-white/60 hover:bg-stone-100'} transition`}
          >
            List
          </button>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => handleUpload('file')}
            className="flex items-center gap-1 px-4 py-2 bg-cyan-500 text-white rounded-full hover:scale-105 transition-transform"
          >
            <File className="w-4 h-4"/> Upload File
          </button>
          <button
            onClick={() => handleUpload('image')}
            className="flex items-center gap-1 px-4 py-2 bg-amber-500 text-white rounded-full hover:scale-105 transition-transform"
          >
            <ImageIcon className="w-4 h-4"/> Upload Image
          </button>
        </div>
      </div>

      {/* Grid View */}
      {view === 'grid' ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
          {files.map(file => (
            <div key={file.id} className="group relative bg-white/60 backdrop-blur-sm border border-stone-200/50 rounded-2xl overflow-hidden cursor-pointer hover:shadow-xl" onClick={() => toggleSelection(file.id)}>
              {/* Thumbnail */}
              <div className="aspect-square bg-stone-100 flex items-center justify-center overflow-hidden relative">
                {file.type === 'image' && file.thumbnail ? (
                  <img src={file.thumbnail} alt={file.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"/>
                ) : file.type === 'folder' ? (
                  <Folder className="w-12 h-12 text-amber-600/60"/>
                ) : (
                  <File className="w-12 h-12 text-stone-400/60"/>
                )}

                {/* Hover Actions */}
                <div className="absolute inset-0 flex items-end justify-end p-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 gap-1">
                  <button className="p-2 bg-white/90 rounded-full hover:bg-white shadow"><Heart className="w-4 h-4 text-stone-700"/></button>
                  <button className="p-2 bg-white/90 rounded-full hover:bg-white shadow"><Share2 className="w-4 h-4 text-stone-700"/></button>
                  <button className="p-2 bg-white/90 rounded-full hover:bg-white shadow"><Star className="w-4 h-4 text-stone-700"/></button>
                  <button className="p-2 bg-white/90 rounded-full hover:bg-white shadow"><Trash2 className="w-4 h-4 text-stone-700"/></button>
                </div>

                {/* Selection Indicator */}
                {selectedItems.includes(file.id) && (
                  <div className="absolute top-2 left-2 w-5 h-5 bg-stone-900 rounded-full flex items-center justify-center shadow-lg">
                    <div className="w-2 h-2 bg-white rounded-full"></div>
                  </div>
                )}
              </div>

              {/* File Info */}
              <div className="p-4">
                <h3 className="text-sm font-medium truncate">{file.name}</h3>
                <p className="text-xs text-stone-500">
                  {file.type === 'folder' ? `${file.items} items` : file.size} · {file.date}
                </p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        // List View
        <div className="bg-white/60 backdrop-blur-sm border border-stone-200/50 rounded-2xl divide-y">
          {files.map(file => (
            <div key={file.id} className="flex items-center justify-between p-4 hover:bg-stone-50 cursor-pointer group" onClick={() => toggleSelection(file.id)}>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 flex items-center justify-center bg-stone-100 rounded-lg">
                  {file.type === 'image' && file.thumbnail ? (
                    <img src={file.thumbnail} alt={file.name} className="w-full h-full object-cover rounded-lg"/>
                  ) : file.type === 'folder' ? (
                    <Folder className="w-6 h-6 text-amber-600"/>
                  ) : (
                    <File className="w-6 h-6 text-stone-400"/>
                  )}
                </div>
                <div>
                  <h3 className="text-sm font-medium truncate">{file.name}</h3>
                  <p className="text-xs text-stone-500">{file.type === 'folder' ? `${file.items} items` : file.size} · {file.date}</p>
                </div>
              </div>

              {/* Hover Actions */}
              <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <button className="p-2 hover:bg-stone-100 rounded-full"><Download className="w-4 h-4 text-stone-600"/></button>
                <button className="p-2 hover:bg-stone-100 rounded-full"><Share2 className="w-4 h-4 text-stone-600"/></button>
                <button className="p-2 hover:bg-stone-100 rounded-full"><Star className="w-4 h-4 text-stone-600"/></button>
                <button className="p-2 hover:bg-stone-100 rounded-full"><Trash2 className="w-4 h-4 text-stone-600"/></button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Floating Action Bar */}
      {selectedItems.length > 0 && (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 bg-stone-900 text-white px-6 py-3 rounded-full flex gap-4 items-center shadow-lg">
          {selectedItems.length} selected
          <div className="flex gap-2 border-l border-white/20 pl-4">
            <button className="p-2 hover:bg-white/10 rounded-full"><Download className="w-4 h-4"/></button>
            <button className="p-2 hover:bg-white/10 rounded-full"><Share2 className="w-4 h-4"/></button>
            <button className="p-2 hover:bg-white/10 rounded-full"><Star className="w-4 h-4"/></button>
            <button className="p-2 hover:bg-white/10 rounded-full"><Trash2 className="w-4 h-4"/></button>
          </div>
          <button onClick={() => setSelectedItems([])} className="ml-2 text-sm hover:text-stone-300">Clear</button>
        </div>
      )}
    </div>
  );
}
