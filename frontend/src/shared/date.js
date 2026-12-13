export const fmt = (d) =>
    d ? new Date(d).toLocaleDateString('pt-BR', { timeZone: 'UTC' }) : '-';

export const hoje = () => new Date().toISOString().slice(0, 10);

export const atrasado = (p) =>
    p.status === 'pendente' &&
    p.previsao_entrega &&
    p.previsao_entrega.slice(0, 10) < hoje();