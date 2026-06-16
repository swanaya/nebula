'use client';

import React, { useState } from 'react';
import { Folder } from '@/lib/types';

interface FolderBrowserProps {
  folders: Folder[];
  currentFolderId: string | null;
  onFolderSelect: (folderId: string | null) => void;
  onFolderCreate?: (name: string, parentId: string | null) => void;
  onFolderDelete?: (folderId: string) => void;
  isLoading?: boolean;
}

export function FolderBrowser({
  folders,
  currentFolderId,
  onFolderSelect,
  onFolderCreate,
  onFolderDelete,
  isLoading = false,
}: FolderBrowserProps) {
  const [isCreating, setIsCreating] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set());

  const handleCreateFolder = async () => {
    if (newFolderName.trim()) {
      onFolderCreate?.(newFolderName, currentFolderId);
      setNewFolderName('');
      setIsCreating(false);
    }
  };

  const toggleExpand = (folderId: string) => {
    const newExpanded = new Set(expandedFolders);
    if (newExpanded.has(folderId)) {
      newExpanded.delete(folderId);
    } else {
      newExpanded.add(folderId);
    }
    setExpandedFolders(newExpanded);
  };

  const rootFolders = folders.filter(f => f.parentFolderId === null);

  return (
    <div className="bg-white dark:bg-gray-900 rounded-lg border dark:border-gray-700 p-4">
      <div className="flex justify-between items-center mb-4">
        <h3 className="font-semibold text-gray-900 dark:text-gray-100">Folders</h3>
        <button
          onClick={() => setIsCreating(!isCreating)}
          className="text-sm bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded transition-colors"
          disabled={isLoading}
        >
          + New Folder
        </button>
      </div>

      {isCreating && (
        <div className="mb-3 p-3 bg-gray-100 dark:bg-gray-800 rounded">
          <input
            type="text"
            placeholder="Folder name..."
            value={newFolderName}
            onChange={e => setNewFolderName(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter') handleCreateFolder();
              if (e.key === 'Escape') {
                setIsCreating(false);
                setNewFolderName('');
              }
            }}
            autoFocus
            className="w-full px-2 py-1 border rounded dark:border-gray-600 dark:bg-gray-700 dark:text-white mb-2"
          />
          <div className="flex gap-2">
            <button
              onClick={handleCreateFolder}
              className="flex-1 bg-green-500 hover:bg-green-600 text-white text-sm px-2 py-1 rounded transition-colors"
              disabled={!newFolderName.trim()}
            >
              Create
            </button>
            <button
              onClick={() => {
                setIsCreating(false);
                setNewFolderName('');
              }}
              className="flex-1 bg-gray-500 hover:bg-gray-600 text-white text-sm px-2 py-1 rounded transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      <div className="space-y-1">
        <button
          onClick={() => onFolderSelect(null)}
          className={`w-full text-left px-3 py-2 rounded transition-colors ${
            currentFolderId === null
              ? 'bg-blue-500 text-white'
              : 'hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-900 dark:text-gray-100'
          }`}
        >
          📁 All Files
        </button>

        {rootFolders.map(folder => (
          <div key={folder.id}>
            <div className="flex items-center gap-1">
              <button
                onClick={() => toggleExpand(folder.id)}
                className="p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded"
              >
                {expandedFolders.has(folder.id) ? '▼' : '▶'}
              </button>
              <button
                onClick={() => onFolderSelect(folder.id)}
                className={`flex-1 text-left px-2 py-2 rounded transition-colors ${
                  currentFolderId === folder.id
                    ? 'bg-blue-500 text-white'
                    : 'hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-900 dark:text-gray-100'
                }`}
              >
                📁 {folder.name}
              </button>
              <button
                onClick={() => onFolderDelete?.(folder.id)}
                className="p-1 text-red-500 hover:bg-red-100 dark:hover:bg-red-900 rounded"
              >
                🗑️
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
