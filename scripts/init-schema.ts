import { initializeSchema } from '../lib/db/schema';

async function main() {
  try {
    console.log('Initializing Nebula database schema...');
    await initializeSchema();
    console.log('Schema initialized successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Failed to initialize schema:', error);
    process.exit(1);
  }
}

main();
