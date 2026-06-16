# 🚀 Ketivee Drive - Cloud Storage Application

Modern, full-featured cloud storage application with drag-and-drop file management, built with Next.js 15, React 19, and ScyllaDB for high-performance data storage.

## 📦 Features

✅ **Drag & Drop File Upload** - Intuitive interface for uploading files  
✅ **10GB Storage Allocation** - Per-user storage quota management  
✅ **Full-text Search** - Fast search across files and folders  
✅ **Folder Organization** - Create and manage folder hierarchies  
✅ **File Management** - Rename, delete, and organize files  
✅ **Storage Dashboard** - Real-time storage usage analytics  
✅ **Dark Mode Support** - Beautiful UI with dark theme  
✅ **Responsive Design** - Works perfectly on all devices  

## 🏗️ Architecture

- **Frontend**: Next.js 15 with React 19, Tailwind CSS
- **Backend**: Next.js API Routes
- **Database**: ScyllaDB (Cassandra-compatible)
- **Package Manager**: Bun (for better performance)

## 📋 Project Structure

```
ketivee_drive/
├── app/
│   ├── api/
│   │   ├── files/          # File upload, listing, deletion
│   │   ├── folders/        # Folder management
│   │   ├── search/         # Search API
│   │   └── storage/        # Storage quota API
│   ├── layout.tsx
│   ├── page.tsx           # Main dashboard
│   ├── globals.css
│   └── fonts/
├── components/
│   ├── DragDropUpload.tsx  # File upload component
│   ├── FileList.tsx        # Files listing component
│   ├── FolderBrowser.tsx   # Folder navigation
│   ├── SearchBar.tsx       # Search functionality
│   └── StorageQuotaDisplay.tsx  # Storage analytics
├── lib/
│   ├── db/
│   │   ├── connection.ts   # ScyllaDB connection
│   │   ├── schema.ts       # Database schema
│   │   ├── users.ts        # User operations
│   │   ├── files.ts        # File operations
│   │   ├── folders.ts      # Folder operations
│   │   ├── search.ts       # Search indexing
│   │   └── storage.ts      # Storage quota
│   ├── types/
│   │   └── index.ts        # TypeScript interfaces
│   └── utils/
│       ├── validation.ts   # Input validation
│       └── helpers.ts      # Utility functions
├── .env.local             # Environment configuration
├── package.json           # Dependencies
└── tsconfig.json          # TypeScript config
```

## 🔧 Installation & Setup

### Prerequisites

- Node.js/Bun runtime
- ScyllaDB (or Cassandra) database
- npm or bun package manager

### 1. Install Dependencies

```bash
bun install
```

### 2. Configure Environment

Create a `.env.local` file:

```env
# ScyllaDB Configuration
SCYLLADB_HOSTS=localhost:9042
SCYLLADB_LOCAL_DC=datacenter1
SCYLLADB_KEYSPACE=ketivee_drive
SCYLLADB_USER=cassandra
SCYLLADB_PASSWORD=cassandra

# Application
NEXT_PUBLIC_API_URL=http://localhost:3000
```

### 3. Initialize Database

The application will automatically create the necessary tables on first connection. Ensure ScyllaDB is running:

```bash
# Docker example
docker run -d -p 9042:9042 scylladb/scylla
```

### 4. Run Development Server

```bash
bun run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📚 API Endpoints

### Files API

- `GET /api/files` - List files
- `POST /api/files` - Upload file
- `PATCH /api/files/:id` - Update file metadata
- `DELETE /api/files/:id` - Delete file

### Folders API

- `GET /api/folders` - List folders
- `POST /api/folders` - Create folder
- `PATCH /api/folders/:id` - Update folder
- `DELETE /api/folders/:id` - Delete folder

### Storage API

- `GET /api/storage` - Get storage quota info

### Search API

- `GET /api/search` - Search files and folders

## 🗄️ Database Schema

### Tables

1. **users** - User profiles and storage limits
2. **files** - File metadata and locations
3. **folders** - Folder hierarchy
4. **file_metadata** - Tags and search metadata
5. **search_index** - Full-text search index
6. **storage_quotas** - Per-user storage tracking
7. **activity_log** - User activity history

## 🏃 Usage

### Upload Files

1. Drag & drop files into the upload area or click to browse
2. Automatic validation of file size and type
3. Real-time storage quota updates

### Organize Files

1. Create folders for organizing content
2. Move files between folders
3. Rename files and folders
4. Delete with soft delete (recoverable)

### Search

1. Use the search bar at the top
2. Search by file/folder name
3. Instant results with relevance scoring
4. Click to navigate directly to results

## 🔐 Data Validation

All inputs are validated using Zod schema:

- File size: Maximum 5GB per file
- Filename: Up to 255 characters
- Supported MIME types: PDF, images, documents, videos, audio, archives
- Storage quota: 10GB per user (configurable)

## 📱 UI Components

### DragDropUpload
Reusable file upload component with drag-and-drop support:

```tsx
<DragDropUpload 
  onUpload={handleUpload}
  maxSize={5 * 1024 * 1024 * 1024}
/>
```

### FileList
Display and manage files with inline editing:

```tsx
<FileList 
  files={files}
  onDelete={handleDelete}
  onRename={handleRename}
/>
```

### StorageQuotaDisplay
Visual storage usage display:

```tsx
<StorageQuotaDisplay quota={quota} />
```

### SearchBar
Real-time search with autocomplete:

```tsx
<SearchBar 
  onSearch={handleSearch}
  results={results}
/>
```

## 🚀 Performance Features

- **Indexed Search**: Full-text search using ScyllaDB indexes
- **Lazy Loading**: Files load on demand
- **Caching**: Storage quota updates cached
- **Batch Operations**: Multiple file operations in single request
- **Optimized Queries**: Using prepared statements

## 🛡️ Security Considerations

- Input validation on all endpoints
- SQL injection prevention via prepared statements
- File size limits enforced
- User ID-based data isolation
- MIME type validation

## 📝 Future Enhancements

- [ ] User authentication (OAuth)
- [ ] File sharing and permissions
- [ ] Version history for files
- [ ] Collaborative features
- [ ] File preview/streaming
- [ ] Batch operations UI
- [ ] Advanced search filters
- [ ] File encryption at rest
- [ ] Analytics dashboard
- [ ] Email notifications

## 🤝 Contributing

Contributions are welcome! Please follow the existing code style and add tests for new features.

## 📄 License

MIT License - Feel free to use this project for your needs.

## 🆘 Support

For issues or questions, please open an issue on the repository.

---

**Made with ❤️ by Ketivee** | Powered by ScyllaDB ⚡
