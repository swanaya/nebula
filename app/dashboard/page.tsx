'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import gsap from 'gsap';
import { DragDropUpload } from '@/components/DragDropUpload';
import { FileList } from '@/components/FileList';
import { StorageQuotaDisplay } from '@/components/StorageQuotaDisplay';
import { SearchBar } from '@/components/SearchBar';
import { FolderBrowser } from '@/components/FolderBrowser';
import { RecentFiles, QuickSuggestions } from '@/components/DashboardSections';
import { GradientText, GlowButton } from '@/components/AnimatedComponents';
import { File, Folder, StorageQuota, SearchResult } from '@/lib/types';
import { formatFileSize } from '@/lib/utils/helpers';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';

export default function DashboardPage() {
  const searchParams = useSearchParams();
  const DEMO_USER_ID = searchParams.get('userId') || 'demo-user-123';

  const [files, setFiles] = useState<File[]>([]);
  const [folders, setFolders] = useState<Folder[]>([]);
  const [quota, setQuota] = useState<StorageQuota | null>(null);
  const [quotaFormatted, setQuotaFormatted] = useState<{
    used: string;
    total: string;
    available: string;
    percentage: number;
  } | null>(null);
  const [currentFolderId, setCurrentFolderId] = useState<string | null>(null);
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [selectedFiles, setSelectedFiles] = useState<Set<string>>(new Set());
  const [isLoading, setIsLoading] = useState(false);
  const [quotaLoading, setQuotaLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [showUploadArea, setShowUploadArea] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);

  // Load initial data
  useEffect(() => {
    loadFilesAndFolders();
    loadQuota();
  }, [currentFolderId, DEMO_USER_ID]);

  // Animate header on load
  useEffect(() => {
    if (headerRef.current) {
      gsap.from(headerRef.current, {
        opacity: 0,
        y: -20,
        duration: 0.5,
        ease: 'back.out',
      });
    }
  }, []);

  // Animate content on load
  useEffect(() => {
    if (contentRef.current) {
      gsap.from(contentRef.current, {
        opacity: 0,
        y: 20,
        duration: 0.6,
        delay: 0.1,
        ease: 'back.out',
      });
    }
  }, []);

  const loadFilesAndFolders = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const fileRes = await fetch(
        `/api/files?userId=${DEMO_USER_ID}&folderId=${currentFolderId || ''}`
      );
      if (!fileRes.ok) throw new Error('Failed to load files');
      const fileData = await fileRes.json();
      setFiles(fileData.files);

      const folderRes = await fetch(
        `/api/folders?userId=${DEMO_USER_ID}&parentId=${currentFolderId || ''}`
      );
      if (!folderRes.ok) throw new Error('Failed to load folders');
      const folderData = await folderRes.json();
      setFolders(folderData.folders);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  const loadQuota = async () => {
    try {
      setQuotaLoading(true);
      const res = await fetch(`/api/storage?userId=${DEMO_USER_ID}`);
      if (!res.ok) throw new Error('Failed to load storage info');
      const data = await res.json();
      const quota = data.quota;
      setQuota(quota);
      setQuotaFormatted({
        used: quota.usedFormatted,
        total: quota.totalFormatted,
        available: quota.availableFormatted,
        percentage: quota.percentageUsed,
      });
    } catch (err) {
      console.error('Failed to load quota:', err);
      setError('Could not load storage information');
    } finally {
      setQuotaLoading(false);
    }
  };

  const handleUpload = async (uploadFiles: globalThis.File[]) => {
    try {
      setIsLoading(true);
      setError(null);

      for (const file of uploadFiles) {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('userId', DEMO_USER_ID);
        formData.append('folderId', currentFolderId || '');

        const res = await fetch('/api/files', {
          method: 'POST',
          body: formData,
        });

        if (!res.ok) {
          const errorData = await res.json();
          throw new Error(errorData.error || 'Upload failed');
        }
      }

      // Reload data
      await loadFilesAndFolders();
      await loadQuota();
      setShowUploadArea(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred during upload');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteFile = async (fileId: string) => {
    try {
      setIsLoading(true);
      const res = await fetch(`/api/files/${fileId}`, {
        method: 'DELETE',
      });

      if (!res.ok) throw new Error('Failed to delete file');

      await loadFilesAndFolders();
      await loadQuota();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete file');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRenameFile = async (fileId: string, newName: string) => {
    try {
      setIsLoading(true);
      const res = await fetch(`/api/files/${fileId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newName }),
      });

      if (!res.ok) throw new Error('Failed to rename file');

      await loadFilesAndFolders();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to rename file');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = useCallback(async (query: string) => {
    try {
      setIsSearching(true);
      const res = await fetch(
        `/api/search?userId=${DEMO_USER_ID}&q=${encodeURIComponent(query)}&limit=10`
      );

      if (!res.ok) throw new Error('Search failed');
      const data = await res.json();
      setSearchResults(data.results);
    } catch (err) {
      console.error('Search error:', err);
    } finally {
      setIsSearching(false);
    }
  }, [DEMO_USER_ID]);

  const handleCreateFolder = async (name: string, parentId: string | null) => {
    try {
      setIsLoading(true);
      const res = await fetch('/api/folders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: DEMO_USER_ID,
          name,
          parentFolderId: parentId,
        }),
      });

      if (!res.ok) throw new Error('Failed to create folder');

      await loadFilesAndFolders();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create folder');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteFolder = async (folderId: string) => {
    try {
      setIsLoading(true);
      const res = await fetch(`/api/folders/${folderId}`, {
        method: 'DELETE',
      });

      if (!res.ok) throw new Error('Failed to delete folder');

      await loadFilesAndFolders();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete folder');
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickAction = (action: string) => {
    switch (action) {
      case 'new-folder':
        // Trigger folder creation in sidebar
        break;
      case 'search':
        // Focus search bar
        break;
      case 'upload':
        setShowUploadArea(!showUploadArea);
        break;
      default:
        break;
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      {/* Top Navigation Bar */}
      <div ref={headerRef} className="sticky top-0 z-50 backdrop-blur-md bg-slate-900/50 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <Link href="/" className="flex items-center gap-2 hover:opacity-80 transition">
                <span className="text-xl font-bold text-white">Ketivee Nebula</span>
              </Link>
            </div>

            <div className="flex items-center gap-4">
              {quotaFormatted && (
                <div className="hidden sm:flex items-center gap-2 text-sm text-gray-400">
                  <span className="text-white font-medium">{quotaFormatted.used}</span>
                  <span>/</span>
                  <span>{quotaFormatted.total}</span>
                </div>
              )}

              <GlowButton
                onClick={() => setShowUploadArea(!showUploadArea)}
                className="px-4 py-2 text-sm"
              >
                Upload
              </GlowButton>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div ref={contentRef} className="max-w-7xl mx-auto px-6 py-8">
        {/* Quick Stats */}
        {quotaFormatted && !quotaLoading && (
          <div className="mb-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="glass p-4 rounded-lg">
              <p className="text-gray-400 text-sm mb-2">Storage Used</p>
              <p className="text-2xl font-bold text-blue-400">{quotaFormatted.used}</p>
              <p className="text-xs text-gray-500 mt-1">{quotaFormatted.percentage}% of {quotaFormatted.total}</p>
            </div>

            <div className="glass p-4 rounded-lg">
              <p className="text-gray-400 text-sm mb-2">Available</p>
              <p className="text-2xl font-bold text-green-400">{quotaFormatted.available}</p>
              <p className="text-xs text-gray-500 mt-1">Ready to upload</p>
            </div>

            <div className="glass p-4 rounded-lg">
              <p className="text-gray-400 text-sm mb-2">Files</p>
              <p className="text-2xl font-bold text-purple-400">{files.length}</p>
              <p className="text-xs text-gray-500 mt-1">In this folder</p>
            </div>
          </div>
        )}

        {quotaLoading && (
          <div className="mb-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="glass p-4 rounded-lg animate-pulse">
                <div className="h-4 bg-white/10 rounded w-20 mb-2"></div>
                <div className="h-8 bg-white/10 rounded w-32 mb-2"></div>
                <div className="h-3 bg-white/5 rounded w-24"></div>
              </div>
            ))}
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-500/20 border border-red-500/50 rounded-lg text-red-300 backdrop-blur-sm flex items-center gap-3 animate-slide-up">
            <span>{error}</span>
            <button
              onClick={() => setError(null)}
              className="ml-auto text-red-400 hover:text-red-300"
            >
              ✕
            </button>
          </div>
        )}

        {/* Search Bar */}
        <div className="mb-8">
          <SearchBar
            onSearch={handleSearch}
            results={searchResults}
            isLoading={isSearching}
          />
        </div>

        {/* Upload Area */}
        {showUploadArea && (
          <div className="mb-8 p-8 rounded-xl bg-gradient-to-br from-blue-500/10 via-slate-800/50 to-slate-900/50 border border-blue-500/30 backdrop-blur-sm animate-slide-up">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                Upload Files
              </h2>
              <button
                onClick={() => setShowUploadArea(false)}
                className="text-gray-400 hover:text-white transition"
              >
                ✕
              </button>
            </div>
            <DragDropUpload
              onUpload={handleUpload}
              disabled={isLoading}
            />
          </div>
        )}

        {/* Quick Actions & Recent Files (when empty) */}
        {files.length === 0 && !isLoading && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-12">
            <div className="lg:col-span-2">
              <div className="p-8 rounded-xl glass-dark border border-white/10">
                <div className="mb-6">
                  <h2 className="text-2xl font-bold text-white mb-2">Quick Actions</h2>
                  <p className="text-gray-400 text-sm">Get started with these quick actions</p>
                </div>
                <QuickSuggestions onClick={handleQuickAction} />
              </div>
            </div>

            <div className="p-8 rounded-xl glass-dark border border-white/10">
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-white mb-2">Recent Files</h2>
                <p className="text-gray-400 text-sm">Your latest uploads</p>
              </div>
              <RecentFiles userId={DEMO_USER_ID} />
            </div>
          </div>
        )}

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-12">
          {/* Sidebar - Folder Browser */}
          <aside className="lg:col-span-1">
            <div className="glass-dark rounded-xl p-6 border border-white/10">
              <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                Folders
              </h3>
              <FolderBrowser
                folders={folders}
                currentFolderId={currentFolderId}
                onFolderSelect={setCurrentFolderId}
                onFolderCreate={handleCreateFolder}
                onFolderDelete={handleDeleteFolder}
                isLoading={isLoading}
              />
            </div>
          </aside>

          {/* Main Content Area */}
          <div className="lg:col-span-3">
            {/* Files List */}
            <div className="glass-dark rounded-xl border border-white/10 p-8 backdrop-blur-sm">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                    Files
                    {files.length > 0 && (
                      <span className="text-sm text-gray-400 bg-white/5 px-3 py-1 rounded-full font-normal">
                        {files.length} {files.length === 1 ? 'file' : 'files'}
                      </span>
                    )}
                  </h2>
                  <p className="text-gray-400 text-sm mt-1">
                    {files.length === 0 ? 'No files in this folder' : 'Manage your files'}
                  </p>
                </div>

                {selectedFiles.size > 0 && (
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-400">
                      {selectedFiles.size} selected
                    </span>
                    <button
                      onClick={() => setSelectedFiles(new Set())}
                      className="px-3 py-1 text-sm bg-white/10 hover:bg-white/20 rounded transition"
                    >
                      Clear
                    </button>
                  </div>
                )}
              </div>

              {isLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="h-12 bg-white/5 rounded animate-pulse"></div>
                  ))}
                </div>
              ) : (
                <FileList
                  files={files}
                  onDelete={handleDeleteFile}
                  onRename={handleRenameFile}
                  onSelect={(id) => {
                    const newSelected = new Set(selectedFiles);
                    if (newSelected.has(id)) {
                      newSelected.delete(id);
                    } else {
                      newSelected.add(id);
                    }
                    setSelectedFiles(newSelected);
                  }}
                  selectedIds={selectedFiles}
                  isLoading={isLoading}
                />
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <footer className="mt-12 pt-8 border-t border-white/10 text-center text-gray-400 text-sm">
          <p>Powered by ScyllaDB & Next.js • AI-Driven Cloud Storage • Made strictly without emojis</p>
        </footer>
      </div>
    </main>
  );
}
