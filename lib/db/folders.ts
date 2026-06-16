import { v4 as uuidv4 } from 'uuid';
import { executeQuery } from './connection';
import { Folder } from '../types';

export async function createFolder(
  userId: string,
  name: string,
  parentFolderId: string | null = null
): Promise<Folder> {
  const id = uuidv4();
  const now = new Date();

  const query = `
    INSERT INTO ketivee_drive.folders 
    (id, user_id, parent_folder_id, name, created_at, updated_at, is_deleted, deleted_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `;

  await executeQuery(query, [id, userId, parentFolderId, name, now, now, false, null]);

  return {
    id,
    userId,
    parentFolderId,
    name,
    createdAt: now,
    updatedAt: now,
    isDeleted: false,
    deletedAt: null,
  };
}

export async function getFolderById(folderId: string): Promise<Folder | null> {
  const query = `SELECT * FROM ketivee_drive.folders WHERE id = ?`;
  const result = await executeQuery(query, [folderId]);

  if (result.rows.length === 0) return null;

  return mapRowToFolder(result.rows[0]);
}

export async function getFoldersByUserId(userId: string, limit = 100): Promise<Folder[]> {
  const query = `
    SELECT * FROM ketivee_drive.folders 
    WHERE user_id = ? AND is_deleted = false
    LIMIT ? ALLOW FILTERING
  `;
  const result = await executeQuery(query, [userId, limit]);

  return result.rows.map(mapRowToFolder);
}

export async function getFoldersByParentId(userId: string, parentFolderId: string | null): Promise<Folder[]> {
  const query = `
    SELECT * FROM ketivee_drive.folders 
    WHERE user_id = ? AND parent_folder_id = ? AND is_deleted = false
    ALLOW FILTERING
  `;
  const result = await executeQuery(query, [userId, parentFolderId]);

  return result.rows.map(mapRowToFolder);
}

export async function deleteFolder(folderId: string): Promise<void> {
  const now = new Date();
  const query = `UPDATE ketivee_drive.folders SET is_deleted = true, deleted_at = ?, updated_at = ? WHERE id = ?`;
  await executeQuery(query, [now, now, folderId]);
}

export async function updateFolderName(folderId: string, newName: string): Promise<void> {
  const now = new Date();
  const query = `UPDATE ketivee_drive.folders SET name = ?, updated_at = ? WHERE id = ?`;
  await executeQuery(query, [newName, now, folderId]);
}

export async function moveFolderToParent(folderId: string, newParentId: string | null): Promise<void> {
  const now = new Date();
  const query = `UPDATE ketivee_drive.folders SET parent_folder_id = ?, updated_at = ? WHERE id = ?`;
  await executeQuery(query, [newParentId, now, folderId]);
}

function mapRowToFolder(row: any): Folder {
  return {
    id: row.id,
    userId: row.user_id,
    parentFolderId: row.parent_folder_id,
    name: row.name,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    isDeleted: row.is_deleted,
    deletedAt: row.deleted_at,
  };
}
