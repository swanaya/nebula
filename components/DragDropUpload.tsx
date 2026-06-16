'use client';

import React, { useState, useRef, useCallback } from 'react';
import { formatFileSize } from '@/lib/utils/helpers';

interface DragDropUploadProps {
  onUpload: (files: File[]) => void;
  maxSize?: number;
  disabled?: boolean;
  acceptedTypes?: string[];
}

export function DragDropUpload({
  onUpload,
  maxSize = 5 * 1024 * 1024 * 1024,
  disabled = false,
  acceptedTypes,
}: DragDropUploadProps) {
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!disabled) {
      setDragActive(e.type === 'dragenter' || e.type === 'dragover');
    }
  }, [disabled]);

  const validateFiles = (files: File[]): boolean => {
    setError(null);

    for (const file of files) {
      if (file.size > maxSize) {
        setError(`File "${file.name}" exceeds maximum size of ${formatFileSize(maxSize)}`);
        return false;
      }

      if (acceptedTypes && !acceptedTypes.includes(file.type)) {
        setError(`File type "${file.type}" is not accepted`);
        return false;
      }
    }

    return true;
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (disabled) return;

    const files = Array.from(e.dataTransfer.files);
    if (validateFiles(files)) {
      onUpload(files);
    }
  }, [disabled, maxSize, acceptedTypes, onUpload]);

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;

    const files = Array.from(e.target.files);
    if (validateFiles(files)) {
      onUpload(files);
    }
  }, [maxSize, acceptedTypes, onUpload]);

  const handleClick = () => {
    if (!disabled) {
      fileInputRef.current?.click();
    }
  };

  return (
    <div className="w-full">
      <div
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={handleClick}
        className={`
          relative border-2 border-dashed rounded-lg p-8 text-center cursor-pointer
          transition-colors duration-200
          ${dragActive ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' : 'border-gray-300 dark:border-gray-600 hover:border-gray-400'}
          ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
        `}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          onChange={handleChange}
          className="hidden"
          disabled={disabled}
        />

        <div className="space-y-2">
          <div className="text-4xl">📁</div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
            Drag & drop files here
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            or click to browse your computer
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-500">
            Maximum file size: {formatFileSize(maxSize)}
          </p>
        </div>
      </div>

      {error && (
        <div className="mt-3 p-3 bg-red-100 dark:bg-red-900/30 border border-red-300 dark:border-red-700 rounded text-red-700 dark:text-red-200 text-sm">
          ⚠️ {error}
        </div>
      )}
    </div>
  );
}
