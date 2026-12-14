import { db } from '../db.js';

export const pedidosRepository = {
  async listar(apenasPendentes = false) {
    const w = apenasPendentes ? "where status='pendente'" : '';
    const { rows } = await db.query(
      `select id,id_pedido,base,modelo,tecido,quantidade,data_pedido,previsao_entrega,observacoes,status,concluido_em
       from pedidos ${w}
       order by previsao_entrega nulls last, id`
    );
    return rows;
  },

  async criar({ idPedido, base, modelo, tecido, quantidade, dataPedido, previsaoEntrega, observacoes, criadoPor }) {
    const { rows } = await db.query(
      'insert into pedidos(id_pedido,base,modelo,tecido,quantidade,data_pedido,previsao_entrega,observacoes,criado_por) values($1,$2,$3,$4,$5,coalesce($6::timestamp,current_timestamp),$7,$8,$9) returning id',
      [idPedido, base, modelo, tecido, quantidade, dataPedido, previsaoEntrega, observacoes, criadoPor]
    );
    return rows[0];
  },

  async atualizar(id, { idPedido, base, modelo, tecido, quantidade, dataPedido, previsaoEntrega, observacoes }) {
    const { rowCount } = await db.query(
      'update pedidos set id_pedido=$1,base=$2,modelo=$3,tecido=$4,quantidade=$5,data_pedido=coalesce($6::timestamp,data_pedido),previsao_entrega=$7,observacoes=$8 where id=$9',
      [idPedido, base, modelo, tecido, quantidade, dataPedido, previsaoEntrega, observacoes, id]
    );
    return rowCount > 0;
  },

  async deletar(id) {
    const { rowCount } = await db.query('delete from pedidos where id=$1', [id]);
    return rowCount > 0;
  },

  async concluir(id, concluidoPor) {
    const { rowCount } = await db.query(
      "update pedidos set status='concluido',concluido_por=$2,concluido_em=now() where id=$1 and status='pendente'",
      [id, concluidoPor]
    );
    return rowCount > 0;
  },
};