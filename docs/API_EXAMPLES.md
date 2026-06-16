# API Examples & Testing

## File Upload

### Upload Single File
```bash
curl -X POST http://localhost:3000/api/files \
  -F "file=@/path/to/file.pdf" \
  -F "userId=user-123" \
  -F "folderId=" \
  -F "fileName=my-document.pdf"
```

### Response
```json
{
  "file": {
    "id": "file-uuid",
    "userId": "user-123",
    "name": "my-document.pdf",
    "size": 2048576,
    "sizeFormatted": "2 MB",
    "uploadedAt": "2026-02-06T10:30:00Z",
    "mimeType": "application/pdf"
  },
  "message": "File uploaded successfully"
}
```

## File Management

### List Files
```bash
curl http://localhost:3000/api/files?userId=user-123
```

### Get Files in Folder
```bash
curl http://localhost:3000/api/files?userId=user-123&folderId=folder-uuid
```

### Rename File
```bash
curl -X PATCH http://localhost:3000/api/files/file-uuid \
  -H "Content-Type: application/json" \
  -d '{"name": "new-filename.pdf"}'
```

### Delete File
```bash
curl -X DELETE http://localhost:3000/api/files/file-uuid
```

## Folder Management

### Create Folder
```bash
curl -X POST http://localhost:3000/api/folders \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "user-123",
    "name": "My Documents",
    "parentFolderId": null
  }'
```

### List Root Folders
```bash
curl http://localhost:3000/api/folders?userId=user-123
```

### Get Subfolders
```bash
curl http://localhost:3000/api/folders?userId=user-123&parentId=parent-folder-uuid
```

### Update Folder
```bash
curl -X PATCH http://localhost:3000/api/folders/folder-uuid \
  -H "Content-Type: application/json" \
  -d '{"name": "Updated Folder Name"}'
```

### Delete Folder
```bash
curl -X DELETE http://localhost:3000/api/folders/folder-uuid
```

## Storage Management

### Get Storage Info
```bash
curl http://localhost:3000/api/storage?userId=user-123
```

### Response
```json
{
  "quota": {
    "total": 10737418240,
    "used": 2147483648,
    "available": 8589934592,
    "totalFormatted": "10 GB",
    "usedFormatted": "2 GB",
    "availableFormatted": "8 GB",
    "percentageUsed": 20,
    "lastUpdated": "2026-02-06T10:30:00Z"
  }
}
```

## Search

### Search Files & Folders
```bash
curl http://localhost:3000/api/search?userId=user-123&q=documents&limit=10
```

### Response
```json
{
  "results": [
    {
      "id": "file-uuid",
      "type": "file",
      "name": "important-documents.pdf",
      "parentId": "folder-uuid",
      "createdAt": "2026-02-06T10:30:00Z",
      "relevanceScore": 1
    },
    {
      "id": "folder-uuid",
      "type": "folder",
      "name": "Documents",
      "parentId": null,
      "createdAt": "2026-02-05T15:20:00Z",
      "relevanceScore": 0.8
    }
  ],
  "query": "documents",
  "count": 2
}
```

## JavaScript Client Examples

### Upload File
```javascript
async function uploadFile(file, userId, folderId = null) {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('userId', userId);
  formData.append('folderId', folderId || '');

  const response = await fetch('/api/files', {
    method: 'POST',
    body: formData,
  });

  return response.json();
}

// Usage
const file = document.querySelector('input[type="file"]').files[0];
uploadFile(file, 'user-123').then(result => {
  console.log('File uploaded:', result.file);
});
```

### Search Files
```javascript
async function searchFiles(query, userId) {
  const params = new URLSearchParams({
    q: query,
    userId: userId,
    limit: '10'
  });

  const response = await fetch(`/api/search?${params}`);
  return response.json();
}

// Usage
searchFiles('budget', 'user-123').then(result => {
  console.log('Search results:', result.results);
});
```

### Create Folder
```javascript
async function createFolder(userId, name, parentId = null) {
  const response = await fetch('/api/folders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      userId,
      name,
      parentFolderId: parentId,
    }),
  });

  return response.json();
}

// Usage
createFolder('user-123', 'Projects').then(result => {
  console.log('Folder created:', result.folder);
});
```

### Get Storage Quota
```javascript
async function getStorageQuota(userId) {
  const response = await fetch(`/api/storage?userId=${userId}`);
  return response.json();
}

// Usage
getStorageQuota('user-123').then(data => {
  console.log(`Using ${data.quota.usedFormatted} of ${data.quota.totalFormatted}`);
});
```

## Error Handling

### Common Error Responses

**413 - Storage Quota Exceeded**
```json
{
  "error": "Storage quota exceeded"
}
```

**400 - Validation Error**
```json
{
  "error": "File type not allowed"
}
```

**404 - Not Found**
```json
{
  "error": "File not found"
}
```

## Testing with Postman

1. Import the API collection
2. Set `userId` in environment variables
3. Use the pre-configured requests
4. Test different file types and sizes

[Download Postman Collection](./postman-collection.json)
