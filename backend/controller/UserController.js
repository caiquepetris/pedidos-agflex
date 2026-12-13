import bcrypt from 'bcryptjs';
import { userRepository } from '../repository/UserRepository.js';
import { txt } from '../helpers.js';

export const userController = {
  async listar(q, r) {
    r.json(await userRepository.listar());
  },

  async criar(q, r) {
    const { usuario, senha, nome, papel } = q.body || {};
    if (
      !txt(usuario, 40) ||
      typeof senha !== 'string' ||
      senha.length < 8 ||
      !['staff', 'producao'].includes(papel)
    ) {
      return r.status(400).json({ erro: 'Dados inválidos (senha com 8+ caracteres)' });
    }

    try {
      await userRepository.criar({
        usuario: usuario.toLowerCase().trim(),
        senhaHash: await bcrypt.hash(senha, 12),
        papel,
        nome: txt(nome, 80) || usuario,
      });
    } catch (e) {
      if (e.code === '23505') return r.status(409).json({ erro: 'Usuário já existe' });
      throw e;
    }
    r.status(201).json({ ok: true });
  },

  async desativar(q, r) {
    await userRepository.desativar(q.params.id, q.u.id);
    r.json({ ok: true });
  },
};