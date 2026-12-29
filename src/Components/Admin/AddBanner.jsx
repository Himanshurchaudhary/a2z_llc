import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, X } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL;

// Make this match the banner list route in your router
const LIST_ROUTE = '/admin/bannerList';

// Same types and limits as the backend (config/bannerUpload.js)
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const VIDEO_TYPES = ['video/mp4', 'video/webm', 'video/quicktime'];
const ACCEPT = [...IMAGE_TYPES, ...VIDEO_TYPES].join(',');
const MB = 1024 * 1024;

// Link must be an internal path (/user/...) or a full https URL
const isValidLink = (value) => value.startsWith('/') || /^https?:\/\//i.test(value);

const AddBanner = () => {
  const navigate = useNavigate();
  const [title, setTitle]     = useState('');
  const [link, setLink]       = useState('');
  const [file, setFile]       = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');
  const isVideo = !!file && VIDEO_TYPES.includes(file.type);

  // Free the preview URL from memory
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  const handleFile = (e) => {
    const selected = e.target.files[0];
    e.target.value = '';
    if (!selected) return;

    const video = VIDEO_TYPES.includes(selected.type);
    if (!video && !IMAGE_TYPES.includes(selected.type)) {
      return setError('Only JPG, PNG, WEBP, MP4, WEBM or MOV files are allowed.');
    }
    if (selected.size > (video ? 30 : 5) * MB) {
      return setError(video ? 'Video must be 30MB or smaller.' : 'Image must be 5MB or smaller.');
    }
    setError('');
    setFile(selected);
    setPreview(URL.createObjectURL(selected));
  };

  const removeFile = () => {
    setFile(null);
    setPreview(null);
  };

  const handleSubmit = async () => {
    setError('');
    const trimmedLink = link.trim();

    if (!title.trim()) return setError('Title is required.');
    if (!file)         return setError('Banner image or video is required.');
    if (trimmedLink && !isValidLink(trimmedLink)) {
      return setError('Link must start with "/" (internal page) or "https://" (external site).');
    }

    const formData = new FormData();
    formData.append('title',       title.trim());
    formData.append('link',        trimmedLink);
    formData.append('isOwnShop',   'false');
    formData.append('bannerImage', file); // field name same for video

    setLoading(true);
    try {
      const token = localStorage.getItem('adminToken');
      const res   = await fetch(`${API_URL}/api/banner/add`, {
        method:  'POST',
        headers: { Authorization: `Bearer ${token}` },
        body:    formData,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return setError(res.status === 413
          ? 'File is too large for the server.'
          : data.message || data.error || 'Failed to add banner.');
      }
      navigate(LIST_ROUTE);
    } catch (err) {
      setError('Server error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const inputClass = 'w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#00B14F] focus:border-transparent transition';

  return (
    <div className="p-6 max-w-2xl mx-auto">

      {/* Header */}
      <div className="mb-6">
        <h1 className="text-xl font-bold text-[#243746]">Add Banner</h1>
        <p className="text-sm text-gray-500 mt-1">Upload a new homepage banner image or video</p>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 p-6 space-y-5 shadow-sm">

        {error && (
          <div role="alert" className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-4 py-2">
            {error}
          </div>
        )}

        {/* Title */}
        <div>
          <label className="block text-sm font-semibold text-[#243746] mb-1">Banner Title</label>
          <input type="text" value={title} onChange={e => setTitle(e.target.value)}
            placeholder="e.g. Summer Sale Banner" className={inputClass} />
        </div>

        {/* Link */}
        <div>
          <label className="block text-sm font-semibold text-[#243746] mb-1">
            Link <span className="text-gray-400 font-normal">(optional)</span>
          </label>
          <input type="text" value={link} onChange={e => setLink(e.target.value)}
            placeholder="/user/product?categories=5  or  https://example.com" className={inputClass} />
          <p className="text-xs text-gray-400 mt-1.5">
            Internal page ke liye <code>/</code> se shuru karein. External site ke liye <code>https://</code> lagayein.
          </p>
        </div>

        {/* Image / Video Upload */}
        <div>
          <label className="block text-sm font-semibold text-[#243746] mb-1">Banner Image or Video</label>

          {!preview ? (
            <label className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed border-gray-200 rounded-xl cursor-pointer hover:border-[#00B14F] hover:bg-[#F0FBF4] transition">
              <Upload size={28} className="text-gray-400 mb-2" />
              <span className="text-sm text-gray-500">Click to upload image or video</span>
              <span className="text-xs text-gray-400 mt-1">JPG, PNG, WEBP up to 5MB. MP4, WEBM, MOV up to 30MB</span>
              <span className="text-xs text-gray-400 mt-1">Best size: 1290 × 570</span>
              <input type="file" accept={ACCEPT} className="hidden" onChange={handleFile} />
            </label>
          ) : (
            <div className="relative w-full aspect-[43/19] rounded-xl overflow-hidden border border-gray-200">
              {isVideo
                ? <video src={preview} className="w-full h-full object-cover" autoPlay muted loop playsInline />
                : <img src={preview} alt="preview" className="w-full h-full object-cover" />}
              <button
                type="button"
                onClick={removeFile}
                disabled={loading}
                aria-label="Remove file"
                className="absolute top-2 right-2 bg-white rounded-full p-1 shadow hover:bg-red-50 transition"
              >
                <X size={16} className="text-red-500" />
              </button>
            </div>
          )}
        </div>

        {/* Buttons */}
        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate(LIST_ROUTE)}
            className="flex-1 py-2.5 rounded-xl border border-gray-200 text-sm font-semibold text-gray-600 hover:bg-gray-50 transition"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={loading}
            className="flex-1 py-2.5 rounded-xl bg-[#00B14F] hover:bg-[#009943] disabled:bg-[#00B14F]/50 text-white text-sm font-semibold transition flex items-center justify-center gap-2"
          >
            {loading && (
              <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
              </svg>
            )}
            {loading ? 'Uploading...' : 'Add Banner'}
          </button>
        </div>

      </div>
    </div>
  );
};

export default AddBanner;