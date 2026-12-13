import { db } from './db.js';

export const repository = {
  // --- USUÁRIOS / AUTH ---
  async buscarUsuarioAtivoPorLogin(usuario) {
    const { rows } = await db.query(
      'select * from usuarios where usuario=$1 and ativo',
      [usuario]
    );
    return rows[0] || null;
  },

  async listarUsuarios() {
    const { rows } = await db.query(
      'select id,usuario,nome,papel,ativo from usuarios order by usuario'
    );
    return rows;
  },

  async criarUsuario({ usuario, senhaHash, papel, nome }) {
    await db.query(
      'insert into usuarios(usuario,senha_hash,papel,nome) values($1,$2,$3,$4)',
      [usuario, senhaHash, papel, nome]
    );
  },

  async desativarUsuario(id, adminId) {
    await db.query(
      'update usuarios set ativo=false where id=$1 and id<>$2',
      [id, adminId]
    );
  },

  // --- PEDIDOS ---
  async listarPedidos(apenasPendentes = false) {
    const w = apenasPendentes ? "where status='pendente'" : '';
    const { rows } = await db.query(
      `select id,modelo,tecido,quantidade,data_pedido,previsao_entrega,observacoes,status,concluido_em
       from pedidos ${w}
       order by previsao_entrega nulls last, id`
    );
    return rows;
  },

  async criarPedido({ modelo, tecido, quantidade, dataPedido, previsaoEntrega, observacoes, criadoPor }) {
    const { rows } = await db.query(
      'insert into pedidos(modelo,tecido,quantidade,data_pedido,previsao_entrega,observacoes,criado_por) values($1,$2,$3,coalesce($4::date,current_date),$5,$6,$7) returning id',
      [modelo, tecido, quantidade, dataPedido, previsaoEntrega, observacoes, criadoPor]
    );
    return rows[0];
  },

  async atualizarPedido(id, { modelo, tecido, quantidade, dataPedido, previsaoEntrega, observacoes }) {
    const { rowCount } = await db.query(
      'update pedidos set modelo=$1,tecido=$2,quantidade=$3,data_pedido=coalesce($4::date,data_pedido),previsao_entrega=$5,observacoes=$6 where id=$7',
      [modelo, tecido, quantidade, dataPedido, previsaoEntrega, observacoes, id]
    );
    return rowCount > 0;
  },

  async deletarPedido(id) {
    const { rowCount } = await db.query('delete from pedidos where id=$1', [id]);
    return rowCount > 0;
  },

  async concluirPedido(id, concluidoPor) {
    const { rowCount } = await db.query(
      "update pedidos set status='concluido',concluido_por=$2,concluido_em=now() where id=$1 and status='pendente'",
      [id, concluidoPor]
    );
    return rowCount > 0;
  },
};