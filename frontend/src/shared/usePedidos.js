import { useState, useEffect, useCallback } from 'react';
import { api } from './api';

export function usePedidos(sair) {
    const [lista, setLista] = useState([]);

    const load = useCallback(async () => {
        try {
            const dados = await api('/pedidos');
            setLista(Array.isArray(dados) ? dados : []);
        } catch (x) {
            if ((x.status === 401 || x.status === 403) && sair) {
                sair();
            }
        }
    }, [sair]);

    useEffect(() => {
        load();
    }, [load]);

    return [lista, load, setLista];
}

export function useConcluirPedido(aoConcluir) {
    const [pedido, setPedido] = useState(null); // aguardando confirmação
    const [loading, setLoading] = useState(false);
    const [erro, setErro] = useState('');

    const confirmar = async () => {
        setErro('');
        setLoading(true);
        try {
            await api(`/pedidos/${pedido.id}/concluir`, { method: 'POST' });
            aoConcluir();
        } catch (x) {
            setErro(x.message);
        } finally {
            setLoading(false);
            setPedido(null);
        }
    };

    return { pedido, loading, erro, pedir: setPedido, cancelar: () => setPedido(null), confirmar };
}