import { useState } from 'react';
import { usePedidos } from '../../shared/usePedidos';
import { filtrarProducao, contarProducao } from '../../shared/pedidos';
import { useConcluirPedido } from '../../shared/usePedidos';
import { OrdemCard } from './OrdemCard';
import { ConfirmarModal } from './ConfirmarModal';
import logo from '../../icons/logo.png';
import './Producao.css';

const KPIS = [
    { chave: 'todos', rotulo: 'Na Fila', classe: '' },
    { chave: 'atrasados', rotulo: 'Atrasados', classe: 'kpi-alert' },
    { chave: 'prazo', rotulo: 'No Prazo', classe: 'kpi-ok' },
];

export function Producao({ sair }) {
    const [lista, load] = usePedidos(sair);
    const [filtro, setFiltro] = useState('todos');
    const concluir = useConcluirPedido(load);
    const contagem = contarProducao(lista);
    const visiveis = filtrarProducao(lista, filtro);

    return (
        <div className="prod-layout">
            <header className="prod-topbar">
                <div className="topbar-left">
                    <img src={logo} alt="Agflex Móveis" className="prod-logo" />
                    <span className="prod-badge">Produção</span>
                </div>
                <div className="topbar-right">
                    <button type="button" className="btn-refresh" onClick={load}>↻ Atualizar</button>
                    <button type="button" className="btn-refresh" onClick={sair}>Sair</button>
                </div>
            </header>

            <main className="prod-container">
                <section className="prod-hero">
                    <div><h1>Fila de Produção</h1><p>Ordens pendentes para montagem e acabamento.</p></div>
                    <div className="prod-kpis">
                        {KPIS.map(({ chave, rotulo, classe }) => (
                            <button key={chave} type="button"
                                    className={`prod-kpi ${classe} ${filtro === chave ? 'active' : ''}`}
                                    onClick={() => setFiltro(chave)}>
                                <span>{rotulo}</span><strong>{contagem[chave]}</strong>
                            </button>
                        ))}
                    </div>
                </section>

                {concluir.erro && <div className="prod-erro" role="alert">{concluir.erro}</div>}

                {visiveis.length === 0 ? (
                    <div className="prod-empty">
                        <div className="empty-icon">✓</div>
                        <h2>Tudo em dia por aqui!</h2>
                        <p>{lista.length === 0 ? 'Nenhum pedido pendente na fila de produção no momento.' : 'Nenhum pedido encontrado neste filtro.'}</p>
                    </div>
                ) : (
                    <div className="prod-grid">
                        {visiveis.map((p, i) => <OrdemCard key={p.id} pedido={p} indice={i} onConcluir={concluir.pedir} />)}
                    </div>
                )}
            </main>

            {concluir.pedido && (
                <ConfirmarModal pedido={concluir.pedido} loading={concluir.loading}
                                onCancelar={concluir.cancelar} onConfirmar={concluir.confirmar} />
            )}
        </div>
    );
}