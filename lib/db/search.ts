import { executeQuery } from './connection';
import { SearchResult } from '../types';

export async function indexSearchTerm(
  userId: string,
  term: string,
  itemId: string,
  itemType: 'file' | 'folder'
): Promise<void> {
  const now = new Date();
  const query = `
    INSERT INTO ketivee_drive.search_index 
    (user_id, term, item_id, item_type, created_at)
    VALUES (?, ?, ?, ?, ?)
  `;

  await executeQuery(query, [userId, term.toLowerCase(), itemId, itemType, now]);
}

export async function searchItems(userId: string, searchTerm: string, limit = 50): Promise<SearchResult[]> {
  const term = searchTerm.toLowerCase();
  const words = term.split(/\s+/).filter(w => w.length > 0);

  const query = `
    SELECT item_id, item_type, created_at FROM ketivee_drive.search_index 
    WHERE user_id = ? AND term = ?
    LIMIT ? ALLOW FILTERING
  `;

  const results: SearchResult[] = [];
  const seenIds = new Set<string>();

  for (const word of words) {
    try {
      const result = await executeQuery(query, [userId, word, limit]);

      for (const row of result.rows) {
        if (!seenIds.has(row.item_id)) {
          seenIds.add(row.item_id);
          results.push({
            id: row.item_id,
            type: row.item_type,
            name: '',
            parentId: null,
            createdAt: row.created_at,
            relevanceScore: 1 / (words.indexOf(word) + 1),
          });
        }
      }
    } catch (error) {
      console.error(`Search error for term ${word}:`, error);
    }
  }

  // Get full details for each result
  const filesQuery = `SELECT id, name, folder_id FROM ketivee_drive.files WHERE id IN ?`;
  const foldersQuery = `SELECT id, name, parent_folder_id FROM ketivee_drive.folders WHERE id IN ?`;

  const fileIds = results.filter(r => r.type === 'file').map(r => r.id);
  const folderIds = results.filter(r => r.type === 'folder').map(r => r.id);

  if (fileIds.length > 0) {
    const fileResults = await executeQuery(filesQuery, [fileIds]);
    const fileMap = new Map(fileResults.rows.map((r: any) => [r.id, { name: r.name, parentId: r.folder_id }]));

    results.forEach(r => {
      if (r.type === 'file' && fileMap.has(r.id)) {
        const fileData = fileMap.get(r.id);
        r.name = fileData.name;
        r.parentId = fileData.parentId;
      }
    });
  }

  if (folderIds.length > 0) {
    const folderResults = await executeQuery(foldersQuery, [folderIds]);
    const folderMap = new Map(folderResults.rows.map((r: any) => [r.id, { name: r.name, parentId: r.parent_folder_id }]));

    results.forEach(r => {
      if (r.type === 'folder' && folderMap.has(r.id)) {
        const folderData = folderMap.get(r.id);
        r.name = folderData.name;
        r.parentId = folderData.parentId;
      }
    });
  }

  return results.sort((a, b) => b.relevanceScore - a.relevanceScore);
}

export async function clearSearchIndex(userId: string): Promise<void> {
  const query = `DELETE FROM ketivee_drive.search_index WHERE user_id = ? ALLOW FILTERING`;
  await executeQuery(query, [userId]);
}
