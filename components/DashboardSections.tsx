'use client';

import React, { useEffect, useState } from 'react';
import gsap from 'gsap';
import { File } from '@/lib/types';
import { formatFileSize } from '@/lib/utils/helpers';

interface RecentFilesProps {
  userId: string;
}

export function RecentFiles({ userId }: RecentFilesProps) {
  const [files, setFiles] = useState<File[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const containerRef = React.useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadRecentFiles();
  }, [userId]);

  useEffect(() => {
    if (!containerRef.current) return;

    const items = containerRef.current.querySelectorAll('.file-item');
    gsap.from(items, {
      opacity: 0,
      y: 20,
      stagger: 0.1,
      duration: 0.6,
      ease: 'back.out',
    });
  }, [files]);

  const loadRecentFiles = async () => {
    try {
      setIsLoading(true);
      const res = await fetch(`/api/files?userId=${userId}`);
      if (res.ok) {
        const data = await res.json();
        setFiles(data.files.slice(0, 5)); // Get last 5 files
      }
    } catch (error) {
      console.error('Failed to load recent files:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map(i => (
          <div
            key={i}
            className="h-12 bg-gradient-to-r from-slate-700 to-slate-800 rounded-lg animate-pulse"
          />
        ))}
      </div>
    );
  }

  if (files.length === 0) {
    return (
      <div className="text-center py-12 text-gray-400">
        <p className="text-sm">No files yet. Upload your first file!</p>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="space-y-2">
      {files.map(file => (
        <div
          key={file.id}
          className="file-item group p-3 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 hover:border-blue-500/30 transition-all duration-300 cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 flex-1 min-w-0">
              <div className="text-2xl">📄</div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-white truncate group-hover:text-blue-300 transition-colors">
                  {file.name}
                </p>
                <p className="text-xs text-gray-400">
                  {formatFileSize(file.size)}
                </p>
              </div>
            </div>
            <div className="text-xs text-gray-500 whitespace-nowrap ml-2">
              {new Date(file.uploadedAt).toLocaleDateString()}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function QuickSuggestions({ onClick }: { onClick: (action: string) => void }) {
  const containerRef = React.useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const items = containerRef.current.querySelectorAll('.suggestion-item');
    gsap.from(items, {
      opacity: 0,
      scale: 0.9,
      stagger: 0.08,
      duration: 0.5,
      ease: 'back.out',
    });
  }, []);

  const suggestions = [
    { icon: '📁', label: 'New Folder', action: 'new-folder' },
    { icon: '🔍', label: 'Search Files', action: 'search' },
    { icon: '📊', label: 'View Analytics', action: 'analytics' },
    { icon: '⚙️', label: 'Settings', action: 'settings' },
  ];

  return (
    <div ref={containerRef} className="grid grid-cols-2 md:grid-cols-4 gap-3">
      {suggestions.map(suggestion => (
        <button
          key={suggestion.action}
          onClick={() => onClick(suggestion.action)}
          className="suggestion-item group p-4 rounded-lg bg-gradient-to-br from-slate-700/50 to-slate-800/50 border border-white/10 hover:border-blue-500/50 transition-all duration-300 hover:shadow-lg hover:shadow-blue-500/20"
        >
          <div className="text-3xl mb-2 group-hover:scale-110 transition-transform">
            {suggestion.icon}
          </div>
          <p className="text-xs font-medium text-gray-300 group-hover:text-blue-300 transition-colors line-clamp-2">
            {suggestion.label}
          </p>
        </button>
      ))}
    </div>
  );
}
