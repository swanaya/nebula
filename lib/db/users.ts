import { v4 as uuidv4 } from 'uuid';
import { executeQuery } from './connection';
import { User } from '../types';

const STORAGE_LIMIT = 10 * 1024 * 1024 * 1024; // 10 GB in bytes

export async function createUser(email: string, name: string): Promise<User> {
  const id = uuidv4();
  const now = new Date();

  const query = `
    INSERT INTO ketivee_drive.users 
    (id, email, name, storage_used, storage_limit, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `;

  await executeQuery(query, [id, email, name, 0, STORAGE_LIMIT, now, now]);

  // Initialize storage quota
  await executeQuery(
    `INSERT INTO ketivee_drive.storage_quotas 
     (user_id, total_storage, used_storage, last_updated)
     VALUES (?, ?, ?, ?)`,
    [id, STORAGE_LIMIT, 0, now]
  );

  return { id, email, name, storageUsed: 0, storageLimit: STORAGE_LIMIT, createdAt: now, updatedAt: now };
}

export async function getUserById(userId: string): Promise<User | null> {
  const query = `SELECT * FROM ketivee_drive.users WHERE id = ?`;
  const result = await executeQuery(query, [userId]);

  if (result.rows.length === 0) return null;

  const row = result.rows[0];
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    storageUsed: row.storage_used,
    storageLimit: row.storage_limit,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function getUserByEmail(email: string): Promise<User | null> {
  const query = `SELECT * FROM ketivee_drive.users WHERE email = ? ALLOW FILTERING`;
  const result = await executeQuery(query, [email]);

  if (result.rows.length === 0) return null;

  const row = result.rows[0];
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    storageUsed: row.storage_used,
    storageLimit: row.storage_limit,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function updateUserStorageUsed(userId: string, sizeBytes: number, isAddition: boolean = true): Promise<void> {
  const user = await getUserById(userId);
  if (!user) throw new Error('User not found');

  const newStorageUsed = isAddition 
    ? user.storageUsed + sizeBytes 
    : Math.max(0, user.storageUsed - sizeBytes);

  const now = new Date();

  await executeQuery(
    `UPDATE ketivee_drive.users SET storage_used = ?, updated_at = ? WHERE id = ?`,
    [newStorageUsed, now, userId]
  );

  await executeQuery(
    `UPDATE ketivee_drive.storage_quotas SET used_storage = ?, last_updated = ? WHERE user_id = ?`,
    [newStorageUsed, now, userId]
  );
}

export async function deleteUser(userId: string): Promise<void> {
  await executeQuery(`DELETE FROM ketivee_drive.users WHERE id = ?`, [userId]);
  await executeQuery(`DELETE FROM ketivee_drive.storage_quotas WHERE user_id = ?`, [userId]);
}
