export interface User {
  id: string;
  email: string;
  name: string;
  storageUsed: number; // in bytes
  storageLimit: number; // default 10GB = 10737418240 bytes
  createdAt: Date;
  updatedAt: Date;
}

export interface File {
  id: string;
  userId: string;
  folderId: string | null;
  name: string;
  originalName: string;
  mimeType: string;
  size: number; // in bytes
  storagePath: string;
  uploadedAt: Date;
  updatedAt: Date;
  isDeleted: boolean;
  deletedAt: Date | null;
}

export interface Folder {
  id: string;
  userId: string;
  parentFolderId: string | null;
  name: string;
  createdAt: Date;
  updatedAt: Date;
  isDeleted: boolean;
  deletedAt: Date | null;
}

export interface FileMetadata {
  fileId: string;
  userId: string;
  tags: string[];
  description: string;
  sha256Hash: string;
  uploadedAt: Date;
}

export interface SearchResult {
  id: string;
  type: 'file' | 'folder';
  name: string;
  parentId: string | null;
  createdAt: Date;
  relevanceScore: number;
}

export interface StorageQuota {
  userId: string;
  totalStorage: number;
  usedStorage: number;
  availableStorage: number;
  lastUpdated: Date;
}
