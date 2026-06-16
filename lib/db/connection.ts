import { Client } from 'cassandra-driver';

let client: Client | null = null;

export async function getDbConnection(): Promise<Client> {
  if (client) {
    return client;
  }

  client = new Client({
    contactPoints: process.env.SCYLLADB_HOSTS?.split(',') || ['localhost'],
    localDataCenter: process.env.SCYLLADB_LOCAL_DC || 'datacenter1',
    keyspace: process.env.SCYLLADB_KEYSPACE || 'ketivee_drive',
    credentials: process.env.SCYLLADB_USER && process.env.SCYLLADB_PASSWORD ? {
      username: process.env.SCYLLADB_USER,
      password: process.env.SCYLLADB_PASSWORD,
    } : undefined,
  });

  await client.connect();
  console.log('Connected to ScyllaDB');
  
  return client;
}

export async function disconnectDb(): Promise<void> {
  if (client) {
    await client.shutdown();
    client = null;
    console.log('Disconnected from ScyllaDB');
  }
}

export async function executeQuery(query: string, params: any[] = []): Promise<any> {
  const connection = await getDbConnection();
  return connection.execute(query, params, { prepare: true });
}
