import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { repository } from './repository.js';
import { ck, txt, dia } from './helpers.js';

const { JWT_SECRET } = process.env;

export const controller = {
  // --- HEALTH ---
  health(q, r) {
    r.send('ok');
  },

  // --- AUTH ---
  async login(q, r) {
    const { usuario, senha } = q.body || {};
    const u = await repository.buscarUsuarioAtivoPorLogin(String(usuario || '').toLowerCase());
    const ok = await bcrypt.compare(
      String(senha || ''),
      u?.senha_hash || '$2a$12$invalidinvalidinvalidinvalidinvalidinvalidinvalidinvali'
    );
    if (!u || !ok) return r.status(401).json({ erro: 'Usuário ou senha inválidos' });

    const token = jwt.sign({ id: u.id, papel: u.papel, nome: u.nome }, JWT_SECRET, {
      expiresIn: '12h',
    });
    r.cookie('sessao', token, ck).json({ nome: u.nome, papel: u.papel });
  },

  logout(q, r) {
    r.clearCookie('sessao', ck).json({ ok: true });
  },

  me(q, r) {
    r.json({ nome: q.u.nome, papel: q.u.papel });
  },

  // --- PEDIDOS ---
  async listarPedidos(q, r) {
    const apenasPendentes = q.u.papel === 'producao';
    const pedidos = await repository.listarPedidos(apenasPendentes);
    r.json(pedidos);
  },

  async criarPedido(q, r) {
    const b = q.body || {};
    const qt = Number(b.quantidade);
    if (!txt(b.modelo, 120) || !txt(b.tecido, 120) || !Number.isInteger(qt) || qt < 1 || qt > 10000) {
      return r.status(400).json({ erro: 'Dados inválidos' });
    }

    const pedido = await repository.criarPedido({
      modelo: txt(b.modelo, 120),
      tecido: txt(b.tecido, 120),
      quantidade: qt,
      dataPedido: dia(b.data_pedido),
      previsaoEntrega: dia(b.previsao_entrega),
      observacoes: txt(b.observacoes || '', 500),
      criadoPor: q.u.id,
    });
    r.status(201).json(pedido);
  },

  async atualizarPedido(q, r) {
    const id = Number(q.params.id) || 0;
    const b = q.body || {};
    const qt = Number(b.quantidade);
    if (!txt(b.modelo, 120) || !txt(b.tecido, 120) || !Number.isInteger(qt) || qt < 1 || qt > 10000) {
      return r.status(400).json({ erro: 'Dados inválidos' });
    }

    const atualizado = await repository.atualizarPedido(id, {
      modelo: txt(b.modelo, 120),
      tecido: txt(b.tecido, 120),
      quantidade: qt,
      dataPedido: dia(b.data_pedido),
      previsaoEntrega: dia(b.previsao_entrega),
      observacoes: txt(b.observacoes || '', 500),
    });
    atualizado ? r.json({ ok: true }) : r.status(404).json({ erro: 'Pedido não encontrado' });
  },

  async deletarPedido(q, r) {
    const id = Number(q.params.id) || 0;
    const deletado = await repository.deletarPedido(id);
    deletado ? r.json({ ok: true }) : r.status(404).json({ erro: 'Pedido não encontrado' });
  },

  async concluirPedido(q, r) {
    const id = Number(q.params.id) || 0;
    const concluido = await repository.concluirPedido(id, q.u.id);
    concluido
      ? r.json({ ok: true })
      : r.status(404).json({ erro: 'Pedido não encontrado ou já concluído' });
  },

  // --- USUÁRIOS ---
  async listarUsuarios(q, r) {
    const usuarios = await repository.listarUsuarios();
    r.json(usuarios);
  },

  async criarUsuario(q, r) {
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
      await repository.criarUsuario({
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

  async desativarUsuario(q, r) {
    await repository.desativarUsuario(q.params.id, q.u.id);
    r.json({ ok: true });
  },
};