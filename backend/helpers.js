import jwt from 'jsonwebtoken';

const { JWT_SECRET } = process.env;
if (!JWT_SECRET) throw new Error('Defina JWT_SECRET');

export const SESSION_TTL_SECONDS = 10 * 60 * 60;

export const ck = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: SESSION_TTL_SECONDS * 1000,
};

export const wrap = (f) => (q, r, n) =>
    f(q, r, n).catch((e) => {
        console.error(e.message);
        r.status(500).json({ erro: 'Erro interno' });
    });

export const auth = (...papeis) => (q, r, n) => {
    try {
        q.u = jwt.verify(q.cookies.sessao, JWT_SECRET);
    } catch {
        return r.status(401).json({ erro: 'Não autenticado' });
    }
    if (papeis.length && !papeis.includes(q.u.papel)) {
        return r.status(403).json({ erro: 'Sem permissão' });
    }
    n();
};

export const txt = (v, max) =>
    typeof v === 'string' && v.trim() && v.length <= max ? v.trim() : null;

export const dia = (v) =>
    typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : null;