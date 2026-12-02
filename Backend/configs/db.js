import asu from "mysql2/promise";
import dotenv from "dotenv";


dotenv.config()


const db = asu.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: process.env.DB_PORT,

    waitForConnections: true,
    connectionLimit: 10,
    maxIdle: 5,
    idleTimeout: 25000,
    queueLimit: 0,
    connectTimeout: 10000,
    enableKeepAlive: true,
    keepAliveInitialDelay: 10000
})

const isConnectionClosed = (connection) => {
    const raw = connection?.connection ?? connection;
    return Boolean(raw?._closing || raw?._fatalError || raw?.stream?.destroyed);
};

/**
 * Acquire an open pooled connection, replacing a stale one if needed.
 */
export const getHealthyConnection = async () => {
    const connection = await db.getConnection();

    if (!isConnectionClosed(connection)) {
        try {
            await connection.ping();
            return connection;
        } catch {
            // Stale socket detected; discard and open a fresh connection once.
        }
    }

    connection.destroy();
    return db.getConnection();
};

/**
 * Roll back an active transaction only when the connection is still open.
 */
export const safeRollback = async (connection) => {
    if (!connection || isConnectionClosed(connection)) {
        return;
    }

    try {
        await connection.rollback();
    } catch (rollbackError) {
        console.error("Rollback Error:", rollbackError);
    }
};

/**
 * Release a healthy connection back to the pool, or destroy it if closed.
 */
export const releaseConnection = (connection) => {
    if (!connection) {
        return;
    }

    if (isConnectionClosed(connection)) {
        connection.destroy();
        return;
    }

    connection.release();
};

export default db