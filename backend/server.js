require('dotenv').config();
const app = require('./src/app');
const { connectDatabase } = require('./src/config/database');
const env = require('./src/config/env');

const startServer = async () => {
  try {
    await connectDatabase();
    console.log('[DB] MySQL connected successfully');

    app.listen(env.PORT, () => {
      console.log(`[SERVER] Clinixa backend running on port ${env.PORT} (${env.NODE_ENV})`);
    });
  } catch (error) {
    console.error('[SERVER] Failed to start:', error.message);
    process.exit(1);
  }
};

startServer();
