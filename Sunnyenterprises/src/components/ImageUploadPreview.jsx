import { useState, useEffect } from 'react';

const PLACEHOLDER = 'data:image/svg+xml,' + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 24 24" fill="none" stroke="%239ca3af" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>'
);

export default function ImageUploadPreview({ currentImageUrl, onFileSelect, accept = 'image/*' }) {
  const [preview, setPreview] = useState(null);

  useEffect(() => {
    if (!preview && currentImageUrl) {
      setPreview(null);
    }
  }, [currentImageUrl, preview]);

  const handleChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const objectUrl = URL.createObjectURL(file);
    setPreview(objectUrl);
    onFileSelect(file);
  };

  const displayUrl = preview || currentImageUrl || PLACEHOLDER;

  return (
    <div className="flex items-center gap-4">
      <div className="w-[120px] h-[120px] rounded-lg overflow-hidden border border-gray-200 dark:border-white/10 bg-gray-50 dark:bg-white/5 flex-shrink-0 flex items-center justify-center">
        <img
          src={displayUrl}
          alt="Preview"
          className="w-full h-full object-contain"
          onError={(e) => { e.target.src = PLACEHOLDER; }}
        />
      </div>
      <div>
        <label className="inline-block px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg cursor-pointer transition">
          Choose Image
          <input type="file" accept={accept} onChange={handleChange} className="hidden" />
        </label>
        <p className="text-xs text-gray-400 dark:text-white/40 mt-1">PNG, JPG, WEBP</p>
      </div>
    </div>
  );
}
