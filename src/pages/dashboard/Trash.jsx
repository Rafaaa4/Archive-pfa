import React, { useState, useEffect } from 'react';
import { 
  File, Folder, Trash2, RotateCcw, X, 
  Image as ImageIcon, Grid, List, AlertTriangle
} from 'lucide-react';
import { filesAPI } from '../../services/api';
import { isAuthenticated, isTokenExpired, logout } from '../../utils/auth';
import { useDashboard } from '../../context/DashboardContext';

export default function Trash() {
  const { searchQuery } = useDashboard();
  const [view, setView] = useState('grid');
  const [selectedItems, setSelectedItems] = useState([]);
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    // Check authentication before fetching
    if (!isAuthenticated()) {
      setLoading(false);
      return;
    }
    
    // Check if token is expired
    if (isTokenExpired()) {
      logout();
      setLoading(false);
      return;
    }
    
    fetchTrashedFiles();
  }, []);

  // Filter files based on search query
  const filteredFiles = files.filter(file => {
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return file.name?.toLowerCase().includes(query);
    }
    return true;
  });

  const fetchTrashedFiles = async () => {
    try {
      setLoading(true);
      const response = await filesAPI.getTrashedFiles();
      if (response.success) {
        setFiles(response.data || []);
      }
    } catch (error) {
      // Handle authentication errors
      if (error.response?.status === 403 || error.response?.status === 401) {
        logout();
        return;
      }
      setError('Failed to load trash');
    } finally {
      setLoading(false);
    }
  };

  const handleRestore = async (fileId) => {
    try {
      const response = await filesAPI.restoreFile(fileId);
      if (response.success) {
        setFiles(prev => prev.filter(file => file.id !== fileId));
      }
    } catch {
      setError('Failed to restore file');
    }
  };

  const handleRestoreAll = async () => {
    if (!window.confirm('Restore all items from trash?')) return;
    
    try {
      for (const file of files) {
        await filesAPI.restoreFile(file.id);
      }
      setFiles([]);
    } catch {
      setError('Failed to restore some files');
    }
  };

  const handlePermanentDelete = async (fileId) => {
    if (!window.confirm('This will permanently delete the file. This action cannot be undone.')) return;
    
    try {
      const response = await filesAPI.deleteFile(fileId);
      if (response.success) {
        setFiles(prev => prev.filter(file => file.id !== fileId));
      }
    } catch {
      setError('Failed to delete file permanently');
    }
  };

  const handleEmptyTrash = async () => {
    if (!window.confirm('Empty trash? All items will be permanently deleted.')) return;
    
    try {
      for (const file of files) {
        await filesAPI.deleteFile(file.id);
      }
      setFiles([]);
    } catch {
      setError('Failed to empty trash');
    }
  };

  const toggleSelection = (id) => {
    setSelectedItems(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const formatFileSize = (bytes) => {
    if (!bytes) return '0 B';
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return `${(bytes / Math.pow(1024, i)).toFixed(1)} ${sizes[i]}`;
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getFileIcon = (file) => {
    if (file.mime_type?.startsWith('image/')) {
      return file.thumbnail_url || <ImageIcon className="w-12 h-12 text-stone-400/60" />;
    }
    if (file.file_type === 'folder') {
      return <Folder className="w-12 h-12 text-amber-600/60" />;
    }
    return <File className="w-12 h-12 text-stone-400/60" />;
  };

  return (
    <div className="p-6 md:p-8">
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-black text-stone-900 mb-2" style={{ fontFamily: '"Space Grotesk", sans-serif' }}>
          Trash
        </h1>
        <p className="text-stone-600">Deleted files are kept for 30 days</p>
      </div>

      {/* Error Message */}
      {error && (
        <div className="mb-4 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          {error}
          <button onClick={() => setError('')} className="float-right">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Toolbar */}
      <div className="flex flex-wrap justify-between items-center mb-6 gap-4">
        <div className="flex gap-2">
          <button
            onClick={() => setView('grid')}
            className={`p-2.5 rounded-xl transition-all ${
              view === 'grid' 
                ? 'bg-cyan-500 text-white shadow-lg' 
                : 'bg-white/60 hover:bg-stone-100 text-stone-600'
            }`}
          >
            <Grid className="w-5 h-5" />
          </button>
          <button
            onClick={() => setView('list')}
            className={`p-2.5 rounded-xl transition-all ${
              view === 'list' 
                ? 'bg-cyan-500 text-white shadow-lg' 
                : 'bg-white/60 hover:bg-stone-100 text-stone-600'
            }`}
          >
            <List className="w-5 h-5" />
          </button>
        </div>

        {files.length > 0 && filteredFiles.length > 0 && (
          <div className="flex gap-2">
            <button 
              onClick={handleRestoreAll}
              className="flex items-center gap-2 px-4 py-2.5 bg-green-500 text-white rounded-xl hover:bg-green-600 transition-all"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Restore All</span>
            </button>
            <button 
              onClick={handleEmptyTrash}
              className="flex items-center gap-2 px-4 py-2.5 bg-red-500 text-white rounded-xl hover:bg-red-600 transition-all"
            >
              <Trash2 className="w-4 h-4" />
              <span>Empty Trash</span>
            </button>
          </div>
        )}
      </div>

      {/* Files Display */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-500"></div>
        </div>
      ) : filteredFiles.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20">
          <Trash2 className="w-20 h-20 text-stone-300 mb-4" />
          <p className="text-stone-500 text-lg">
            {searchQuery ? 'No files found' : 'Trash is empty'}
          </p>
        </div>
      ) : view === 'grid' ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
          {filteredFiles.map(file => (
            <div 
              key={file.id} 
              className="group relative bg-white/60 backdrop-blur-sm border border-stone-200/50 rounded-2xl overflow-hidden cursor-pointer hover:shadow-xl hover:-translate-y-1 transition-all duration-300 opacity-75" 
              onClick={() => toggleSelection(file.id)}
            >
              <div className="aspect-square bg-stone-100 flex items-center justify-center overflow-hidden relative">
                {typeof getFileIcon(file) === 'string' ? (
                  <img 
                    src={getFileIcon(file)} 
                    alt={file.name} 
                    className="w-full h-full object-cover"
                  />
                ) : (
                  getFileIcon(file)
                )}

                <div className="absolute inset-0 flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity bg-black/40">
                  <button 
                    onClick={(e) => { e.stopPropagation(); handleRestore(file.id); }}
                    className="p-2 bg-green-500 rounded-full hover:bg-green-600 shadow-lg hover:scale-110 transition-transform"
                    title="Restore"
                  >
                    <RotateCcw className="w-4 h-4 text-white" />
                  </button>
                  <button 
                    onClick={(e) => { e.stopPropagation(); handlePermanentDelete(file.id); }}
                    className="p-2 bg-red-500 rounded-full hover:bg-red-600 shadow-lg hover:scale-110 transition-transform"
                    title="Delete Permanently"
                  >
                    <X className="w-4 h-4 text-white" />
                  </button>
                </div>

                {selectedItems.includes(file.id) && (
                  <div className="absolute top-2 left-2 w-6 h-6 bg-cyan-500 rounded-full flex items-center justify-center shadow-lg">
                    <div className="w-2.5 h-2.5 bg-white rounded-full"></div>
                  </div>
                )}
              </div>

              <div className="p-4">
                <h3 className="text-sm font-medium truncate text-stone-800">
                  {file.name}
                </h3>
                <p className="text-xs text-stone-500 mt-1">
                  {formatFileSize(file.size)} · {formatDate(file.trashed_at || file.created_at)}
                </p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white/60 backdrop-blur-sm border border-stone-200/50 rounded-2xl divide-y divide-stone-200/50">
          {filteredFiles.map(file => (
            <div 
              key={file.id} 
              className="flex items-center justify-between p-4 hover:bg-stone-50/50 cursor-pointer group transition-colors opacity-75" 
              onClick={() => toggleSelection(file.id)}
            >
              <div className="flex items-center gap-4 flex-1 min-w-0">
                <div className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all ${
                  selectedItems.includes(file.id)
                    ? 'bg-cyan-500 border-cyan-500'
                    : 'border-stone-300 group-hover:border-cyan-500'
                }`}>
                  {selectedItems.includes(file.id) && (
                    <div className="w-2 h-2 bg-white rounded-full"></div>
                  )}
                </div>

                <div className="w-10 h-10 flex-shrink-0 flex items-center justify-center bg-stone-100 rounded-lg overflow-hidden">
                  {typeof getFileIcon(file) === 'string' ? (
                    <img 
                      src={getFileIcon(file)} 
                      alt={file.name} 
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    getFileIcon(file)
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-medium truncate text-stone-800">
                    {file.name}
                  </h3>
                  <p className="text-xs text-stone-500">
                    {formatFileSize(file.size)} · {formatDate(file.trashed_at || file.created_at)}
                  </p>
                </div>
              </div>

              <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <button 
                  onClick={(e) => { e.stopPropagation(); handleRestore(file.id); }}
                  className="p-2 hover:bg-green-100 rounded-full transition-colors"
                  title="Restore"
                >
                  <RotateCcw className="w-4 h-4 text-green-600" />
                </button>
                <button 
                  onClick={(e) => { e.stopPropagation(); handlePermanentDelete(file.id); }}
                  className="p-2 hover:bg-red-100 rounded-full transition-colors"
                  title="Delete Permanently"
                >
                  <X className="w-4 h-4 text-red-600" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Warning Banner */}
      {files.length > 0 && (
        <div className="mt-6 bg-amber-100 border border-amber-400 text-amber-700 px-4 py-3 rounded-lg flex items-center gap-2">
          <AlertTriangle className="w-5 h-5" />
          <span className="text-sm">Files in trash are deleted after 30 days</span>
        </div>
      )}

      {/* Floating Action Bar */}
      {selectedItems.length > 0 && (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 bg-stone-900 text-white px-6 py-3 rounded-full flex gap-4 items-center shadow-2xl z-50">
          <span className="font-medium">{selectedItems.length} selected</span>
          <div className="flex gap-2 border-l border-white/20 pl-4">
            <button 
              onClick={handleRestoreAll}
              className="p-2 hover:bg-green-500/20 rounded-full transition-colors"
            >
              <RotateCcw className="w-5 h-5" />
            </button>
            <button 
              onClick={handleEmptyTrash}
              className="p-2 hover:bg-red-500/20 rounded-full transition-colors"
            >
              <Trash2 className="w-5 h-5" />
            </button>
          </div>
          <button 
            onClick={() => setSelectedItems([])} 
            className="ml-2 text-sm hover:text-stone-300 transition-colors"
          >
            Clear
          </button>
        </div>
      )}
    </div>
  );
}
