import React, { useState, useEffect } from 'react';
import { 
  File, Folder, Download, Trash2, Star,
  Image as ImageIcon, Grid, List, Clock, X, Eye
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { filesAPI } from '../../services/api';
import { isAuthenticated, isTokenExpired, logout } from '../../utils/auth';
import { useDashboard } from '../../context/DashboardContext';

export default function Recent() {
  const { searchQuery } = useDashboard();
  const navigate = useNavigate();
  const [view, setView] = useState('list');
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
    
    fetchRecentFiles();
  }, []);

  // Filter files based on search query
  const filteredFiles = files.filter(file => {
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return file.name?.toLowerCase().includes(query);
    }
    return true;
  });

  const fetchRecentFiles = async () => {
    try {
      setLoading(true);
      const response = await filesAPI.getMyFiles();
      if (response.success) {
        // Sort by created_at descending to get recent files
        const sortedFiles = (response.data || []).sort((a, b) => 
          new Date(b.created_at) - new Date(a.created_at)
        );
        setFiles(sortedFiles.slice(0, 20));
      }
    } catch (error) {
      // Handle authentication errors
      if (error.response?.status === 403 || error.response?.status === 401) {
        logout();
        return;
      }
      setError('Failed to load recent files');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (fileId) => {
    try {
      const response = await filesAPI.getDownloadUrl(fileId);
      if (response.success) {
        window.open(response.data.downloadUrl, '_blank');
      }
    } catch {
      setError('Failed to download file');
    }
  };

  const handleViewFile = (fileId) => {
    navigate(`/view/${fileId}`);
  };

  const handleToggleStar = async (fileId, e) => {
    e.stopPropagation();
    try {
      const response = await filesAPI.toggleStar(fileId);
      if (response.success) {
        setFiles(prev => prev.map(file => 
          file.id === fileId ? { ...file, is_starred: response.data.is_starred } : file
        ));
      }
    } catch {
      // Silently fail
    }
  };

  const handleMoveToTrash = async () => {
    if (!window.confirm(`Move ${selectedItems.length} item(s) to trash?`)) return;
    
    try {
      for (const id of selectedItems) {
        await filesAPI.moveToTrash(id);
      }
      setFiles(prev => prev.filter(file => !selectedItems.includes(file.id)));
      setSelectedItems([]);
    } catch {
      setError('Failed to move items to trash');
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
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getTimeAgo = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} min ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
    return formatDate(dateString);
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
          Recent Files
        </h1>
        <p className="text-stone-600">Recently accessed files</p>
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
      </div>

      {/* Authentication Required Message */}
      {!loading && !isAuthenticated() && (
        <div className="flex flex-col items-center justify-center py-20">
          <div className="w-20 h-20 bg-stone-100 rounded-full flex items-center justify-center mb-4">
            <File className="w-10 h-10 text-stone-400" />
          </div>
          <h3 className="text-xl font-bold text-stone-900 mb-2">Please log in</h3>
          <p className="text-stone-600 text-center max-w-md">
            You need to be logged in to view your recent files
          </p>
          <a 
            href="/login" 
            className="mt-4 px-6 py-2 bg-cyan-500 text-white rounded-lg hover:bg-cyan-600 transition-colors"
          >
            Go to Login
          </a>
        </div>
      )}

      {/* Files Display */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-500"></div>
        </div>
      ) : files.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20">
          <div className="w-20 h-20 bg-stone-100 rounded-full flex items-center justify-center mb-4">
            <Clock className="w-10 h-10 text-stone-400" />
          </div>
          <h3 className="text-xl font-bold text-stone-900 mb-2">No recent files</h3>
          <p className="text-stone-600 text-center max-w-md">
            Your recently accessed files will appear here
          </p>
        </div>
      ) : filteredFiles.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20">
          <div className="w-20 h-20 bg-stone-100 rounded-full flex items-center justify-center mb-4">
            <Clock className="w-10 h-10 text-stone-400" />
          </div>
          <h3 className="text-xl font-bold text-stone-900 mb-2">No files found</h3>
          <p className="text-stone-600 text-center max-w-md">
            Try a different search term
          </p>
        </div>
      ) : view === 'grid' ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
          {filteredFiles.map(file => (
            <div 
              key={file.id} 
              className="group relative bg-white/60 backdrop-blur-sm border border-stone-200/50 rounded-2xl overflow-hidden cursor-pointer hover:shadow-xl hover:-translate-y-1 transition-all duration-300" 
              onClick={() => toggleSelection(file.id)}
            >
              <div className="aspect-square bg-stone-100 flex items-center justify-center overflow-hidden relative">
                {typeof getFileIcon(file) === 'string' ? (
                  <img 
                    src={getFileIcon(file)} 
                    alt={file.name} 
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                ) : (
                  getFileIcon(file)
                )}

                <div className="absolute inset-0 flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity bg-black/40">
                  <button 
                    onClick={(e) => { e.stopPropagation(); handleViewFile(file.id); }}
                    className="p-2 bg-white rounded-full hover:bg-stone-100 shadow-lg hover:scale-110 transition-transform"
                  >
                    <Eye className="w-4 h-4 text-stone-700" />
                  </button>
                  <button 
                    onClick={(e) => { e.stopPropagation(); handleDownload(file.id); }}
                    className="p-2 bg-white rounded-full hover:bg-stone-100 shadow-lg hover:scale-110 transition-transform"
                  >
                    <Download className="w-4 h-4 text-stone-700" />
                  </button>
                  <button 
                    onClick={(e) => { e.stopPropagation(); handleMoveToTrash(); }}
                    className="p-2 bg-white rounded-full hover:bg-stone-100 shadow-lg hover:scale-110 transition-transform"
                  >
                    <Trash2 className="w-4 h-4 text-stone-700" />
                  </button>
                </div>

                <button
                  onClick={(e) => handleToggleStar(file.id, e)}
                  className="absolute top-2 right-2 p-1.5 bg-white/90 rounded-full hover:bg-white shadow-lg opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Star 
                    className={`w-4 h-4 ${file.is_starred ? 'fill-yellow-400 text-yellow-400' : 'text-stone-600'}`}
                  />
                </button>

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
                  {formatFileSize(file.size)}
                </p>
                <p className="text-xs text-cyan-600 mt-1">
                  {getTimeAgo(file.created_at)}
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
              className="flex items-center justify-between p-4 hover:bg-stone-50/50 cursor-pointer group transition-colors" 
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
                    {formatFileSize(file.size)} · {getTimeAgo(file.created_at)}
                  </p>
                </div>
              </div>

              <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <button 
                  onClick={(e) => { e.stopPropagation(); handleDownload(file.id); }}
                  className="p-2 hover:bg-stone-100 rounded-full transition-colors"
                >
                  <Download className="w-4 h-4 text-stone-600" />
                </button>
                <button 
                  onClick={(e) => { e.stopPropagation(); handleToggleStar(file.id, e); }}
                  className="p-2 hover:bg-stone-100 rounded-full transition-colors"
                >
                  <Star className={`w-4 h-4 ${file.is_starred ? 'fill-yellow-400 text-yellow-400' : 'text-stone-600'}`} />
                </button>
                <button 
                  onClick={(e) => { e.stopPropagation(); handleMoveToTrash(); }}
                  className="p-2 hover:bg-stone-100 rounded-full transition-colors"
                >
                  <Trash2 className="w-4 h-4 text-stone-600" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Floating Action Bar */}
      {selectedItems.length > 0 && (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 bg-stone-900 text-white px-6 py-3 rounded-full flex gap-4 items-center shadow-2xl z-50">
          <span className="font-medium">{selectedItems.length} selected</span>
          <div className="flex gap-2 border-l border-white/20 pl-4">
            <button 
              onClick={handleMoveToTrash}
              className="p-2 hover:bg-white/10 rounded-full transition-colors"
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
