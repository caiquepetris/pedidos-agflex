import { pedidosRepository } from '../repository/PedidosRepository.js';
import { txt, dia } from '../helpers.js';

const dataHora = (v) =>
  typeof v === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(v) ? v : null;

// Valida e normaliza o body (antes estava duplicado em criar e atualizar)
function lerPedido(b = {}) {
  const quantidade = Number(b.quantidade);
  const idPedido = txt(b.id_pedido, 80);
  const base = txt(b.base, 120);
  const aro = txt(b.aro || '', 120);
  const prolongador = txt(b.prolongador || '', 120);
  const plastificacao = b.plastificacao === true || b.plastificacao === 'true';
  const modelo = txt(b.modelo, 120);
  const tecido = txt(b.tecido, 120);

  if (!idPedido || !base || !modelo || !tecido || !Number.isInteger(quantidade) || quantidade < 1 || quantidade > 10000) {
    return null;
  }

  return {
    idPedido,
    base,
    aro,
    prolongador,
    plastificacao,
    modelo,
    tecido,
    quantidade,
    dataPedido: dataHora(b.data_pedido),
    previsaoEntrega: dia(b.previsao_entrega),
    observacoes: txt(b.observacoes || '', 500),
  };
}

export const pedidosController = {
  async listar(q, r) {
    const apenasPendentes = q.u.papel === 'producao';
    r.json(await pedidosRepository.listar(apenasPendentes));
  },

  async criar(q, r) {
    const dados = lerPedido(q.body);
    if (!dados) return r.status(400).json({ erro: 'Dados inválidos' });

    const pedido = await pedidosRepository.criar({ ...dados, criadoPor: q.u.id });
    r.status(201).json(pedido);
  },

  async atualizar(q, r) {
    const id = Number(q.params.id) || 0;
    const dados = lerPedido(q.body);
    if (!dados) return r.status(400).json({ erro: 'Dados inválidos' });

    const atualizado = await pedidosRepository.atualizar(id, dados);
    atualizado ? r.json({ ok: true }) : r.status(404).json({ erro: 'Pedido não encontrado' });
  },

  async deletar(q, r) {
    const id = Number(q.params.id) || 0;
    const deletado = await pedidosRepository.deletar(id);
    deletado ? r.json({ ok: true }) : r.status(404).json({ erro: 'Pedido não encontrado' });
  },

  async concluir(q, r) {
    const id = Number(q.params.id) || 0;
    const concluido = await pedidosRepository.concluir(id, q.u.id);
    concluido
      ? r.json({ ok: true })
      : r.status(404).json({ erro: 'Pedido não encontrado ou já concluído' });
  },
};