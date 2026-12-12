import mongoose from 'mongoose';
import env from './env.js';

let memoryServer = null;

export async function connectDatabase(customUri) {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  const uri = customUri === 'memory' ? '' : (customUri ?? env.mongodbUri);

  if (!uri) {
    if (env.nodeEnv === 'production' || process.env.VERCEL) {
      throw new Error('MONGODB_URI environment variable is required in production/Vercel.');
    }
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create();
    const memUri = memoryServer.getUri();
    await mongoose.connect(memUri);
    console.log('[DB] Connected to local in-memory MongoDB (no MONGODB_URI configured).');
    return mongoose.connection;
  }

  await mongoose.connect(uri, {
    autoIndex: true,
  });
  console.log('[DB] Connected to MongoDB.');
  return mongoose.connection;
}

export async function disconnectDatabase() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}
