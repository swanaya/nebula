import { z } from 'zod';

const ALLOWED_MIMETYPES = [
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
];

const MAX_FILE_SIZE = 5 * 1024 * 1024 * 1024; // 5 GB per file
const MAX_FILENAME_LENGTH = 255;

export const fileUploadSchema = z.object({
  name: z.string().min(1).max(MAX_FILENAME_LENGTH),
  mimeType: z.string().refine(type => ALLOWED_MIMETYPES.includes(type), {
    message: 'File type not allowed'
  }),
  size: z.number().int().positive().max(MAX_FILE_SIZE),
  folderId: z.string().optional().nullable(),
});

export const folderSchema = z.object({
  name: z.string().min(1).max(MAX_FILENAME_LENGTH),
  parentFolderId: z.string().optional().nullable(),
});

export const updateFileSchema = z.object({
  name: z.string().min(1).max(MAX_FILENAME_LENGTH).optional(),
  folderId: z.string().optional().nullable(),
});

export function validateFileUpload(data: unknown) {
  return fileUploadSchema.parse(data);
}

export function validateFolderCreation(data: unknown) {
  return folderSchema.parse(data);
}

export function validateFileUpdate(data: unknown) {
  return updateFileSchema.parse(data);
}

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

export function getMimeTypeIcon(mimeType: string): string {
  return MIME_TYPE_ICONS[mimeType] || '📦';
}
