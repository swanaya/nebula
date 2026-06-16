import { initializeSchema } from '@/lib/db/schema';

async function main() {
  try {
    console.log('🚀 Initializing Ketivee Drive database schema...');
    await initializeSchema();
    console.log('✅ Database schema initialized successfully');
    process.exit(0);
  } catch (error) {
    console.error('❌ Failed to initialize database:', error);
    process.exit(1);
  }
}

main();
