'use client';

import React, { useState, useCallback } from 'react';
import { formatFileSize } from '@/lib/utils/helpers';
import { File } from '@/lib/types';

interface FileListProps {
  files: File[];
  onDelete?: (fileId: string) => void;
  onRename?: (fileId: string, newName: string) => void;
  onSelect?: (fileId: string) => void;
  selectedIds?: Set<string>;
  isLoading?: boolean;
}

export function FileList({
  files,
  onDelete,
  onRename,
  onSelect,
  selectedIds = new Set(),
  isLoading = false,
}: FileListProps) {
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [newName, setNewName] = useState('');

  const handleRenameStart = useCallback((file: File) => {
    setRenamingId(file.id);
    setNewName(file.name);
  }, []);

  const handleRenameSave = useCallback((fileId: string) => {
    if (newName.trim() && onRename) {
      onRename(fileId, newName);
    }
    setRenamingId(null);
  }, [newName, onRename]);

  const handleSelectFile = useCallback((fileId: string) => {
    if (onSelect) {
      onSelect(fileId);
    }
  }, [onSelect]);

  if (files.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500 dark:text-gray-400">
        <div className="text-5xl mb-3">📂</div>
        <p>No files yet. Start by uploading your first file!</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b dark:border-gray-700 bg-gray-50 dark:bg-gray-800">
            <th className="p-3 text-left">
              <input
                type="checkbox"
                className="rounded"
                onChange={(e) => {
                  files.forEach(file => {
                    if (e.target.checked && !selectedIds.has(file.id)) {
                      handleSelectFile(file.id);
                    }
                  });
                }}
              />
            </th>
            <th className="p-3 text-left font-semibold">Name</th>
            <th className="p-3 text-left font-semibold">Size</th>
            <th className="p-3 text-left font-semibold">Uploaded</th>
            <th className="p-3 text-center font-semibold">Actions</th>
          </tr>
        </thead>
        <tbody>
          {files.map(file => (
            <tr
              key={file.id}
              className="border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
            >
              <td className="p-3">
                <input
                  type="checkbox"
                  className="rounded"
                  checked={selectedIds.has(file.id)}
                  onChange={() => handleSelectFile(file.id)}
                />
              </td>
              <td className="p-3">
                {renamingId === file.id ? (
                  <input
                    type="text"
                    value={newName}
                    onChange={e => setNewName(e.target.value)}
                    onBlur={() => handleRenameSave(file.id)}
                    onKeyDown={e => {
                      if (e.key === 'Enter') handleRenameSave(file.id);
                      if (e.key === 'Escape') setRenamingId(null);
                    }}
                    autoFocus
                    className="px-2 py-1 border rounded dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                  />
                ) : (
                  <div className="flex items-center gap-2">
                    <span>📄</span>
                    <span className="truncate">{file.name}</span>
                  </div>
                )}
              </td>
              <td className="p-3 text-gray-600 dark:text-gray-400">
                {formatFileSize(file.size)}
              </td>
              <td className="p-3 text-gray-600 dark:text-gray-400 text-xs">
                {new Date(file.uploadedAt).toLocaleDateString()}
              </td>
              <td className="p-3 text-center space-x-2">
                <button
                  onClick={() => handleRenameStart(file)}
                  className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 text-xs font-medium"
                >
                  ✏️
                </button>
                <button
                  onClick={() => onDelete?.(file.id)}
                  disabled={isLoading}
                  className="text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300 text-xs font-medium disabled:opacity-50"
                >
                  🗑️
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
