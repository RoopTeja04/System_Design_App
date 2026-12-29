const { createClient } = require('redis');

const hasRedisConfig = Boolean(process.env.Redis_Host && process.env.Redis_Port);
let client = null;

if (hasRedisConfig) {
    client = createClient({
        username: process.env.Redis_Username || undefined,
        password: process.env.Redis_Password || undefined,
        socket: {
            host: process.env.Redis_Host,
            port: Number(process.env.Redis_Port),
            tls: process.env.Redis_TLS === 'true',
            reconnectStrategy: (retries) => Math.min(retries * 500, 5000),
        },
    });

    client.on('error', () => {
        // Redis is an optional cache; the services continue using MongoDB.
    });
    client.connect().catch(() => {});
}

const cache = {
    async get(key) {
        if (!client?.isReady) return null;
        try {
            return await client.get(key);
        } catch {
            return null;
        }
    },
    async setEx(key, seconds, value) {
        if (!client?.isReady) return null;
        try {
            return await client.setEx(key, seconds, value);
        } catch {
            return null;
        }
    },
};

module.exports = cache;
