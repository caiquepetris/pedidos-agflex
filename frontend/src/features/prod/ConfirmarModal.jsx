import { useEffect } from 'react';

export function ConfirmarModal({ pedido, loading, onCancelar, onConfirmar }) {
    useEffect(() => {
        const fechar = (e) => e.key === 'Escape' && onCancelar();
        window.addEventListener('keydown', fechar);
        return () => window.removeEventListener('keydown', fechar);
    }, [onCancelar]);

    return (
        <div className="modal-backdrop" onClick={onCancelar}>
            <div className="modal-card" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
                <span className="modal-badge">Confirmação</span>
                <h2>Concluir Pedido #{pedido.id}?</h2>
                <p>Você está marcando <strong>{pedido.quantidade}x {pedido.modelo}</strong> ({pedido.tecido}) como finalizado.</p>
                <p>
                    Aro: <strong>{pedido.aro || '—'}</strong> · Prolongador: <strong>{pedido.prolongador || '—'}</strong> ·
                    Plastificação: <strong>{pedido.plastificacao ? 'Sim' : 'Não'}</strong>
                </p>
                <div className="modal-actions">
                    <button type="button" className="btn-cancelar" onClick={onCancelar} disabled={loading}>Cancelar</button>
                    <button type="button" className="btn-confirmar" onClick={onConfirmar} disabled={loading}>
                        {loading ? 'Concluindo...' : 'Sim, Concluir'}
                    </button>
                </div>
            </div>
        </div>
    );
}