import React, { useState, useEffect, useRef } from 'react';
import { 
  File, Folder, Star, Share2, Download, Trash2, 
  Image as ImageIcon, Grid, List, Upload, Filter, X, Eye
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { filesAPI } from '../../services/api';
import { isAuthenticated, isTokenExpired, logout } from '../../utils/auth';
import { useDashboard } from '../../context/DashboardContext';
import ShareModal from '../../components/ShareModal';

export default function MyFiles() {
  const { searchQuery, triggerUpload, setTriggerUpload } = useDashboard();
  const navigate = useNavigate();
  const [view, setView] = useState('grid');
  const [selectedItems, setSelectedItems] = useState([]);
  const [files, setFiles] = useState([]);
  const [filterType, setFilterType] = useState('all');
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState('');
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [shareFile, setShareFile] = useState(null);
  const fileInputRef = useRef(null);

  // Handle upload trigger from navbar
  useEffect(() => {
    if (triggerUpload) {
      setShowUploadModal(true);
      setTriggerUpload(false);
    }
  }, [triggerUpload, setTriggerUpload]);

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
    
    fetchFiles();
  }, []);

  const fetchFiles = async () => {
    try {
      setLoading(true);
      const response = await filesAPI.getMyFiles();
      if (response.success) {
        setFiles(response.data || []);
      }
    } catch (error) {
      // Handle authentication errors
      if (error.response?.status === 403 || error.response?.status === 401) {
        logout();
        return;
      }
      setError('Failed to load files');
    } finally {
      setLoading(false);
    }
  };

  const handleFileSelect = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      setUploading(true);
      setUploadProgress(0);

      const formData = new FormData();
      formData.append('file', file);
      formData.append('filename', file.name);
      formData.append('mime', file.type);
      formData.append('size', file.size);
      formData.append('name', file.name);

      const response = await filesAPI.uploadFile(formData);
      
      if (response.success) {
        setFiles(prev => [response.data, ...prev]);
        setShowUploadModal(false);
      }
    } catch {
      setError('Upload failed');
    } finally {
      setUploading(false);
      setUploadProgress(0);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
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
      // Silently fail for star action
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

  const filteredFiles = files.filter(file => {
    // First filter by type
    if (filterType === 'all') {
      if (file.is_trashed) return false;
    } else if (filterType === 'image') {
      if (file.is_trashed || !file.mime_type?.startsWith('image/')) return false;
    } else if (filterType === 'file') {
      if (file.is_trashed || file.mime_type?.startsWith('image/')) return false;
    }
    
    // Then filter by search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return file.name?.toLowerCase().includes(query);
    }
    
    return true;
  });
  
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
    return <File className="w-12 h-12 text-stone-400/60" />;
  };

  return (
    <div className="p-6 md:p-8">
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-black text-stone-900 dark:text-white mb-2" style={{ fontFamily: '"Space Grotesk", sans-serif' }}>
          My Files
        </h1>
        <p className="text-stone-600 dark:text-gray-400">Manage and organize your files</p>
      </div>

      {/* Error Message */}
      {error && (
        <div className="mb-4 bg-red-100 dark:bg-red-900/30 border border-red-400 dark:border-red-600 text-red-700 dark:text-red-400 px-4 py-3 rounded">
          {error}
          <button onClick={() => setError('')} className="float-right">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Toolbar */}
      <div className="flex flex-wrap justify-between items-center mb-6 gap-4">
        {/* View Toggle & Filter */}
        <div className="flex gap-2">
          <button
            onClick={() => setView('grid')}
            className={`p-2.5 rounded-xl transition-all ${
              view === 'grid' 
                ? 'bg-cyan-500 text-white shadow-lg' 
                : 'bg-white/60 dark:bg-gray-700/60 hover:bg-stone-100 dark:hover:bg-gray-600 text-stone-600 dark:text-gray-300'
            }`}
          >
            <Grid className="w-5 h-5" />
          </button>
          <button
            onClick={() => setView('list')}
            className={`p-2.5 rounded-xl transition-all ${
              view === 'list' 
                ? 'bg-cyan-500 text-white shadow-lg' 
                : 'bg-white/60 dark:bg-gray-700/60 hover:bg-stone-100 dark:hover:bg-gray-600 text-stone-600 dark:text-gray-300'
            }`}
          >
            <List className="w-5 h-5" />
          </button>

          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="ml-2 px-4 py-2.5 bg-white/60 dark:bg-gray-700/60 border border-stone-200 dark:border-gray-600 rounded-xl focus:outline-none focus:border-cyan-500 cursor-pointer text-stone-700 dark:text-gray-200"
          >
            <option value="all">All Files</option>
            <option value="image">Images</option>
            <option value="file">Documents</option>
          </select>
        </div>

        {/* Upload Button */}
        <div className="flex gap-2">
          <button 
            onClick={() => setShowUploadModal(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-cyan-500 text-white rounded-xl hover:bg-cyan-600 hover:shadow-lg transition-all"
          >
            <Upload className="w-4 h-4" />
            <span className="hidden sm:inline">Upload File</span>
          </button>
        </div>
      </div>

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full mx-4">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">Upload File</h3>
              <button onClick={() => setShowUploadModal(false)} className="p-2 hover:bg-stone-100 rounded-full">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div 
              className="border-2 border-dashed border-stone-300 rounded-xl p-8 text-center cursor-pointer hover:border-cyan-500 transition-colors"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="w-12 h-12 text-stone-400 mx-auto mb-4" />
              <p className="text-stone-600 mb-2">Click to upload or drag and drop</p>
              <p className="text-sm text-stone-500">Any file up to 5GB</p>
              <input
                ref={fileInputRef}
                type="file"
                className="hidden"
                onChange={handleFileSelect}
              />
            </div>

            {uploading && (
              <div className="mt-4">
                <div className="flex justify-between text-sm mb-1">
                  <span>Uploading...</span>
                  <span>{uploadProgress}%</span>
                </div>
                <div className="w-full bg-stone-200 rounded-full h-2">
                  <div 
                    className="bg-cyan-500 h-2 rounded-full transition-all"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Files Display */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-500"></div>
        </div>
      ) : filteredFiles.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20">
          <Folder className="w-20 h-20 text-stone-300 mb-4" />
          <p className="text-stone-500 text-lg">No files found</p>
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
                    onClick={(e) => { e.stopPropagation(); setShareFile(file); }}
                    className="p-2 bg-white rounded-full hover:bg-stone-100 shadow-lg hover:scale-110 transition-transform"
                  >
                    <Share2 className="w-4 h-4 text-stone-700" />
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
                  {formatFileSize(file.size)} · {formatDate(file.created_at)}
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
                    {formatFileSize(file.size)} · {formatDate(file.created_at)}
                  </p>
                </div>
              </div>

              <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <button 
                  onClick={(e) => { e.stopPropagation(); handleViewFile(file.id); }}
                  className="p-2 hover:bg-stone-100 rounded-full transition-colors"
                >
                  <Eye className="w-4 h-4 text-stone-600" />
                </button>
                <button 
                  onClick={(e) => { e.stopPropagation(); handleDownload(file.id); }}
                  className="p-2 hover:bg-stone-100 rounded-full transition-colors"
                >
                  <Download className="w-4 h-4 text-stone-600" />
                </button>
                <button 
                  onClick={(e) => { e.stopPropagation(); setShareFile(file); }}
                  className="p-2 hover:bg-stone-100 rounded-full transition-colors"
                >
                  <Share2 className="w-4 h-4 text-stone-600" />
                </button>
                <button 
                  onClick={(e) => { e.stopPropagation(); handleToggleStar(file.id, e); }}
                  className="p-2 hover:bg-stone-100 rounded-full transition-colors"
                >
                  <Star className={`w-4 h-4 ${file.is_starred ? 'fill-yellow-400 text-yellow-400' : 'text-stone-600'}`} />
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
            <button className="p-2 hover:bg-white/10 rounded-full transition-colors">
              <Download className="w-5 h-5" />
            </button>
            <button className="p-2 hover:bg-white/10 rounded-full transition-colors">
              <Share2 className="w-5 h-5" />
            </button>
            <button 
              onClick={handleMoveToTrash}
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

      {/* Share Modal */}
      {shareFile && (
        <ShareModal 
          file={shareFile} 
          onClose={() => setShareFile(null)}
          onShareComplete={(data) => {
            console.log('File shared:', data);
          }}
        />
      )}
    </div>
  );
}
