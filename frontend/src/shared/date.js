const TZ = 'America/Sao_Paulo';

// Data e hora local para preencher inputs datetime-local.
export const agoraLocal = () => {
    const d = new Date();
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(0, 16);
};

// 'YYYY-MM-DD' de hoje no horário de São Paulo
export const hoje = () => new Date().toLocaleDateString('en-CA', { timeZone: TZ });

// '2026-12-13' ou '2026-12-13T00:00:00.000Z' -> '13/12/2026' (sem usar Date, sem erro de fuso)
export const fmt = (d) => (d ? d.slice(0, 10).split('-').reverse().join('/') : '-');

export const atrasado = (p) =>
    p.status === 'pendente' &&
    !!p.previsao_entrega &&
    p.previsao_entrega.slice(0, 10) < hoje();

// Data e hora no formato brasileiro, sem conversão de fuso.
export const fmtDataHora = (d) => {
    if (!d) return '-';
    const valor = String(d).replace(' ', 'T');
    const data = fmt(valor);
    const hora = valor.slice(11, 16);
    return hora ? `${data} às ${hora}` : data;
};
