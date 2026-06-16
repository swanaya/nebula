import { getDbConnection } from './connection';

export async function initializeSchema(): Promise<void> {
  const client = await getDbConnection();

  const queries = [
    `CREATE KEYSPACE IF NOT EXISTS ketivee_drive WITH replication = {'class': 'SimpleStrategy', 'replication_factor': 1}`,
    
    // Users table
    `CREATE TABLE IF NOT EXISTS ketivee_drive.users (
      id TEXT PRIMARY KEY,
      email TEXT,
      name TEXT,
      storage_used BIGINT,
      storage_limit BIGINT,
      created_at TIMESTAMP,
      updated_at TIMESTAMP
    )`,

    `CREATE INDEX IF NOT EXISTS users_email_idx ON ketivee_drive.users (email)`,

    // Files table
    `CREATE TABLE IF NOT EXISTS ketivee_drive.files (
      id TEXT PRIMARY KEY,
      user_id TEXT,
      folder_id TEXT,
      name TEXT,
      original_name TEXT,
      mime_type TEXT,
      size BIGINT,
      storage_path TEXT,
      uploaded_at TIMESTAMP,
      updated_at TIMESTAMP,
      is_deleted BOOLEAN,
      deleted_at TIMESTAMP
    )`,

    `CREATE INDEX IF NOT EXISTS files_user_id_idx ON ketivee_drive.files (user_id)`,
    `CREATE INDEX IF NOT EXISTS files_folder_id_idx ON ketivee_drive.files (folder_id)`,
    `CREATE INDEX IF NOT EXISTS files_user_uploaded_idx ON ketivee_drive.files (user_id, uploaded_at)`,

    // Folders table
    `CREATE TABLE IF NOT EXISTS ketivee_drive.folders (
      id TEXT PRIMARY KEY,
      user_id TEXT,
      parent_folder_id TEXT,
      name TEXT,
      created_at TIMESTAMP,
      updated_at TIMESTAMP,
      is_deleted BOOLEAN,
      deleted_at TIMESTAMP
    )`,

    `CREATE INDEX IF NOT EXISTS folders_user_id_idx ON ketivee_drive.folders (user_id)`,
    `CREATE INDEX IF NOT EXISTS folders_parent_id_idx ON ketivee_drive.folders (parent_folder_id)`,

    // File metadata table for search and tags
    `CREATE TABLE IF NOT EXISTS ketivee_drive.file_metadata (
      file_id TEXT PRIMARY KEY,
      user_id TEXT,
      tags SET<TEXT>,
      description TEXT,
      sha256_hash TEXT,
      indexed_at TIMESTAMP
    )`,

    `CREATE INDEX IF NOT EXISTS metadata_user_id_idx ON ketivee_drive.file_metadata (user_id)`,

    // Search index table
    `CREATE TABLE IF NOT EXISTS ketivee_drive.search_index (
      user_id TEXT,
      term TEXT,
      item_id TEXT,
      item_type TEXT,
      created_at TIMESTAMP,
      PRIMARY KEY (user_id, term, item_id)
    )`,

    // Storage quota table
    `CREATE TABLE IF NOT EXISTS ketivee_drive.storage_quotas (
      user_id TEXT PRIMARY KEY,
      total_storage BIGINT,
      used_storage BIGINT,
      last_updated TIMESTAMP
    )`,

    // Activity log table
    `CREATE TABLE IF NOT EXISTS ketivee_drive.activity_log (
      user_id TEXT,
      timestamp TIMESTAMP,
      action TEXT,
      resource_id TEXT,
      resource_type TEXT,
      details TEXT,
      PRIMARY KEY (user_id, timestamp)
    )`,

    `CREATE INDEX IF NOT EXISTS activity_log_user_timestamp_idx ON ketivee_drive.activity_log (user_id, timestamp)`,
  ];

  for (const query of queries) {
    try {
      await client.execute(query);
      console.log(`Executed: ${query.substring(0, 50)}...`);
    } catch (error) {
      console.error(`Error executing query: ${query}`, error);
    }
  }

  console.log('Schema initialization complete');
}
