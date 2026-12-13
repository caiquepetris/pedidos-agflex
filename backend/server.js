import express from 'express'; import helmet from 'helmet'; import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit'; import bcrypt from 'bcryptjs'; import jwt from 'jsonwebtoken'; import pg from 'pg';
const { DATABASE_URL, JWT_SECRET, PORT = 3000 } = process.env;
if (!DATABASE_URL || !JWT_SECRET) throw new Error('Defina DATABASE_URL e JWT_SECRET');
const db = new pg.Pool({ connectionString: DATABASE_URL, ssl: { rejectUnauthorized: false }, max: 5 });
const app = express(); app.set('trust proxy', 1);
app.use(helmet(), express.json({ limit: '20kb' }), cookieParser());
const ck = { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', maxAge: 12 * 3600e3 };
const wrap = f => (q, r, n) => f(q, r, n).catch(e => { console.error(e.message); r.status(500).json({ erro: 'Erro interno' }); });
const auth = (...papeis) => (q, r, n) => {
  try { q.u = jwt.verify(q.cookies.sessao, JWT_SECRET); } catch { return r.status(401).json({ erro: 'Não autenticado' }); }
  if (papeis.length && !papeis.includes(q.u.papel)) return r.status(403).json({ erro: 'Sem permissão' }); n();
};
const txt = (v, max) => typeof v === 'string' && v.trim() && v.length <= max ? v.trim() : null;
const dia = v => (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : null);

app.get('/health', (q, r) => r.send('ok'));
app.post('/auth/login', rateLimit({ windowMs: 15 * 60e3, limit: 10 }), wrap(async (q, r) => {
  const { usuario, senha } = q.body || {};
  const { rows: [u] } = await db.query('select * from usuarios where usuario=$1 and ativo', [String(usuario || '').toLowerCase()]);
  const ok = await bcrypt.compare(String(senha || ''), u?.senha_hash || '$2a$12$invalidinvalidinvalidinvalidinvalidinvalidinvalidinvali');
  if (!u || !ok) return r.status(401).json({ erro: 'Usuário ou senha inválidos' });
  r.cookie('sessao', jwt.sign({ id: u.id, papel: u.papel, nome: u.nome }, JWT_SECRET, { expiresIn: '12h' }), ck).json({ nome: u.nome, papel: u.papel });
}));
app.post('/auth/logout', (q, r) => r.clearCookie('sessao', ck).json({ ok: true }));
app.get('/auth/me', auth(), (q, r) => r.json({ nome: q.u.nome, papel: q.u.papel }));

app.get('/pedidos', auth(), wrap(async (q, r) => {
  const w = q.u.papel === 'producao' ? "where status='pendente'" : '';
  r.json((await db.query(`select id,modelo,tecido,quantidade,data_pedido,previsao_entrega,observacoes,status,concluido_em from pedidos ${w} order by previsao_entrega nulls last, id`)).rows);
}));
app.post('/pedidos', auth('staff'), wrap(async (q, r) => {
  const b = q.body || {}, qt = Number(b.quantidade);
  if (!txt(b.modelo, 120) || !txt(b.tecido, 120) || !Number.isInteger(qt) || qt < 1 || qt > 10000) return r.status(400).json({ erro: 'Dados inválidos' });
  const { rows: [p] } = await db.query('insert into pedidos(modelo,tecido,quantidade,data_pedido,previsao_entrega,observacoes,criado_por) values($1,$2,$3,coalesce($4::date,current_date),$5,$6,$7) returning id',
    [txt(b.modelo, 120), txt(b.tecido, 120), qt, dia(b.data_pedido), dia(b.previsao_entrega), txt(b.observacoes || '', 500), q.u.id]);
  r.status(201).json(p);
}));
app.post('/pedidos/:id/concluir', auth('producao', 'staff'), wrap(async (q, r) => {
  const { rowCount } = await db.query("update pedidos set status='concluido',concluido_por=$2,concluido_em=now() where id=$1 and status='pendente'", [Number(q.params.id) || 0, q.u.id]);
  rowCount ? r.json({ ok: true }) : r.status(404).json({ erro: 'Pedido não encontrado ou já concluído' });
}));
app.get('/usuarios', auth('staff'), wrap(async (q, r) => r.json((await db.query('select id,usuario,nome,papel,ativo from usuarios order by usuario')).rows)));
app.post('/usuarios', auth('staff'), wrap(async (q, r) => {
  const { usuario, senha, nome, papel } = q.body || {};
  if (!txt(usuario, 40) || typeof senha !== 'string' || senha.length < 8 || !['staff', 'producao'].includes(papel)) return r.status(400).json({ erro: 'Dados inválidos (senha com 8+ caracteres)' });
  try { await db.query('insert into usuarios(usuario,senha_hash,papel,nome) values($1,$2,$3,$4)', [usuario.toLowerCase().trim(), await bcrypt.hash(senha, 12), papel, txt(nome, 80) || usuario]); }
  catch (e) { if (e.code === '23505') return r.status(409).json({ erro: 'Usuário já existe' }); throw e; }
  r.status(201).json({ ok: true });
}));
app.patch('/usuarios/:id/desativar', auth('staff'), wrap(async (q, r) => { await db.query('update usuarios set ativo=false where id=$1 and id<>$2', [q.params.id, q.u.id]); r.json({ ok: true }); }));
app.listen(PORT, () => console.log('API na porta', PORT));
