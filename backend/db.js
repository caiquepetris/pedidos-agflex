import pg from 'pg';

const { DATABASE_URL, DATABASE_SSL_CA } = process.env;
if (!DATABASE_URL) throw new Error('Defina DATABASE_URL');

export const db = new pg.Pool({
    connectionString: DATABASE_URL,
    ssl: {
        rejectUnauthorized: true,
        ...(DATABASE_SSL_CA
            ? { ca: DATABASE_SSL_CA.replace(/\\n/g, '\n') }
            : {}),
    },
    max: 5,
});