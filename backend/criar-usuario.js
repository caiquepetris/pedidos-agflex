// uso: node criar-usuario.js <usuario> <senha> <staff|producao> [nome]
import bcrypt from 'bcryptjs'; import pg from 'pg';
const [u, s, p, n] = process.argv.slice(2);
if (!u || !s || s.length < 8 || !['staff', 'producao'].includes(p)) { console.log('uso: node criar-usuario.js usuario senha(8+) staff|producao [nome]'); process.exit(1) }
const db = new pg.Pool({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } });
await db.query('insert into usuarios(usuario,senha_hash,papel,nome) values($1,$2,$3,$4)', [u.toLowerCase(), await bcrypt.hash(s, 12), p, n || u]);
console.log('criado:', u, p); await db.end();
