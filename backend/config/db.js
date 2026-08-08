import dns from 'node:dns';
import mongoose from 'mongoose';

// Node resolves DNS through its own c-ares library, separate from the OS
// resolver — some routers/ISPs block its SRV queries even when the OS
// (and tools like MongoDB Compass) resolve the same hostname fine.
// Pointing Node explicitly at a public resolver works around that.
dns.setServers(['8.8.8.8', '1.1.1.1']);

export async function connectDatabase() {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/lexica';
  await mongoose.connect(uri);
  console.log('MongoDB connected');
}
