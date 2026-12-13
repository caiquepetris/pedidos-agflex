import { useState } from 'react';
import { api } from '../../shared/api';
import { usePedidos } from '../../shared/usePedidos';
import { fmt, atrasado } from '../../shared/date';
import './Producao.css';

export function Producao({ sair }) {
    const [l, load] = usePedidos(sair);
    const [erro, setErro] = useState('');

    const ok = async (id) => {
        if (!confirm('Concluir este pedido?')) return;
        setErro('');
        try {
            await api(`/pedidos/${id}/concluir`, { method: 'POST' });
            load();
        } catch (x) {
            setErro(x.message);
        }
    };

    return (
        <main>
            {erro && <p className="erro">{erro}</p>}
            {!l.length && <p>Nenhum pedido pendente.</p>}
            {l.map((p) => (
                <div className="card" key={p.id}>
                    <h3>
                        Pedido #{p.id} · {p.quantidade}x {p.modelo}
                    </h3>
                    <p>
                        Tecido: <b>{p.tecido}</b>
                    </p>
                    <p>
                        Pedido em {fmt(p.data_pedido)} · Entrega:{' '}
                        <b className={atrasado(p) ? 'atraso' : ''}>
                            {fmt(p.previsao_entrega)}
                        </b>
                    </p>
                    {p.observacoes && <p>Obs.: {p.observacoes}</p>}
                    <button onClick={() => ok(p.id)}>Concluir Pedido</button>
                </div>
            ))}
        </main>
    );
}