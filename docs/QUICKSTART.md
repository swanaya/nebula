# 🚀 Ketivee Drive - Quick Start Guide

## ⚡ 5-Minute Setup

### Option 1: Using Docker (Recommended)

```bash
# Clone the repository
cd ketivee_drive

# Start with Docker Compose
docker-compose up -d

# Wait 30 seconds, then open
open http://localhost:3000
```

**That's it!** Your app is running with ScyllaDB.

### Option 2: Local Development

```bash
# 1. Install dependencies
bun install

# 2. Start ScyllaDB
docker run -d -p 9042:9042 scylladb/scylla

# 3. Run development server
bun run dev

# 4. Open your browser
open http://localhost:3000
```

## 📱 First Steps

### 1. **Upload Your First File**
- Click the upload area or drag & drop a file
- Watch it appear in the file list instantly

### 2. **Create Folders**
- Click "+ New Folder" in the sidebar
- Organize files into custom folders

### 3. **Search Files**
- Use the search bar at the top
- Find files by name instantly

### 4. **Monitor Storage**
- View the storage gauge at the top
- See exactly how much space you're using

## 🔧 Configuration

Create `.env.local`:

```env
# ScyllaDB
SCYLLADB_HOSTS=localhost:9042
SCYLLADB_LOCAL_DC=datacenter1
SCYLLADB_KEYSPACE=ketivee_drive
SCYLLADB_USER=cassandra
SCYLLADB_PASSWORD=cassandra

# App
NEXT_PUBLIC_API_URL=http://localhost:3000
```

## 📚 Project Structure

```
lib/
├── db/           # Database operations
├── types/        # TypeScript interfaces
└── utils/        # Helper functions

components/
├── DragDropUpload.tsx      # File upload
├── FileList.tsx            # File management
├── SearchBar.tsx           # Search feature
├── FolderBrowser.tsx       # Folder navigation
├── StorageQuotaDisplay.tsx # Storage info
├── Toast.tsx               # Notifications
└── UI.tsx                  # Utility components

app/
├── api/          # API routes
├── page.tsx      # Main dashboard
└── layout.tsx    # App layout
```

## 🔌 Making API Calls

### From Client Components

```typescript
// Upload file
const formData = new FormData();
formData.append('file', file);
formData.append('userId', 'user-id');

await fetch('/api/files', {
  method: 'POST',
  body: formData
});

// Search files
const res = await fetch(
  `/api/search?userId=user-id&q=documents`
);
```

### Using API Endpoints

```bash
# List files
curl http://localhost:3000/api/files?userId=user-123

# Create folder
curl -X POST http://localhost:3000/api/folders \
  -H "Content-Type: application/json" \
  -d '{"userId":"user-123","name":"My Folder"}'

# Get storage info
curl http://localhost:3000/api/storage?userId=user-123
```

## 🎨 Customization

### Change Storage Limit

In `lib/db/users.ts`:

```typescript
const STORAGE_LIMIT = 20 * 1024 * 1024 * 1024; // 20GB
```

### Change Allowed File Types

In `lib/utils/validation.ts`:

```typescript
const ALLOWED_MIMETYPES = [
  'application/pdf',
  // Add more types...
];
```

### Update UI Theme

In `app/globals.css`:

```css
:root {
  --background: #ffffff;
  --foreground: #171717;
}
```

## ⚙️ Common Tasks

### Add Authentication

1. Install auth library:
```bash
bun add next-auth
```

2. Create `/app/api/auth/[...nextauth].ts`

3. Update components to use session

### Enable Email Notifications

1. Install nodemailer:
```bash
bun add nodemailer
```

2. Add in your API routes:
```typescript
import nodemailer from 'nodemailer';
```

### Setup File Encryption

1. Install crypto-js:
```bash
bun add crypto-js
```

2. Encrypt on upload, decrypt on download

## 🐛 Troubleshooting

### "Connection refused to ScyllaDB"
```bash
# Check if ScyllaDB is running
docker ps | grep scylladb

# Restart it
docker-compose restart scylladb
```

### "EADDRINUSE: address already in use :3000"
```bash
# Find process using port 3000
lsof -i :3000

# Kill it
kill -9 <PID>
```

### "Module not found" errors
```bash
# Reinstall dependencies
rm -rf node_modules
bun install
```

## 📊 Monitoring

View application logs:

```bash
# Docker
docker-compose logs -f app

# Local development
# Check browser console (F12)
```

## 🚀 Deployment

### Deploy to Vercel

```bash
vercel deploy
```

### Deploy to AWS

```bash
docker build -t ketivee-drive .
aws ecr create-repository --repository-name ketivee-drive
docker tag ketivee-drive <account>.dkr.ecr.region.amazonaws.com/ketivee-drive
docker push <account>.dkr.ecr.region.amazonaws.com/ketivee-drive
```

## 📖 Full Documentation

- [Setup Guide](./README_SETUP.md)
- [API Examples](./API_EXAMPLES.md)
- [Deployment Guide](./DEPLOYMENT.md)

## 💡 Tips & Tricks

1. **Bulk Upload**: Drag multiple files at once
2. **Keyboard Shortcuts**: Press `/` to focus search (when implemented)
3. **Storage Management**: Enable auto-cleanup of old files
4. **Batch Operations**: Select multiple files for bulk deletion

## 🆘 Need Help?

- Check [API_EXAMPLES.md](./API_EXAMPLES.md) for code samples
- Review [DEPLOYMENT.md](./DEPLOYMENT.md) for setup issues
- Create an issue on GitHub

## 🎓 Learn More

- [Next.js Documentation](https://nextjs.org/docs)
- [ScyllaDB Guide](https://docs.scylladb.com)
- [Tailwind CSS](https://tailwindcss.com)

---

**Ready to use?** Run `docker-compose up -d` and open http://localhost:3000! 🎉
