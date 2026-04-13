import React, { useState, useEffect, useRef } from 'react';
import { 
  Folder, FolderPlus, ChevronRight, Grid, List, 
  File, Image as ImageIcon, Upload, X, Home
} from 'lucide-react';
import { foldersAPI, filesAPI } from '../../services/api';
import { isAuthenticated, isTokenExpired, logout } from '../../utils/auth';
import { useDashboard } from '../../context/DashboardContext';

export default function Folders() {
  const { searchQuery } = useDashboard();
  const [view, setView] = useState('grid');
  const [folders, setFolders] = useState([]);
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentFolder, setCurrentFolder] = useState(null);
  const [folderPath, setFolderPath] = useState([{ id: null, name: 'My Files' }]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!isAuthenticated()) {
      setLoading(false);
      return;
    }
    if (isTokenExpired()) {
      logout();
      setLoading(false);
      return;
    }
    loadFolders();
  }, []);

  // Filter folders based on search query
  const filteredFolders = folders.filter(folder => {
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return folder.name?.toLowerCase().includes(query);
    }
    return true;
  });

  // Filter files based on search query
  const filteredFiles = files.filter(file => {
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return file.name?.toLowerCase().includes(query);
    }
    return true;
  });

  const loadFolders = async () => {
    try {
      setLoading(true);
      const response = await foldersAPI.getFolders();
      if (response.success) {
        setFolders(response.data || []);
      }
    } catch (error) {
      if (error.response?.status === 403 || error.response?.status === 401) {
        logout();
        return;
      }
      setError('Failed to load folders');
    } finally {
      setLoading(false);
    }
  };

  const loadFolderContents = async (folderId) => {
    try {
      setLoading(true);
      setCurrentFolder(folderId);
      
      // Load folder details for breadcrumb
      const folderResponse = await foldersAPI.getFolder(folderId);
      
      // Load folder contents
      const contentsResponse = await foldersAPI.getFolderContents(folderId);
      
      if (contentsResponse.success) {
        setFolders(contentsResponse.data?.folders || []);
        setFiles(contentsResponse.data?.files || []);
      }
      
      // Update breadcrumb
      if (folderResponse.success) {
        setFolderPath(prev => [...prev, { id: folderId, name: folderResponse.data.name }]);
      }
    } catch (error) {
      if (error.response?.status === 403 || error.response?.status === 401) {
        logout();
        return;
      }
      setError('Failed to load folder contents');
    } finally {
      setLoading(false);
    }
  };

  const navigateToFolder = (folder) => {
    loadFolderContents(folder.id);
  };

  const navigateToPath = (index) => {
    const newPath = folderPath.slice(0, index + 1);
    setFolderPath(newPath);
    
    if (index === 0) {
      setCurrentFolder(null);
      loadFolders();
    } else {
      loadFolderContents(newPath[newPath.length - 1].id);
    }
  };

  const handleCreateFolder = async (e) => {
    e.preventDefault();
    if (!newFolderName.trim()) return;
    
    try {
      setIsCreating(true);
      const response = await foldersAPI.createFolder({
        name: newFolderName,
        parentId: currentFolder
      });
      
      if (response.success) {
        setFolders(prev => [...prev, response.data]);
        setShowCreateModal(false);
        setNewFolderName('');
      }
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to create folder');
    } finally {
      setIsCreating(false);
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
      formData.append('folderId', currentFolder || '');

      const response = await filesAPI.uploadFile(formData);
      
      if (response.success) {
        setFiles(prev => [response.data, ...prev]);
        setShowUploadModal(false);
      }
    } catch (error) {
      setError(error.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
      setUploadProgress(0);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatFileSize = (bytes) => {
    if (!bytes) return '';
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return `${(bytes / Math.pow(1024, i)).toFixed(1)} ${sizes[i]}`;
  };

  const getFileIcon = (file) => {
    if (file.mime_type?.startsWith('image/')) {
      return <ImageIcon className="w-12 h-12 text-stone-400/60" />;
    }
    return <File className="w-12 h-12 text-stone-400/60" />;
  };

  return (
    <div className="p-6 md:p-8">
      {/* Page Header */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-stone-900 mb-2" style={{ fontFamily: '"Space Grotesk", sans-serif' }}>
            Folders
          </h1>
          <p className="text-stone-600">Organize your files in folders</p>
        </div>
        
        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-xl hover:shadow-lg transition-all"
        >
          <FolderPlus className="w-5 h-5" />
          <span>New Folder</span>
        </button>
        
        <button
          onClick={() => setShowUploadModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-white border border-stone-200 text-stone-700 rounded-xl hover:bg-stone-50 transition-all"
        >
          <Upload className="w-5 h-5" />
          <span>Upload</span>
        </button>
      </div>

      {/* Breadcrumb Navigation */}
      <div className="flex items-center gap-2 mb-6 text-sm">
        {folderPath.map((item, index) => (
          <React.Fragment key={item.id || 'root'}>
            {index > 0 && <ChevronRight className="w-4 h-4 text-stone-400" />}
            <button
              onClick={() => navigateToPath(index)}
              className={`flex items-center gap-1 hover:text-cyan-600 transition-colors ${
                index === folderPath.length - 1 
                  ? 'text-stone-900 font-medium' 
                  : 'text-stone-600'
              }`}
            >
              {index === 0 && <Home className="w-4 h-4" />}
              {item.name}
            </button>
          </React.Fragment>
        ))}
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
        
        <p className="text-sm text-stone-600">
          {filteredFolders.length + filteredFiles.length} items
          {searchQuery && (
            <span className="ml-2 text-cyan-600">
              (filtered from {folders.length + files.length})
            </span>
          )}
        </p>
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-500"></div>
        </div>
      ) : folders.length === 0 && files.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20">
          <div className="w-20 h-20 bg-stone-100 rounded-full flex items-center justify-center mb-4">
            <Folder className="w-10 h-10 text-stone-400" />
          </div>
          <h3 className="text-xl font-bold text-stone-900 mb-2">No folders yet</h3>
          <p className="text-stone-600 text-center max-w-md mb-4">
            Create your first folder to organize your files
          </p>
          <button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-cyan-500 text-white rounded-lg hover:bg-cyan-600 transition-colors"
          >
            <FolderPlus className="w-5 h-5" />
            <span>Create Folder</span>
          </button>
        </div>
      ) : filteredFolders.length === 0 && filteredFiles.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20">
          <div className="w-20 h-20 bg-stone-100 rounded-full flex items-center justify-center mb-4">
            <Folder className="w-10 h-10 text-stone-400" />
          </div>
          <h3 className="text-xl font-bold text-stone-900 mb-2">No files found</h3>
          <p className="text-stone-600 text-center max-w-md">
            Try a different search term
          </p>
        </div>
      ) : view === 'grid' ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
          {/* Folders */}
          {filteredFolders.map(folder => (
            <div 
              key={folder.id}
              onClick={() => navigateToFolder(folder)}
              className="group bg-white/60 backdrop-blur-sm border border-stone-200/50 rounded-2xl overflow-hidden cursor-pointer hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
            >
              <div className="aspect-square bg-amber-50/50 flex items-center justify-center">
                <Folder className="w-16 h-16 text-amber-600/60 group-hover:text-amber-600 transition-colors" />
              </div>
              <div className="p-4">
                <h3 className="text-sm font-medium truncate text-stone-800">{folder.name}</h3>
                <p className="text-xs text-stone-500 mt-1">
                  {formatDate(folder.created_at)}
                </p>
              </div>
            </div>
          ))}
          
          {/* Files */}
          {filteredFiles.map(file => (
            <div 
              key={file.id}
              className="bg-white/60 backdrop-blur-sm border border-stone-200/50 rounded-2xl overflow-hidden cursor-pointer hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
            >
              <div className="aspect-square bg-stone-100 flex items-center justify-center overflow-hidden">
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
              <div className="p-4">
                <h3 className="text-sm font-medium truncate text-stone-800">{file.name}</h3>
                <p className="text-xs text-stone-500 mt-1">
                  {formatFileSize(file.size)}
                </p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white/60 backdrop-blur-sm border border-stone-200/50 rounded-2xl divide-y divide-stone-200/50">
          {/* Folders */}
          {filteredFolders.map(folder => (
            <div 
              key={folder.id}
              onClick={() => navigateToFolder(folder)}
              className="flex items-center justify-between p-4 hover:bg-stone-50/50 cursor-pointer group transition-colors"
            >
              <div className="flex items-center gap-4 flex-1 min-w-0">
                <div className="w-10 h-10 flex-shrink-0 flex items-center justify-center bg-amber-100 rounded-lg">
                  <Folder className="w-6 h-6 text-amber-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-medium truncate text-stone-800">{folder.name}</h3>
                  <p className="text-xs text-stone-500">
                    {formatDate(folder.created_at)}
                  </p>
                </div>
              </div>
            </div>
          ))}
          
          {/* Files */}
          {filteredFiles.map(file => (
            <div 
              key={file.id}
              className="flex items-center justify-between p-4 hover:bg-stone-50/50 cursor-pointer group transition-colors"
            >
              <div className="flex items-center gap-4 flex-1 min-w-0">
                <div className="w-10 h-10 flex-shrink-0 flex items-center justify-center bg-stone-100 rounded-lg">
                  {typeof getFileIcon(file) === 'string' ? (
                    <img 
                      src={getFileIcon(file)} 
                      alt={file.name} 
                      className="w-full h-full object-cover rounded-lg"
                    />
                  ) : (
                    getFileIcon(file)
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-medium truncate text-stone-800">{file.name}</h3>
                  <p className="text-xs text-stone-500">
                    {formatFileSize(file.size)} · {formatDate(file.created_at)}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Folder Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md mx-4">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-stone-900">Create New Folder</h2>
              <button 
                onClick={() => setShowCreateModal(false)}
                className="p-2 hover:bg-stone-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-stone-600" />
              </button>
            </div>
            
            <form onSubmit={handleCreateFolder}>
              <div className="mb-6">
                <label className="block text-sm font-medium text-stone-700 mb-2">
                  Folder Name
                </label>
                <input
                  type="text"
                  value={newFolderName}
                  onChange={(e) => setNewFolderName(e.target.value)}
                  placeholder="Enter folder name"
                  className="w-full px-4 py-3 bg-white border border-stone-200 rounded-xl focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all"
                  autoFocus
                />
              </div>
              
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 px-4 py-2 bg-stone-200 text-stone-700 rounded-xl hover:bg-stone-300 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isCreating || !newFolderName.trim()}
                  className="flex-1 px-4 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-xl hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isCreating ? 'Creating...' : 'Create Folder'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md mx-4">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-stone-900">Upload File</h2>
              <button 
                onClick={() => setShowUploadModal(false)}
                className="p-2 hover:bg-stone-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-stone-600" />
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
    </div>
  );
}
