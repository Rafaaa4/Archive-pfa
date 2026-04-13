import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, Download, ExternalLink, FileText, 
  Image as ImageIcon, File, Video, Music, FileArchive,
  Loader2, AlertCircle, X, ImageOff
} from 'lucide-react';
import { filesAPI } from '../services/api';
import { isAuthenticated, isTokenExpired, logout } from '../utils/auth';

// File type categories
const FILE_TYPES = {
  IMAGE: ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml'],
  PDF: ['application/pdf'],
  VIDEO: ['video/mp4', 'video/webm', 'video/ogg', 'video/quicktime'],
  AUDIO: ['audio/mpeg', 'audio/wav', 'audio/ogg', 'audio/mp3'],
  TEXT: ['text/plain', 'text/html', 'text/css', 'text/javascript', 'application/json', 'text/xml'],
  WORD: ['application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
  EXCEL: ['application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'],
  POWERPOINT: ['application/vnd.ms-powerpoint', 'application/vnd.openxmlformats-officedocument.presentationml.presentation'],
  ARCHIVE: ['application/zip', 'application/x-rar-compressed', 'application/x-7z-compressed', 'application/x-tar'],
};

// Get file category based on mime type
const getFileCategory = (mimeType) => {
  for (const [category, types] of Object.entries(FILE_TYPES)) {
    if (types.includes(mimeType)) {
      return category;
    }
  }
  return 'OTHER';
};

// Get file extension
const getFileExtension = (filename) => {
  return filename.split('.').pop().toLowerCase();
};

// Format file size
const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

export default function FileViewer() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [fileData, setFileData] = useState(null);
  const [viewUrl, setViewUrl] = useState(null);
  const [textContent, setTextContent] = useState(null);
  const [imageError, setImageError] = useState(false);
  const [imageLoading, setImageLoading] = useState(true);

  useEffect(() => {
    // Check authentication
    if (!isAuthenticated() || isTokenExpired()) {
      logout();
      navigate('/login');
      return;
    }

    fetchFileView();
  }, [id, navigate]);

  const fetchFileView = async () => {
    try {
      setLoading(true);
      setError('');
      setImageError(false);
      setImageLoading(true);

      // Get file metadata
      const fileResponse = await filesAPI.getFile(id);
      if (!fileResponse.success) {
        setError(fileResponse.message || 'Failed to load file');
        return;
      }

      const file = fileResponse.data;
      setFileData(file);

      // Get view URL
      const viewResponse = await filesAPI.getViewUrl(id);
      if (!viewResponse.success) {
        setError(viewResponse.message || 'Failed to get view URL');
        return;
      }

      setViewUrl(viewResponse.data.viewUrl);

      // For text files, fetch the content
      const category = getFileCategory(file.mime_type);
      if (category === 'TEXT') {
        try {
          const textResponse = await fetch(viewResponse.data.viewUrl);
          const text = await textResponse.text();
          setTextContent(text);
        } catch (textError) {
          console.error('Error loading text content:', textError);
        }
      }
    } catch (err) {
      console.error('Error fetching file:', err);
      // More specific error messages
      if (err.response?.status === 404) {
        setError('File not found. It may have been deleted or moved.');
      } else if (err.response?.status === 403) {
        setError('You do not have permission to view this file.');
      } else if (err.response?.status === 401) {
        setError('Please log in to view this file.');
      } else {
        setError('Failed to load file. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async () => {
    try {
      const response = await filesAPI.getDownloadUrl(id);
      if (response.success) {
        window.open(response.data.downloadUrl, '_blank');
      }
    } catch (err) {
      console.error('Error downloading file:', err);
    }
  };

  const handleOpenExternal = () => {
    if (viewUrl) {
      window.open(viewUrl, '_blank');
    }
  };

  const handleGoBack = () => {
    navigate(-1);
  };

  const handleRetry = () => {
    setImageError(false);
    setImageLoading(true);
    fetchFileView();
  };

  // Render loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-blue-500 animate-spin mx-auto mb-4" />
          <p className="text-gray-400">Loading file...</p>
        </div>
      </div>
    );
  }

  // Render error state
  if (error) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-center max-w-md">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-white mb-2">Error Loading File</h2>
          <p className="text-gray-400 mb-6">{error}</p>
          <div className="flex gap-3 justify-center">
            <button
              onClick={handleRetry}
              className="px-6 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg transition-colors"
            >
              Try Again
            </button>
            <button
              onClick={handleGoBack}
              className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
            >
              Go Back
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!fileData) {
    return null;
  }

  const category = getFileCategory(fileData.mime_type);
  const extension = getFileExtension(fileData.name);

  // Render file preview based on type
  const renderPreview = () => {
    switch (category) {
      case 'IMAGE':
        if (imageError) {
          return (
            <div className="flex flex-col items-center justify-center p-12 bg-gray-800 rounded-lg">
              <ImageOff className="w-24 h-24 text-gray-500 mb-6" />
              <p className="text-gray-300 text-lg mb-2">Unable to load image</p>
              <p className="text-gray-500 text-sm mb-6">
                Click below to open in a new tab
              </p>
              <button
                onClick={handleOpenExternal}
                className="flex items-center gap-2 px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
              >
                <ExternalLink className="w-4 h-4" />
                Open in New Tab
              </button>
            </div>
          );
        }
        return (
          <div className="flex flex-col items-center justify-center p-4 bg-gray-800 rounded-lg">
            {imageLoading && (
              <div className="flex items-center justify-center h-64">
                <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
              </div>
            )}
            <img 
              src={viewUrl} 
              alt={fileData.name}
              className={`max-w-full max-h-[70vh] object-contain rounded-lg shadow-lg ${imageLoading ? 'hidden' : ''}`}
              onLoad={() => setImageLoading(false)}
              onError={() => {
                setImageLoading(false);
                setImageError(true);
              }}
            />
            <button
              onClick={handleOpenExternal}
              className="mt-4 flex items-center gap-2 px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors text-sm"
            >
              <ExternalLink className="w-4 h-4" />
              Open in Full Size
            </button>
          </div>
        );

      case 'PDF':
        return (
          <div className="w-full h-[70vh] rounded-lg overflow-hidden">
            <iframe
              src={viewUrl}
              title={fileData.name}
              className="w-full h-full border-0"
            />
          </div>
        );

      case 'VIDEO':
        return (
          <div className="w-full h-[70vh] bg-black rounded-lg overflow-hidden">
            <video
              controls
              className="w-full h-full"
              src={viewUrl}
            >
              Your browser does not support video playback.
            </video>
          </div>
        );

      case 'AUDIO':
        return (
          <div className="w-full p-8 bg-gray-800 rounded-lg">
            <div className="flex flex-col items-center">
              <Music className="w-24 h-24 text-purple-500 mb-6" />
              <audio
                controls
                className="w-full max-w-md"
                src={viewUrl}
              >
                Your browser does not support audio playback.
              </audio>
            </div>
          </div>
        );

      case 'TEXT':
        return (
          <div className="w-full h-[70vh] bg-gray-800 rounded-lg overflow-hidden">
            <pre className="w-full h-full p-4 text-sm text-gray-300 overflow-auto font-mono">
              {textContent || 'Loading text content...'}
            </pre>
          </div>
        );

      case 'WORD':
      case 'EXCEL':
      case 'POWERPOINT':
        return (
          <div className="flex flex-col items-center justify-center p-12 bg-gray-800 rounded-lg">
            <FileText className="w-24 h-24 text-blue-500 mb-6" />
            <p className="text-gray-300 text-lg mb-2">
              {category === 'WORD' ? 'Word Document' : category === 'EXCEL' ? 'Excel Spreadsheet' : 'PowerPoint Presentation'}
            </p>
            <p className="text-gray-500 text-sm mb-6">
              Preview not available for this file type
            </p>
            <button
              onClick={handleOpenExternal}
              className="flex items-center gap-2 px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
            >
              <ExternalLink className="w-4 h-4" />
              Open in New Tab
            </button>
          </div>
        );

      case 'ARCHIVE':
        return (
          <div className="flex flex-col items-center justify-center p-12 bg-gray-800 rounded-lg">
            <FileArchive className="w-24 h-24 text-yellow-500 mb-6" />
            <p className="text-gray-300 text-lg mb-2">Archive File</p>
            <p className="text-gray-500 text-sm mb-6">
              Preview not available for archive files
            </p>
            <button
              onClick={handleDownload}
              className="flex items-center gap-2 px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
            >
              <Download className="w-4 h-4" />
              Download File
            </button>
          </div>
        );

      default:
        return (
          <div className="flex flex-col items-center justify-center p-12 bg-gray-800 rounded-lg">
            <File className="w-24 h-24 text-gray-500 mb-6" />
            <p className="text-gray-300 text-lg mb-2">{fileData.name}</p>
            <p className="text-gray-500 text-sm mb-6">
              Preview not available for this file type
            </p>
            <button
              onClick={handleOpenExternal}
              className="flex items-center gap-2 px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
            >
              <ExternalLink className="w-4 h-4" />
              Open in New Tab
            </button>
          </div>
        );
    }
  };

  // Get icon based on category
  const getCategoryIcon = () => {
    switch (category) {
      case 'IMAGE': return <ImageIcon className="w-8 h-8" />;
      case 'PDF': return <FileText className="w-8 h-8 text-red-500" />;
      case 'VIDEO': return <Video className="w-8 h-8 text-purple-500" />;
      case 'AUDIO': return <Music className="w-8 h-8 text-green-500" />;
      case 'TEXT': return <FileText className="w-8 h-8 text-gray-400" />;
      case 'WORD': return <FileText className="w-8 h-8 text-blue-500" />;
      case 'EXCEL': return <FileText className="w-8 h-8 text-green-600" />;
      case 'POWERPOINT': return <FileText className="w-8 h-8 text-orange-500" />;
      case 'ARCHIVE': return <FileArchive className="w-8 h-8 text-yellow-500" />;
      default: return <File className="w-8 h-8 text-gray-500" />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* Header */}
      <div className="bg-gray-800 border-b border-gray-700 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={handleGoBack}
              className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-3">
              {getCategoryIcon()}
              <div>
                <h1 className="text-lg font-semibold">{fileData.name}</h1>
                <p className="text-sm text-gray-400">
                  {formatFileSize(fileData.size)} • {extension.toUpperCase()} • {fileData.mime_type}
                </p>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleOpenExternal}
              className="flex items-center gap-2 px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors"
            >
              <ExternalLink className="w-4 h-4" />
              Open
            </button>
            <button
              onClick={handleDownload}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
            >
              <Download className="w-4 h-4" />
              Download
            </button>
          </div>
        </div>
      </div>

      {/* Preview Content */}
      <div className="p-6">
        {renderPreview()}
      </div>
    </div>
  );
}
