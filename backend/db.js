import pg from 'pg';

const { DATABASE_URL, DATABASE_SSL_CA } = process.env;
if (!DATABASE_URL) throw new Error('Defina DATABASE_URL');

// SSL parameters in the URL can override the explicit pg SSL configuration.
const connectionUrl = new URL(DATABASE_URL);
for (const key of ['sslmode', 'sslcert', 'sslkey', 'sslrootcert', 'ssl']) {
    connectionUrl.searchParams.delete(key);
}

export const db = new pg.Pool({
    connectionString: connectionUrl.toString(),
    ssl: {
        rejectUnauthorized: true,
        ...(DATABASE_SSL_CA
            ? { ca: DATABASE_SSL_CA.replace(/\\n/g, '\n') }
            : {}),
    },
    max: 5,
});