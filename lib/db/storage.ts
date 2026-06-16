import { executeQuery } from './connection';
import { StorageQuota } from '../types';

const DEFAULT_STORAGE_LIMIT = 10 * 1024 * 1024 * 1024; // 10GB

export async function ensureStorageQuota(userId: string): Promise<StorageQuota> {
  const existing = await getStorageQuota(userId);
  if (existing) return existing;

  // Create new quota entry for user with 10GB limit
  const now = new Date();
  const query = `
    INSERT INTO ketivee_drive.storage_quotas (user_id, total_storage, used_storage, last_updated)
    VALUES (?, ?, ?, ?)
  `;
  await executeQuery(query, [userId, DEFAULT_STORAGE_LIMIT, 0, now]);

  return {
    userId,
    totalStorage: DEFAULT_STORAGE_LIMIT,
    usedStorage: 0,
    availableStorage: DEFAULT_STORAGE_LIMIT,
    lastUpdated: now,
  };
}

export async function getStorageQuota(userId: string): Promise<StorageQuota | null> {
  const query = `SELECT * FROM ketivee_drive.storage_quotas WHERE user_id = ?`;
  const result = await executeQuery(query, [userId]);

  if (result.rows.length === 0) return null;

  const row = result.rows[0];
  return {
    userId: row.user_id,
    totalStorage: row.total_storage,
    usedStorage: row.used_storage,
    availableStorage: row.total_storage - row.used_storage,
    lastUpdated: row.last_updated,
  };
}

export async function updateStorageUsage(userId: string, bytesUsed: number): Promise<void> {
  const now = new Date();
  const query = `
    UPDATE ketivee_drive.storage_quotas 
    SET used_storage = ?, last_updated = ? 
    WHERE user_id = ?
  `;
  await executeQuery(query, [bytesUsed, now, userId]);
}

export async function canUploadFile(userId: string, fileSizeBytes: number): Promise<boolean> {
  const quota = await ensureStorageQuota(userId);
  return quota.usedStorage + fileSizeBytes <= quota.totalStorage;
}

export async function incrementStorageUsage(userId: string, bytesToAdd: number): Promise<void> {
  const quota = await ensureStorageQuota(userId);
  const newUsage = quota.usedStorage + bytesToAdd;
  await updateStorageUsage(userId, newUsage);
}

export async function decrementStorageUsage(userId: string, bytesToRemove: number): Promise<void> {
  const quota = await ensureStorageQuota(userId);
  const newUsage = Math.max(0, quota.usedStorage - bytesToRemove);
  await updateStorageUsage(userId, newUsage);
}
