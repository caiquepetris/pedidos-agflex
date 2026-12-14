import { fmt, fmtDataHora, atrasado } from '../../shared/date';

export function OrdemCard({ pedido: p, indice, onConcluir }) {
    const late = atrasado(p);
    return (
        <article className={`op-widget ${late ? 'is-late' : ''}`}
                 style={{ animationDelay: `${Math.min(indice * 0.05, 0.35)}s` }}>
            <div className="op-top">
                <span className="op-id">OP #{p.id}</span>
                <span className={`op-tag ${late ? 'tag-late' : 'tag-normal'}`}>{late ? 'Atrasado' : 'Em fila'}</span>
            </div>
            <div className="op-title-row"><span className="op-qtd">{p.quantidade}x</span><h3>{p.modelo}</h3></div>
            <div className="op-specs">
                <div className="spec-item"><span className="spec-label">ID do pedido</span><strong className="spec-value">{p.id_pedido || '—'}</strong></div>
                <div className="spec-item"><span className="spec-label">Base</span><strong className="spec-value">{p.base || '—'}</strong></div>
                <div className="spec-item"><span className="spec-label">Aro</span><strong className="spec-value">{p.aro || '—'}</strong></div>
                <div className="spec-item"><span className="spec-label">Prolongador</span><strong className="spec-value">{p.prolongador || '—'}</strong></div>
                <div className="spec-item"><span className="spec-label">Plastificação</span><strong className="spec-value">{p.plastificacao ? 'Sim' : 'Não'}</strong></div>
                <div className="spec-item"><span className="spec-label">Tecido</span><strong className="spec-value">{p.tecido}</strong></div>
                <div className="spec-row">
                    <div className="spec-item"><span className="spec-label">Pedido em</span><span>{fmtDataHora(p.data_pedido)}</span></div>
                    <div className="spec-item"><span className="spec-label">Entrega</span>
                        <strong className={late ? 'text-red' : 'text-blue'}>{fmt(p.previsao_entrega)}</strong></div>
                </div>
            </div>
            {p.observacoes && <div className="op-obs"><span>Observações:</span><p>{p.observacoes}</p></div>}
            <button type="button" className="btn-concluir" onClick={() => onConcluir(p)}>Concluir Pedido</button>
        </article>
    );
}