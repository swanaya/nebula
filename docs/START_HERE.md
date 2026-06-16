# 🚀 START HERE - Ketivee Drive

## ⚡ Get Running in 30 Seconds

```bash
# Copy the project folder
cd ketivee_drive

# Run everything with Docker
docker-compose up -d

# Done! Open in browser
open http://localhost:3000
```

That's it! 🎉

---

## 📚 Documentation Files

### Quick Reference
- **[QUICKSTART.md](./QUICKSTART.md)** - 5-minute setup guide
- **[PROJECT_SUMMARY.md](./PROJECT_SUMMARY.md)** - What's included & features

### For Developers
- **[README_SETUP.md](./README_SETUP.md)** - Complete setup instructions
- **[API_EXAMPLES.md](./API_EXAMPLES.md)** - API usage examples
- **[DEPLOYMENT.md](./DEPLOYMENT.md)** - Deploy to any platform

---

## 🎯 What You Get

✅ **Full-Featured Cloud Storage**
- Drag & drop file upload
- Organize files in folders
- Search everything instantly
- 10GB storage per user
- 100% working, no dummy code

✅ **Production-Ready Code**
- TypeScript for type safety
- Database with ~ScyllaDB
- All API endpoints functional
- Error handling & validation
- Security best practices

✅ **Beautiful UI**
- Modern design
- Dark mode support
- Responsive (mobile to desktop)
- Smooth animations
- Accessible components

---

## 🔧 Requirements

Just need:
- Docker & Docker Compose (recommended)
- OR Node.js/Bun + ScyllaDB

---

## 📖 Learning Path

1. **First Time?**
   → Start with [QUICKSTART.md](./QUICKSTART.md)

2. **Want to Deploy?**
   → Read [DEPLOYMENT.md](./DEPLOYMENT.md)

3. **Building with API?**
   → Check [API_EXAMPLES.md](./API_EXAMPLES.md)

4. **Need Deep Dive?**
   → See [README_SETUP.md](./README_SETUP.md)

---

## 🐳 Docker Commands

```bash
# Start everything
docker-compose up -d

# Stop everything
docker-compose down

# View logs
docker-compose logs -f

# Restart ScyllaDB
docker-compose restart scylladb
```

---

## 💻 Local Development

```bash
# Install Bun
curl -fsSL https://bun.sh/install | bash

# Install dependencies
bun install

# Start ScyllaDB separately
docker run -d -p 9042:9042 scylladb/scylla

# Create .env.local
cp .env.local.example .env.local

# Run dev server
bun run dev

# Open browser
open http://localhost:3000
```

---

## 🎮 Features to Try

1. **Upload Files**
   - Click the upload area
   - Drag & drop files
   - See storage update instantly

2. **Organize**
   - Create folders (sidebar)
   - Move files between folders
   - Rename files/folders

3. **Search**
   - Type in search bar
   - Results appear instantly
   - Click to navigate

4. **Monitor**
   - View storage gauge
   - See file sizes
   - Check upload dates

---

## 🆘 Troubleshooting

**Port 3000 already in use?**
```bash
# Kill the process
lsof -i :3000 | grep LISTEN | awk '{print $2}' | xargs kill -9
```

**ScyllaDB won't connect?**
```bash
# Check if running
docker ps | grep scylla

# Restart it
docker-compose restart scylladb

# Wait 30 seconds for startup
```

**Dependencies issue?**
```bash
rm -rf node_modules bun.lock
bun install
```

---

## 📝 File Structure Overview

```
lib/          → Database logic & utilities
components/   → React UI components
app/          → Next.js pages & API routes
scripts/      → Initialization scripts
docs/         → This file + guides
```

---

## 🚀 Next Steps

1. **Run it** → `docker-compose up -d`
2. **Test it** → Open http://localhost:3000
3. **Explore** → Upload some files, try searching
4. **Customize** → Check lib/config.ts for settings
5. **Deploy** → See DEPLOYMENT.md when ready

---

## 💡 Pro Tips

- **Search works with partial names** (search "doc" finds "document.pdf")
- **Folder breadcrumbs** help navigate hierarchy
- **Storage quota** shows live usage
- **Dark mode** auto-detected from system
- **All data is** soft-deleted (recoverable)

---

## 📞 Need Help?

- Check the relevant .md file
- Read code comments (they explain everything)
- Look at API_EXAMPLES.md for usage patterns
- Review type definitions in lib/types/

---

## 🎉 You're Ready!

Your full-featured cloud storage app is ready to use.

```bash
docker-compose up -d && open http://localhost:3000
```

Enjoy! 🚀
