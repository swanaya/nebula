# 🚀 Quick Start - Dashboard Testing Guide

## Prerequisites
- Docker and Docker Compose installed
- Bun package manager (or Node.js with npm)
- Git (for cloning if needed)

## Installation & Setup

### 1. Install Dependencies
```bash
cd /mnt/swa/ketivee_org_project/ketivee_drive
bun install
```

### 2. Start ScyllaDB Database
```bash
# Using Docker Compose
docker-compose up -d

# Wait for ScyllaDB to be healthy (~15-20 seconds)
docker-compose logs scylladb  # Check health status
```

### 3. Start Development Server
```bash
# In a new terminal
bun run dev

# Server will start on http://localhost:3000
```

## Testing the Application

### Landing Page
1. Open http://localhost:3000
2. Verify you see:
   - ✅ Animated hero section with "Ketivee Drive" branding
   - ✅ "Get Started" and "Launch App" buttons
   - ✅ Feature grid with 6 features
   - ✅ GSAP animations on load

### Dashboard Page
1. Click "Launch App" or visit http://localhost:3000/dashboard?userId=demo-user-123
2. Verify elements load correctly:
   - ✅ Sticky header with storage info
   - ✅ 3 quick stat cards (Storage Used, Available, Files)
   - ✅ Search bar
   - ✅ File list (empty initially)
   - ✅ Folder sidebar
   - ✅ Upload button in header

### Upload Files
1. Click **Upload** button in header or quick actions
2. Select or drag files
3. Verify:
   - ✅ File appears in file list
   - ✅ Storage stats update
   - ✅ File size shown correctly
   - ✅ File date displayed

### File Operations
- **Rename:** Click file, edit name
- **Delete:** Delete button next to file
- **Select:** Click checkbox to select multiple
- **Search:** Type in search bar to find files

### Folder Management
1. In sidebar, click "New Folder"
2. Create folder with name
3. Click folder to enter it
4. Upload files into subfolder
5. Verify breadcrumb navigation

### Storage Quota
1. Upload several files
2. Watch storage stats update in real-time
3. View quick stat cards
4. Check percentage in header

## Error Testing

### Test Error Recovery
1. **Stop Database:** `docker-compose down`
2. **Refresh Dashboard:** http://localhost:3000/dashboard
3. Verify error message appears
4. **Restart Database:** `docker-compose up -d`
5. Verify dashboard recovers (may need manual refresh)

### Test Missing Data
1. Clear browser storage: Open DevTools (F12)
2. Application → Storage → Local Storage → Clear all
3. Refresh page
4. Verify page loads properly

## Performance Metrics

### Check Network
1. Open DevTools: F12
2. Go to Network tab
3. Refresh page
4. Check:
   - ✅ All API calls return 200
   - ✅ Total page load under 2 seconds
   - ✅ API calls under 500ms

### Check Console
1. Open DevTools: F12
2. Go to Console tab
3. Verify no red error messages
4. Check for warnings

## Database Inspection

### View Database Tables
```bash
# Connect to ScyllaDB
docker exec -it ketivee-scylladb cqlsh

# In cqlsh prompt:
USE ketivee_drive;

# View your files
SELECT * FROM files LIMIT 5;

# View storage quota
SELECT * FROM storage_quotas;

# View folders
SELECT * FROM folders LIMIT 5;

# Exit
EXIT;
```

### Check Data Files
```bash
# View created files
docker exec ketivee-scylladb ls /var/lib/scylla/data/

# View database size
docker exec ketivee-scylladb du -sh /var/lib/scylla/data/
```

## Debugging Commands

### Restart Everything Fresh
```bash
# Stop all containers
docker-compose down

# Remove database volume (WARNING: Deletes data!)
docker volume rm ketivee-scylladb

# Restart
docker-compose up -d

# Wait for ScyllaDB health check
sleep 20

# Restart dev server (in another terminal)
bun run dev
```

### View Logs
```bash
# Application logs
docker-compose logs app -f

# Database logs
docker-compose logs scylladb -f

# Both
docker-compose logs -f
```

### Test API Endpoints Directly
```bash
# Test storage quota
curl "http://localhost:3000/api/storage?userId=demo-user-123"

# Test file list
curl "http://localhost:3000/api/files?userId=demo-user-123"

# Test folder list
curl "http://localhost:3000/api/folders?userId=demo-user-123"

# Test search
curl "http://localhost:3000/api/search?userId=demo-user-123&q=test"
```

## Chrome DevTools Tips

### Simulate Slow Network
1. F12 → Network tab
2. Throttling dropdown → Slow 3G
3. Refresh page
4. Observe loading skeletons

### Simulate Offline
1. F12 → Network tab
2. Check "Offline"
3. Try to load page
4. Verify error handling

### Monitor Memory
1. F12 → Memory tab
2. Take heap snapshot
3. Upload multiple files
4. Take another snapshot
5. Compare memory usage

## Troubleshooting

### "Cannot connect to ScyllaDB"
```bash
# Check if ScyllaDB is running
docker ps | grep scylla

# Restart if not running
docker-compose up -d scylladb

# Check health
docker-compose logs scylladb | grep health
```

### "Port 3000 already in use"
```bash
# Find process using port 3000
lsof -i :3000

# Kill the process
kill -9 <PID>

# Or use different port
PORT=3001 bun run dev
```

### "Database tables don't exist"
```bash
# Tables auto-create on first connection
# If error persists:

# 1. Clear Docker volumes
docker-compose down
docker volume rm ketivee-scylladb

# 2. Restart
docker-compose up -d

# 3. Wait 20 seconds for health check
# 4. Restart dev server
bun run dev
```

### "Files not showing in list"
1. Check browser console for errors (F12)
2. Check network tab for failed API calls
3. Verify database has files: `docker exec ketivee-scylladb cqlsh -e "SELECT * FROM ketivee_drive.files;"`
4. Verify userId matches: `?userId=demo-user-123`

## Performance Baseline

### Expected Metrics
- Page load: **< 2 seconds**
- API calls: **< 500ms**
- GSAP animations: **Smooth 60fps**
- File upload: **~1-2 seconds for 1MB file**
- Search: **Instant (< 100ms)**

### If Slower:
1. Check Docker resource allocation
2. Monitor database queries: `docker-compose logs scylladb`
3. Check browser extensions (disable for testing)
4. Try incognito mode to clear cache

## Success Criteria ✅

### Dashboard Loads Successfully
- [ ] No "Failed to load storage info" error
- [ ] Storage quota displays correctly
- [ ] Quick stat cards show numbers
- [ ] File list renders (empty or with files)

### File Operations Work
- [ ] Can upload files
- [ ] Can rename files
- [ ] Can delete files
- [ ] Storage updates after operations

### UI Looks Good
- [ ] Header is sticky
- [ ] Colors match futuristic theme
- [ ] Animations are smooth
- [ ] No layout issues on desktop
- [ ] Responsive on mobile

### No Console Errors
- [ ] F12 → Console shows no red errors
- [ ] Network tab shows all 200 responses
- [ ] No memory leaks (check in Memory tab)

## Next Steps After Testing

### If All Tests Pass ✅
1. Great! The dashboard is working
2. Commit changes: `git add . && git commit -m "Fixed dashboard errors and improved UI"`
3. Continue with feature implementation

### If Issues Found🔧
1. Check DASHBOARD_IMPROVEMENTS.md for detailed solutions
2. Review error logs in console and Docker
3. Try troubleshooting steps above
4. If still stuck, check API responses and database state

## Support Commands

```bash
# Everything at once - Full fresh start
docker-compose down && \
docker volume rm ketivee-scylladb && \
docker-compose up -d && \
sleep 20 && \
bun run dev

# Just restart services
docker-compose restart

# Stop everything
docker-compose down

# Remove everything (WARNING: Deletes data!)
docker-compose down -v

# Build fresh
bun run build

# Check app version
cat package.json | grep version
```

---

**Status:** Ready for Testing ✅  
**Last Updated:** February 6, 2026  
**Version:** 1.1.0
