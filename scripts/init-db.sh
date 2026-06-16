#!/bin/bash

# Ketivee Drive Database Initialization Script

echo "🚀 Starting Ketivee Drive Database Setup..."

# Check if ScyllaDB is running
echo "Checking ScyllaDB connection..."
HOST=${SCYLLADB_HOSTS:-localhost:9042}
if ! nc -z "${HOST%:*}" "${HOST#*:}" 2>/dev/null; then
  echo "⚠️  ScyllaDB not reachable at $HOST"
  echo "Make sure ScyllaDB is running and accessible"
  exit 1
fi

echo "✅ ScyllaDB is reachable"

# Create keyspace and tables
echo "Creating keyspace and tables..."

# Read the SQL from schema.ts via Node
node -e "
const { initializeSchema } = require('./lib/db/schema.ts');
initializeSchema().then(() => {
  console.log('✅ Database schema initialized successfully');
  process.exit(0);
}).catch(err => {
  console.error('❌ Failed to initialize schema:', err);
  process.exit(1);
});
"

if [ $? -eq 0 ]; then
  echo ""
  echo "🎉 Database setup complete!"
  echo ""
  echo "Next steps:"
  echo "1. Create a .env.local file (copy from .env.local.example)"
  echo "2. Run: bun run dev"
  echo "3. Open http://localhost:3000 in your browser"
else
  echo "❌ Database initialization failed"
  exit 1
fi
