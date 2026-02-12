const mysql = require('mysql2/promise');
const env = require('./env');

let pool;

const createPool = () => {
    pool = mysql.createPool({
        host: env.DB_HOST,
        port: env.DB_PORT,
        user: env.DB_USER,
        password: env.DB_PASSWORD,
        database: env.DB_NAME,
        waitForConnections: true,
        connectionLimit: 20,
        queueLimit: 0,
        enableKeepAlive: true,
        keepAliveInitialDelay: 10000,
        timezone: '+00:00'
    });
    return pool;
};

const getPool = () => {
    if (!pool) createPool();
    return pool;
};

const connectDatabase = async () => {
    const p = getPool();
    const conn = await p.getConnection();
    conn.release();
    return p;
};

module.exports = { getPool, connectDatabase };
