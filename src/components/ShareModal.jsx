import { useState } from 'react';
import { filesAPI } from '../services/api';

const ShareModal = ({ file, onClose, onShareComplete }) => {
  const [activeTab, setActiveTab] = useState('url');
  const [email, setEmail] = useState('');
  const [permission, setPermission] = useState('view');
  const [expiresIn, setExpiresIn] = useState(24);
  const [caption, setCaption] = useState('');
  const [loading, setLoading] = useState(false);
  const [shareResult, setShareResult] = useState(null);
  const [error, setError] = useState('');

  const handleShareWithUrl = async () => {
    setLoading(true);
    setError('');
    try {
      const result = await filesAPI.shareFileWithUrl(file.id, {
        expiresIn,
        permission
      });
      setShareResult(result.data);
      if (onShareComplete) onShareComplete(result.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create share link');
    } finally {
      setLoading(false);
    }
  };

  const handleShareWithEmail = async () => {
    if (!email) {
      setError('Please enter an email address');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const result = await filesAPI.shareFileWithEmail(file.id, {
        email,
        permission
      });
      setShareResult(result.data);
      if (onShareComplete) onShareComplete(result.data);
      setEmail('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to share via email');
    } finally {
      setLoading(false);
    }
  };

  const handleShareToSocial = async () => {
    setLoading(true);
    setError('');
    try {
      const result = await filesAPI.shareToSocial(file.id, {
        platform: 'meme',
        caption
      });
      setShareResult(result.data);
      if (onShareComplete) onShareComplete(result.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to share to meme platform');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    alert('Link copied to clipboard!');
  };

  const openSocialLink = (url) => {
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b dark:border-gray-700">
          <h2 className="text-xl font-semibold dark:text-white">
            Share "{file?.name}"
          </h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b dark:border-gray-700">
          <button
            onClick={() => { setActiveTab('url'); setShareResult(null); }}
            className={`flex-1 py-3 text-sm font-medium ${
              activeTab === 'url'
                ? 'text-blue-600 border-b-2 border-blue-600 dark:text-blue-400'
                : 'text-gray-500 dark:text-gray-400'
            }`}
          >
            🔗 Link
          </button>
          <button
            onClick={() => { setActiveTab('email'); setShareResult(null); }}
            className={`flex-1 py-3 text-sm font-medium ${
              activeTab === 'email'
                ? 'text-blue-600 border-b-2 border-blue-600 dark:text-blue-400'
                : 'text-gray-500 dark:text-gray-400'
            }`}
          >
            ✉️ Email
          </button>
          <button
            onClick={() => { setActiveTab('social'); setShareResult(null); }}
            className={`flex-1 py-3 text-sm font-medium ${
              activeTab === 'social'
                ? 'text-blue-600 border-b-2 border-blue-600 dark:text-blue-400'
                : 'text-gray-500 dark:text-gray-400'
            }`}
          >
            📱 Meme
          </button>
        </div>

        {/* Content */}
        <div className="p-4">
          {error && (
            <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg dark:bg-red-900/30 dark:text-red-400">
              {error}
            </div>
          )}

          {shareResult ? (
            <div className="space-y-4">
              <div className="p-3 bg-green-100 text-green-700 rounded-lg dark:bg-green-900/30 dark:text-green-400">
                ✅ {activeTab === 'url' ? 'Link created!' : activeTab === 'email' ? 'Email sent!' : 'Ready to share!'}
              </div>
              
              {/* Share URL Display */}
              {(activeTab === 'url' || activeTab === 'social') && shareResult.shareUrl && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Share Link
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      readOnly
                      value={shareResult.shareUrl}
                      className="flex-1 px-3 py-2 border rounded-lg bg-gray-50 dark:bg-gray-700 dark:border-gray-600 dark:text-white text-sm"
                    />
                    <button
                      onClick={() => copyToClipboard(shareResult.shareUrl)}
                      className="px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm"
                    >
                      Copy
                    </button>
                  </div>
                </div>
              )}

              {/* Social Share Buttons */}
              {activeTab === 'social' && shareResult.socialLinks && (
                <div className="grid grid-cols-2 gap-2">
                  {Object.entries(shareResult.socialLinks).map(([platform, url]) => (
                    <button
                      key={platform}
                      onClick={() => openSocialLink(url)}
                      className="px-3 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 text-sm font-medium capitalize"
                    >
                      {platform === 'meme' ? '🎭 Direct Link' : `Share on ${platform}`}
                    </button>
                  ))}
                </div>
              )}

              {/* Share Details */}
              <div className="text-sm text-gray-600 dark:text-gray-400">
                <p>Permission: <span className="font-medium">{shareResult.permission}</span></p>
                {shareResult.expiresAt && (
                  <p>Expires: {new Date(shareResult.expiresAt).toLocaleString()}</p>
                )}
              </div>

              <button
                onClick={() => setShareResult(null)}
                className="w-full py-2 text-blue-600 hover:text-blue-700 dark:text-blue-400"
              >
                Create Another Link
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {/* URL Share Options */}
              {activeTab === 'url' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Permission
                    </label>
                    <select
                      value={permission}
                      onChange={(e) => setPermission(e.target.value)}
                      className="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    >
                      <option value="view">Can View</option>
                      <option value="edit">Can Edit</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Link Expiration
                    </label>
                    <select
                      value={expiresIn}
                      onChange={(e) => setExpiresIn(Number(e.target.value))}
                      className="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    >
                      <option value={1}>1 Hour</option>
                      <option value={24}>24 Hours</option>
                      <option value={72}>3 Days</option>
                      <option value={168}>7 Days</option>
                      <option value={720}>30 Days</option>
                      <option value={0}>Never</option>
                    </select>
                  </div>
                  <button
                    onClick={handleShareWithUrl}
                    disabled={loading}
                    className="w-full py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                  >
                    {loading ? 'Creating...' : 'Create Share Link'}
                  </button>
                </>
              )}

              {/* Email Share Options */}
              {activeTab === 'email' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Friend's Email
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="friend@example.com"
                      className="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Permission
                    </label>
                    <select
                      value={permission}
                      onChange={(e) => setPermission(e.target.value)}
                      className="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    >
                      <option value="view">Can View</option>
                      <option value="edit">Can Edit</option>
                    </select>
                  </div>
                  <button
                    onClick={handleShareWithEmail}
                    disabled={loading}
                    className="w-full py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                  >
                    {loading ? 'Sending...' : 'Send Share Link'}
                  </button>
                </>
              )}

              {/* Meme/Social Share Options */}
              {activeTab === 'social' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Caption (optional)
                    </label>
                    <textarea
                      value={caption}
                      onChange={(e) => setCaption(e.target.value)}
                      placeholder="Check out this awesome file!"
                      rows={3}
                      className="w-full px-3 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    />
                  </div>
                  <button
                    onClick={handleShareToSocial}
                    disabled={loading}
                    className="w-full py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50"
                  >
                    {loading ? 'Preparing...' : 'Share to Meme Platforms'}
                  </button>
                  <p className="text-xs text-gray-500 dark:text-gray-400 text-center">
                    Share directly to social media and meme platforms
                  </p>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ShareModal;
