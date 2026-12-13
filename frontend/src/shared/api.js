export async function api(path, { body, headers, ...options } = {}) {
    const res = await fetch(`/api${path}`, {
        credentials: 'include',
        headers: { 'Content-Type': 'application/json', ...headers },
        ...options,
        body: body ? JSON.stringify(body) : undefined,
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
        const error = new Error(data.erro || `Erro ${res.status}`);
        error.status = res.status;
        throw error;
    }

    return data;
}