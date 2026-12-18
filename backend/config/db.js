import mongoose from 'mongoose';

// One connection attempt per serverless instance. The driver manages the pool
// after a successful connection. Only a failed attempt or a close needs a new one.
let connection;
mongoose.connection.on('close', () => { connection = undefined; });

export default async function connectDB() {
  if (connection) return connection;

  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) throw new Error('Missing MONGODB_URI', { cause: 'missing-uri' });

  connection = mongoose.connect(uri, {
    serverSelectionTimeoutMS: 8000,
    connectTimeoutMS: 8000,
    socketTimeoutMS: 45000,
  }).catch(error => {
    connection = undefined;
    throw error;
  });
  return connection;
}

// Driver messages may include credentials or hostnames. Log only fixed labels.
function connectionIssue(error) {
  if (error.cause === 'missing-uri') return 'MONGODB_URI is missing';
  if (error.name === 'MongoParseError' || error.name === 'MongoInvalidArgumentError') return 'invalid MONGODB_URI';
  if ([18, 8000].includes(error.code) || /authentication failed|bad auth/i.test(error.message)) return 'authentication failed';
  if (['ENOTFOUND', 'EAI_AGAIN', 'ENODATA'].includes(error.code)) return 'DNS lookup failed';
  if (error.name === 'MongooseServerSelectionError' || error.name === 'MongoServerSelectionError') return 'server selection failed';
  return 'connection failed';
}

export async function databaseReady(req, res) {
  try {
    await req.app.locals.connectDB();
    return true;
  } catch (error) {
    console.error('[MongoDB]', connectionIssue(error));
    res.status(503).json({ code: 'DATABASE_UNAVAILABLE', message: 'Service temporarily unavailable. Please try again shortly.' });
    return false;
  }
}

export async function requireDatabase(req, res, next) {
  if (await databaseReady(req, res)) next();
}
