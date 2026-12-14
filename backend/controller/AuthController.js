import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { userRepository } from '../repository/UserRepository.js';
import { ck, SESSION_TTL_SECONDS } from '../helpers.js';

const { JWT_SECRET } = process.env;

export const authController = {
  async login(q, r) {
    const { usuario, senha } = q.body || {};
    const u = await userRepository.buscarAtivoPorLogin(String(usuario || '').toLowerCase());
    const ok = await bcrypt.compare(
      String(senha || ''),
      u?.senha_hash || '$2a$12$invalidinvalidinvalidinvalidinvalidinvalidinvalidinvali'
    );
    if (!u || !ok) return r.status(401).json({ erro: 'Usuário ou senha inválidos' });

    const token = jwt.sign({ id: u.id, papel: u.papel, nome: u.nome }, JWT_SECRET, {
      expiresIn: SESSION_TTL_SECONDS,
    });
    r.cookie('sessao', token, ck).json({ nome: u.nome, papel: u.papel });
  },

  logout(q, r) {
    r.clearCookie('sessao', ck).json({ ok: true });
  },

  me(q, r) {
    r.json({ nome: q.u.nome, papel: q.u.papel });
  },
};