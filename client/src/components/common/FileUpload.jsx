import { useState, useRef } from 'react';
import { UploadCloud, X, FileText, Image as ImageIcon } from 'lucide-react';
import { formatFileSize } from '../../utils/formatters.js';

export default function FileUpload({
  onFileSelect,
  accept = '*/*',
  maxSize = 5 * 1024 * 1024, // 5MB
  multiple = false,
  error: propsError,
  helperText,
  label,
  className = '',
}) {
  const [dragActive, setDragActive] = useState(false);
  const [files, setFiles] = useState([]);
  const [error, setError] = useState(propsError);
  const inputRef = useRef(null);

  const handleFiles = (newFiles) => {
    setError(null);
    const validFiles = [];
    const ArrayNewFiles = Array.from(newFiles);

    for (const file of ArrayNewFiles) {
      if (file.size > maxSize) {
        setError(`File ${file.name} is too large. Max size is ${formatFileSize(maxSize)}`);
        continue;
      }
      validFiles.push(file);
    }

    if (validFiles.length > 0) {
      const updatedFiles = multiple ? [...files, ...validFiles] : validFiles;
      setFiles(updatedFiles);
      if (onFileSelect) {
        onFileSelect(multiple ? updatedFiles : updatedFiles[0]);
      }
    }
  };

  const onDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const onDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files.length > 0) {
      handleFiles(e.target.files);
    }
  };

  const removeFile = (indexToRemove) => {
    const updatedFiles = files.filter((_, index) => index !== indexToRemove);
    setFiles(updatedFiles);
    if (onFileSelect) {
      onFileSelect(multiple ? updatedFiles : updatedFiles[0] || null);
    }
  };

  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      {label && (
        <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
          {label}
        </label>
      )}

      <div
        className={`
          relative flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 text-center transition-colors
          ${dragActive ? 'border-blue-500 bg-blue-50 dark:border-blue-400 dark:bg-blue-900/20' : 'border-slate-300 bg-slate-50 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800/50 dark:hover:bg-slate-800'}
          ${(error || propsError) ? 'border-red-500 dark:border-red-500' : ''}
        `}
        onDragEnter={onDrag}
        onDragLeave={onDrag}
        onDragOver={onDrag}
        onDrop={onDrop}
        onClick={() => inputRef.current?.click()}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          onChange={handleChange}
          className="hidden"
        />
        
        <div className="flex flex-col items-center justify-center gap-2">
          <div className="rounded-full bg-blue-100 p-3 text-blue-600 dark:bg-blue-900/50 dark:text-blue-400">
            <UploadCloud size={24} />
          </div>
          <div className="mt-2 text-sm text-slate-700 dark:text-slate-300">
            <span className="font-semibold text-blue-600 dark:text-blue-400">Click to upload</span> or drag and drop
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Maximum file size: {formatFileSize(maxSize)}
          </p>
        </div>
      </div>

      {(error || propsError || helperText) && (
        <p className={`text-xs ${(error || propsError) ? 'text-red-500' : 'text-slate-500'}`}>
          {error || propsError || helperText}
        </p>
      )}

      {files.length > 0 && (
        <ul className="mt-3 flex flex-col gap-2">
          {files.map((file, index) => (
            <li key={`${file.name}-${index}`} className="flex items-center justify-between rounded-lg border border-slate-200 bg-white p-3 shadow-sm dark:border-slate-700 dark:bg-slate-900">
              <div className="flex items-center gap-3 overflow-hidden">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400">
                  {file.type.startsWith('image/') ? <ImageIcon size={20} /> : <FileText size={20} />}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-slate-900 dark:text-white">
                    {file.name}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {formatFileSize(file.size)}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => removeFile(index)}
                className="rounded-full p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-900/20 dark:hover:text-red-400"
              >
                <X size={16} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
