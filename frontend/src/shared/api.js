export const api = async (p, o = {}) => {
    const r = await fetch('/api' + p, {
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        ...o,
        body: o.body && JSON.stringify(o.body),
    });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) {
        throw Object.assign(new Error(d.erro || 'Erro'), { status: r.status });
    }
    return d;
};