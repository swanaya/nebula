import { v4 as uuidv4 } from 'uuid';
import { executeQuery } from './connection';
import { File } from '../types';

export async function createFile(
  userId: string,
  name: string,
  originalName: string,
  mimeType: string,
  size: number,
  storagePath: string,
  folderId: string | null = null
): Promise<File> {
  const id = uuidv4();
  const now = new Date();

  const query = `
    INSERT INTO ketivee_drive.files 
    (id, user_id, folder_id, name, original_name, mime_type, size, storage_path, uploaded_at, updated_at, is_deleted, deleted_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

  await executeQuery(query, [
    id,
    userId,
    folderId || null,
    name,
    originalName,
    mimeType,
    size,
    storagePath,
    now,
    now,
    false,
    null,
  ]);

  return {
    id,
    userId,
    folderId,
    name,
    originalName,
    mimeType,
    size,
    storagePath,
    uploadedAt: now,
    updatedAt: now,
    isDeleted: false,
    deletedAt: null,
  };
}

export async function getFileById(fileId: string): Promise<File | null> {
  const query = `SELECT * FROM ketivee_drive.files WHERE id = ?`;
  const result = await executeQuery(query, [fileId]);

  if (result.rows.length === 0) return null;

  const row = result.rows[0];
  return mapRowToFile(row);
}

export async function getFilesByUserId(userId: string, limit = 100, offset = 0): Promise<File[]> {
  const query = `
    SELECT * FROM ketivee_drive.files 
    WHERE user_id = ? AND is_deleted = false
    ALLOW FILTERING
  `;
  const result = await executeQuery(query, [userId]);

  const files = result.rows.map(mapRowToFile);
  return files
    .sort((a: File, b: File) => b.uploadedAt.getTime() - a.uploadedAt.getTime())
    .slice(offset, offset + limit);
}

export async function getFilesByFolderId(userId: string, folderId: string | null, limit = 100): Promise<File[]> {
  const query = `
    SELECT * FROM ketivee_drive.files 
    WHERE user_id = ? AND folder_id = ? AND is_deleted = false
    ALLOW FILTERING
  `;
  const result = await executeQuery(query, [userId, folderId]);

  const files = result.rows.map(mapRowToFile);
  return files
    .sort((a: File, b: File) => b.uploadedAt.getTime() - a.uploadedAt.getTime())
    .slice(0, limit);
}

export async function deleteFile(fileId: string): Promise<void> {
  const now = new Date();
  const query = `UPDATE ketivee_drive.files SET is_deleted = true, deleted_at = ?, updated_at = ? WHERE id = ?`;
  await executeQuery(query, [now, now, fileId]);
}

export async function permanentlyDeleteFile(fileId: string): Promise<void> {
  await executeQuery(`DELETE FROM ketivee_drive.files WHERE id = ?`, [fileId]);
  await executeQuery(`DELETE FROM ketivee_drive.file_metadata WHERE file_id = ?`, [fileId]);
}

export async function updateFileMetadata(fileId: string, updates: Partial<File>): Promise<void> {
  const now = new Date();
  const setClauses: string[] = [];
  const values: any[] = [];

  if (updates.name) {
    setClauses.push('name = ?');
    values.push(updates.name);
  }
  if (updates.folderId !== undefined) {
    setClauses.push('folder_id = ?');
    values.push(updates.folderId);
  }

  if (setClauses.length === 0) return;

  setClauses.push('updated_at = ?');
  values.push(now);
  values.push(fileId);

  const query = `UPDATE ketivee_drive.files SET ${setClauses.join(', ')} WHERE id = ?`;
  await executeQuery(query, values);
}

export async function searchFilesInFolder(
  userId: string,
  folderId: string | null,
  searchTerm: string
): Promise<File[]> {
  const query = `
    SELECT * FROM ketivee_drive.files 
    WHERE user_id = ? AND folder_id = ? AND is_deleted = false
    ALLOW FILTERING
  `;
  const result = await executeQuery(query, [userId, folderId]);

  const term = searchTerm.toLowerCase();
  return result.rows
    .map(mapRowToFile)
    .filter((file: File) => file.name.toLowerCase().includes(term) || file.originalName.toLowerCase().includes(term));
}

function mapRowToFile(row: any): File {
  return {
    id: row.id,
    userId: row.user_id,
    folderId: row.folder_id,
    name: row.name,
    originalName: row.original_name,
    mimeType: row.mime_type,
    size: row.size,
    storagePath: row.storage_path,
    uploadedAt: row.uploaded_at,
    updatedAt: row.updated_at,
    isDeleted: row.is_deleted,
    deletedAt: row.deleted_at,
  };
}
