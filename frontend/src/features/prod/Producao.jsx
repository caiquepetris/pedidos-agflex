import { useState } from 'react';
import { api } from '../../shared/api';
import { usePedidos } from '../../shared/usePedidos';
import { fmt, atrasado } from '../../shared/date';
import logo from '../../icons/logo.png';
import './Producao.css';

export function Producao({ sair }) {
    const [l, load] = usePedidos(sair);
    const [filtro, setFiltro] = useState('todos'); // 'todos' | 'atrasados' | 'prazo'
    const [erro, setErro] = useState('');
    const [confirmando, setConfirmando] = useState(null); // pedido selecionado no modal
    const [processandoId, setProcessandoId] = useState(null);

    const concluirPedido = async (id) => {
        setErro('');
        setProcessandoId(id);
        try {
            await api(`/pedidos/${id}/concluir`, { method: 'POST' });
            setConfirmando(null);
            load();
        } catch (x) {
            setErro(x.message);
            setConfirmando(null);
        } finally {
            setProcessandoId(null);
        }
    };

    const atrasadosCount = l.filter((p) => atrasado(p)).length;
    const noPrazoCount = l.length - atrasadosCount;

    const listaFiltrada = l.filter((p) => {
        if (filtro === 'atrasados') return atrasado(p);
        if (filtro === 'prazo') return !atrasado(p);
        return true;
    });

    return (
        <div className="prod-layout">
            {/* TOPBAR INTERNA */}
            <header className="prod-topbar">
                <div className="topbar-left">
                    <img src={logo} alt="Agflex Móveis" className="prod-logo" />
                    <span className="prod-badge">Produção</span>
                </div>

                <div className="topbar-right">
                    <button type="button" className="btn-refresh" onClick={load} title="Atualizar fila">
                        ↻ Atualizar
                    </button>
                </div>
            </header>

            <main className="prod-container">
                {/* CABEÇALHO E KPIs */}
                <section className="prod-hero">
                    <div>
                        <h1>Fila de Produção</h1>
                        <p>Ordens pendentes para montagem e acabamento.</p>
                    </div>

                    <div className="prod-kpis">
                        <button
                            type="button"
                            className={`prod-kpi ${filtro === 'todos' ? 'active' : ''}`}
                            onClick={() => setFiltro('todos')}
                        >
                            <span>Na Fila</span>
                            <strong>{l.length}</strong>
                        </button>
                        <button
                            type="button"
                            className={`prod-kpi kpi-alert ${filtro === 'atrasados' ? 'active' : ''}`}
                            onClick={() => setFiltro('atrasados')}
                        >
                            <span>Atrasados</span>
                            <strong>{atrasadosCount}</strong>
                        </button>
                        <button
                            type="button"
                            className={`prod-kpi kpi-ok ${filtro === 'prazo' ? 'active' : ''}`}
                            onClick={() => setFiltro('prazo')}
                        >
                            <span>No Prazo</span>
                            <strong>{noPrazoCount}</strong>
                        </button>
                    </div>
                </section>

                {erro && (
                    <div className="prod-erro" role="alert">
                        {erro}
                    </div>
                )}

                {/* ESTADO VAZIO */}
                {listaFiltrada.length === 0 ? (
                    <div className="prod-empty">
                        <div className="empty-icon">✓</div>
                        <h2>Tudo em dia por aqui!</h2>
                        <p>
                            {l.length === 0
                                ? 'Nenhum pedido pendente na fila de produção no momento.'
                                : 'Nenhum pedido encontrado neste filtro.'}
                        </p>
                    </div>
                ) : (
                    /* GRID DE WIDGETS DE PRODUÇÃO */
                    <div className="prod-grid">
                        {listaFiltrada.map((p, index) => {
                            const isLate = atrasado(p);
                            return (
                                <article
                                    key={p.id}
                                    className={`op-widget ${isLate ? 'is-late' : ''}`}
                                    style={{ animationDelay: `${Math.min(index * 0.05, 0.35)}s` }}
                                >
                                    <div className="op-top">
                                        <span className="op-id">OP #{p.id}</span>
                                        {isLate ? (
                                            <span className="op-tag tag-late">Atrasado</span>
                                        ) : (
                                            <span className="op-tag tag-normal">Em fila</span>
                                        )}
                                    </div>

                                    <div className="op-title-row">
                                        <span className="op-qtd">{p.quantidade}x</span>
                                        <h3>{p.modelo}</h3>
                                    </div>

                                    <div className="op-specs">
                                        <div className="spec-item">
                                            <span className="spec-label">Tecido</span>
                                            <strong className="spec-value">{p.tecido}</strong>
                                        </div>
                                        <div className="spec-row">
                                            <div className="spec-item">
                                                <span className="spec-label">Pedido em</span>
                                                <span>{fmt(p.data_pedido)}</span>
                                            </div>
                                            <div className="spec-item">
                                                <span className="spec-label">Entrega</span>
                                                <strong className={isLate ? 'text-red' : 'text-blue'}>
                                                    {fmt(p.previsao_entrega)}
                                                </strong>
                                            </div>
                                        </div>
                                    </div>

                                    {p.observacoes && (
                                        <div className="op-obs">
                                            <span>Observações:</span>
                                            <p>{p.observacoes}</p>
                                        </div>
                                    )}

                                    <button
                                        type="button"
                                        className="btn-concluir"
                                        disabled={processandoId === p.id}
                                        onClick={() => setConfirmando(p)}
                                    >
                                        {processandoId === p.id ? 'Finalizando...' : 'Concluir Pedido'}
                                    </button>
                                </article>
                            );
                        })}
                    </div>
                )}
            </main>

            {/* MODAL DE CONFIRMAÇÃO */}
            {confirmando && (
                <div className="modal-backdrop" onClick={() => setConfirmando(null)}>
                    <div className="modal-card" onClick={(e) => e.stopPropagation()}>
                        <span className="modal-badge">Confirmação</span>
                        <h2>Concluir Pedido #{confirmando.id}?</h2>
                        <p>
                            Você está marcando{' '}
                            <strong>
                                {confirmando.quantidade}x {confirmando.modelo}
                            </strong>{' '}
                            ({confirmando.tecido}) como finalizado.
                        </p>
                        <div className="modal-actions">
                            <button
                                type="button"
                                className="btn-cancelar"
                                onClick={() => setConfirmando(null)}
                            >
                                Cancelar
                            </button>
                            <button
                                type="button"
                                className="btn-confirmar"
                                disabled={processandoId === confirmando.id}
                                onClick={() => concluirPedido(confirmando.id)}
                            >
                                {processandoId === confirmando.id ? 'Concluindo...' : 'Sim, Concluir'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}