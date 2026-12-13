import { useEffect, useState, useCallback } from 'react';
import { api } from './api';

export function usePedidos(sair) {
    const [l, setL] = useState([]);
    const load = useCallback(
        () => api('/pedidos').then(setL).catch((x) => x.status === 401 && sair()),
        [sair]
    );

    useEffect(() => {
        load();
        const t = setInterval(load, 20000);
        return () => clearInterval(t);
    }, [load]);

    return [l, load];
}