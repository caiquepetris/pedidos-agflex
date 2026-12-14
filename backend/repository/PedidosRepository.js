import { db } from '../db.js';

export const pedidosRepository = {
  async listar(apenasPendentes = false) {
    const w = apenasPendentes ? "where status='pendente'" : '';
    const { rows } = await db.query(
      `select id,id_pedido,base,aro,prolongador,plastificacao,modelo,tecido,quantidade,data_pedido,previsao_entrega,observacoes,status,concluido_em
       from pedidos ${w}
       order by previsao_entrega nulls last, id`
    );
    return rows;
  },

  async criar({ idPedido, base, aro, prolongador, plastificacao, modelo, tecido, quantidade, dataPedido, previsaoEntrega, observacoes, criadoPor }) {
    const { rows } = await db.query(
      'insert into pedidos(id_pedido,base,aro,prolongador,plastificacao,modelo,tecido,quantidade,data_pedido,previsao_entrega,observacoes,criado_por) values($1,$2,$3,$4,$5,$6,$7,$8,coalesce($9::timestamp,current_timestamp),$10,$11,$12) returning id',
      [idPedido, base, aro, prolongador, plastificacao, modelo, tecido, quantidade, dataPedido, previsaoEntrega, observacoes, criadoPor]
    );
    return rows[0];
  },

  async atualizar(id, { idPedido, base, aro, prolongador, plastificacao, modelo, tecido, quantidade, dataPedido, previsaoEntrega, observacoes }) {
    const { rowCount } = await db.query(
      'update pedidos set id_pedido=$1,base=$2,aro=$3,prolongador=$4,plastificacao=$5,modelo=$6,tecido=$7,quantidade=$8,data_pedido=coalesce($9::timestamp,data_pedido),previsao_entrega=$10,observacoes=$11 where id=$12',
      [idPedido, base, aro, prolongador, plastificacao, modelo, tecido, quantidade, dataPedido, previsaoEntrega, observacoes, id]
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