import mongoose from 'mongoose';
import { config } from './config.js';
import { createApp } from './app.js';
import { User } from './models/User.js';

async function start() {
  await mongoose.connect(config.MONGODB_URI, { serverSelectionTimeoutMS: 10000 });
  await mongoose.connection.db?.admin().ping();
  await User.init();
  const server = createApp().listen(config.PORT, () => console.log(`MODAVÉ API ready at http://localhost:${config.PORT}`));
  const shutdown = async () => { server.close(); await mongoose.disconnect(); process.exit(0); };
  process.on('SIGINT', shutdown); process.on('SIGTERM', shutdown);
}
start().catch(error => { console.error('Server startup failed:', error?.name || 'UnknownError'); process.exit(1); });
