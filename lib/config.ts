// App Configuration

export const APP_CONFIG = {
  // Storage settings
  storage: {
    defaultQuota: 10 * 1024 * 1024 * 1024, // 10 GB
    maxFileSize: 5 * 1024 * 1024 * 1024, // 5 GB per file
    maxFilenameLength: 255,
  },

  // UI settings
  ui: {
    itemsPerPage: 50,
    searchDebounceMs: 300,
    toastDurationMs: 3000,
    pageTransitionMs: 300,
  },

  // API settings
  api: {
    baseUrl: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000',
    timeout: 30000,
    retries: 3,
  },

  // File settings
  files: {
    allowedMimeTypes: [
      'application/pdf',
      'image/jpeg',
      'image/png',
      'image/gif',
      'image/webp',
      'text/plain',
      'text/csv',
      'application/json',
      'application/xml',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      'application/zip',
      'application/gzip',
      'video/mp4',
      'video/webm',
      'audio/mpeg',
      'audio/wav',
    ],
    allowedExtensions: [
      'pdf', 'jpg', 'jpeg', 'png', 'gif', 'webp',
      'txt', 'csv', 'json', 'xml',
      'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx',
      'zip', 'gz', 'tar',
      'mp4', 'webm',
      'mp3', 'wav',
    ],
  },

  // Database settings
  database: {
    keyspace: process.env.SCYLLADB_KEYSPACE || 'ketivee_drive',
    consistencyLevel: 'LOCAL_QUORUM',
  },

  // Pagination
  pagination: {
    defaultLimit: 50,
    maxLimit: 100,
  },

  // Search
  search: {
    minQueryLength: 2,
    maxResults: 50,
    debounceMs: 300,
  },
};

export const MIME_TYPE_ICONS: Record<string, string> = {
  'application/pdf': '📄',
  'image/jpeg': '🖼️',
  'image/png': '🖼️',
  'image/gif': '🖼️',
  'image/webp': '🖼️',
  'text/plain': '📝',
  'text/csv': '📊',
  'application/json': '{ }',
  'application/xml': '< >',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': '📘',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': '📊',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation': '🎯',
  'application/zip': '🗜️',
  'application/gzip': '🗜️',
  'video/mp4': '🎬',
  'video/webm': '🎬',
  'audio/mpeg': '🎵',
  'audio/wav': '🎵',
};
