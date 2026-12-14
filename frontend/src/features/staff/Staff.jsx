import { useEffect, useState } from 'react';
import { api } from '../../shared/api';
import { usePedidos } from '../../shared/usePedidos';
import { fmt, fmtDataHora, agoraLocal, atrasado } from '../../shared/date';
import logo from '../../icons/logo.png';
import './Staff.css';

export function Staff({ sair }) {
    const [aba, setAba] = useState('pedidos'); // 'pedidos' | 'novo' | 'usuarios'
    const [filtro, setFiltro] = useState('todos');
    const [pedidoSelecionado, setPedidoSelecionado] = useState(null);
    const [editando, setEditando] = useState(false);
    const [editForm, setEditForm] = useState(null);
    const [confirmarExclusao, setConfirmarExclusao] = useState(false);
    const [erroModal, setErroModal] = useState('');
    const [salvandoModal, setSalvandoModal] = useState(false);

    const [l, load] = usePedidos(sair);
    const [us, setUs] = useState([]);
    const [f, setF] = useState({
        id_pedido: '',
        base: '',
        aro: '',
        prolongador: '',
        plastificacao: false,
        modelo: '',
        tecido: '',
        quantidade: 1,
        data_pedido: agoraLocal(),
        previsao_entrega: '',
        observacoes: '',
    });
    const [u, setU] = useState({ usuario: '', senha: '', nome: '', papel: 'producao' });
    const [erroPedido, setErroPedido] = useState('');
    const [okPedido, setOkPedido] = useState(false);
    const [erroUser, setErroUser] = useState('');
    const [loading, setLoading] = useState(false);

    const loadU = () => api('/usuarios').then(setUs).catch((x) => setErroUser(x.message));
    useEffect(() => {
        loadU();
    }, []);

    const set = (k) => (x) => setF({ ...f, [k]: x.target.value });

    const abrirModal = (p) => {
        setPedidoSelecionado(p);
        setEditando(false);
        setConfirmarExclusao(false);
        setErroModal('');
        setEditForm({
            id_pedido: p.id_pedido || '',
            base: p.base || '',
            aro: p.aro || '',
            prolongador: p.prolongador || '',
            plastificacao: p.plastificacao ?? false,
            modelo: p.modelo || '',
            tecido: p.tecido || '',
            quantidade: p.quantidade || 1,
            data_pedido: p.data_pedido ? String(p.data_pedido).replace(' ', 'T').slice(0, 16) : '',
            previsao_entrega: p.previsao_entrega ? p.previsao_entrega.slice(0, 10) : '',
            observacoes: p.observacoes || '',
        });
    };

    const fecharModal = () => {
        setPedidoSelecionado(null);
        setEditando(false);
        setConfirmarExclusao(false);
        setErroModal('');
    };

    const salvarEdicao = async (ev) => {
        ev.preventDefault();
        setErroModal('');
        setSalvandoModal(true);
        try {
            const payload = {
                ...editForm,
                quantidade: Number(editForm.quantidade),
            };
            await api(`/pedidos/${pedidoSelecionado.id}`, {
                method: 'PUT',
                body: payload,
            });
            setPedidoSelecionado({ ...pedidoSelecionado, ...payload });
            setEditando(false);
            load();
        } catch (x) {
            setErroModal(x.message);
        } finally {
            setSalvandoModal(false);
        }
    };

    const excluirPedido = async () => {
        setErroModal('');
        setSalvandoModal(true);
        try {
            await api(`/pedidos/${pedidoSelecionado.id}`, {
                method: 'DELETE',
            });
            fecharModal();
            load();
        } catch (x) {
            setErroModal(x.message);
        } finally {
            setSalvandoModal(false);
        }
    };

    const enviar = async (ev) => {
        ev.preventDefault();
        setErroPedido('');
        setOkPedido(false);
        setLoading(true);
        try {
            await api('/pedidos', {
                method: 'POST',
                body: { ...f, quantidade: Number(f.quantidade) },
            });
            setF({
                ...f,
                id_pedido: '',
                base: '',
                aro: '',
                prolongador: '',
                plastificacao: false,
                modelo: '',
                tecido: '',
                quantidade: 1,
                data_pedido: agoraLocal(),
                previsao_entrega: '',
                observacoes: '',
            });
            setOkPedido(true);
            load();
            setTimeout(() => setOkPedido(false), 3000);
        } catch (x) {
            setErroPedido(x.message);
        } finally {
            setLoading(false);
        }
    };

    const novoU = async (ev) => {
        ev.preventDefault();
        setErroUser('');
        setLoading(true);
        try {
            await api('/usuarios', { method: 'POST', body: u });
            setU({ ...u, usuario: '', senha: '', nome: '' });
            loadU();
        } catch (x) {
            setErroUser(x.message);
        } finally {
            setLoading(false);
        }
    };

    const desativar = async (id) => {
        setErroUser('');
        try {
            await api(`/usuarios/${id}/desativar`, { method: 'PATCH' });
            loadU();
        } catch (x) {
            setErroUser(x.message);
        }
    };

    const totalPedidos = l.length;
    const atrasadosCount = l.filter((p) => atrasado(p)).length;
    const concluidosCount = l.filter((p) => p.status === 'concluido').length;
    const emAndamentoCount = totalPedidos - concluidosCount;

    const pedidosFiltrados = l.filter((p) => {
        if (filtro === 'atrasados') return atrasado(p);
        if (filtro === 'andamento') return p.status !== 'concluido';
        if (filtro === 'concluidos') return p.status === 'concluido';
        return true;
    });

    return (
        <div className="staff-layout">
            {/* SIDEBAR */}
            <aside className="staff-sidebar">
                <div className="sidebar-brand">
                    <img src={logo} alt="Agflex Móveis" className="sidebar-logo" />
                    <span className="brand-badge">Staff</span>
                </div>

                <nav className="sidebar-nav">
                    <button
                        type="button"
                        className={`nav-item ${aba === 'pedidos' ? 'active' : ''}`}
                        onClick={() => setAba('pedidos')}
                    >
                        <span className="nav-icon">📋</span>
                        <span>Pedidos</span>
                        <span className="nav-pill">{totalPedidos}</span>
                    </button>

                    <button
                        type="button"
                        className={`nav-item ${aba === 'novo' ? 'active' : ''}`}
                        onClick={() => setAba('novo')}
                    >
                        <span className="nav-icon">➕</span>
                        <span>Novo Pedido</span>
                    </button>

                    <button
                        type="button"
                        className={`nav-item ${aba === 'usuarios' ? 'active' : ''}`}
                        onClick={() => setAba('usuarios')}
                    >
                        <span className="nav-icon">👥</span>
                        <span>Equipe</span>
                        <span className="nav-pill">{us.filter((x) => x.ativo).length}</span>
                    </button>
                </nav>

                <div className="sidebar-footer">
                    <button type="button" className="btn-sair" onClick={sair}>
                        Sair do sistema
                    </button>
                </div>
            </aside>

            {/* ÁREA PRINCIPAL DE WIDGETS */}
            <main className="staff-content">
                <header className="content-header">
                    <div>
                        <h1>
                            {aba === 'pedidos' && 'Painel de Pedidos'}
                            {aba === 'novo' && 'Cadastrar Novo Pedido'}
                            {aba === 'usuarios' && 'Gestão de Equipe'}
                        </h1>
                        <p>
                            {aba === 'pedidos' && 'Clique em qualquer pedido para visualizar, editar ou excluir.'}
                            {aba === 'novo' && 'Preencha as especificações da cadeira para enviar à fila de produção.'}
                            {aba === 'usuarios' && 'Controle os acessos da equipe de produção e administração.'}
                        </p>
                    </div>
                    {aba === 'pedidos' && (
                        <button type="button" className="btn-header-action" onClick={() => setAba('novo')}>
                            + Novo Pedido
                        </button>
                    )}
                </header>

                {/* WIDGETS: ABA PEDIDOS */}
                {aba === 'pedidos' && (
                    <div key="pedidos" className="widgets-stack">
                        <div className="kpi-grid">
                            <div className="widget kpi-card" onClick={() => setFiltro('todos')}>
                                <span className="kpi-label">Total de Pedidos</span>
                                <strong className="kpi-value">{totalPedidos}</strong>
                            </div>
                            <div className="widget kpi-card" onClick={() => setFiltro('andamento')}>
                                <span className="kpi-label">Em Produção</span>
                                <strong className="kpi-value text-blue">{emAndamentoCount}</strong>
                            </div>
                            <div className="widget kpi-card" onClick={() => setFiltro('atrasados')}>
                                <span className="kpi-label">Atrasados</span>
                                <strong className="kpi-value text-red">{atrasadosCount}</strong>
                            </div>
                            <div className="widget kpi-card" onClick={() => setFiltro('concluidos')}>
                                <span className="kpi-label">Concluídos</span>
                                <strong className="kpi-value text-green">{concluidosCount}</strong>
                            </div>
                        </div>

                        <div className="widget widget-card">
                            <div className="widget-header">
                                <h2>Fila de Produção</h2>
                                <div className="filter-pills">
                                    {[
                                        ['todos', 'Todos'],
                                        ['andamento', 'Em andamento'],
                                        ['atrasados', 'Atrasados'],
                                        ['concluidos', 'Concluídos'],
                                    ].map(([k, label]) => (
                                        <button
                                            key={k}
                                            type="button"
                                            className={`pill ${filtro === k ? 'active' : ''}`}
                                            onClick={() => setFiltro(k)}
                                        >
                                            {label}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="table-wrap">
                                <table>
                                    <thead>
                                        <tr>
                                            <th>#</th>
                                            <th>ID do pedido</th>
                                            <th>Base</th>
                                            <th>Aro</th>
                                            <th>Prolongador</th>
                                            <th>Plastificação</th>
                                            <th>Modelo</th>
                                            <th>Tecido</th>
                                            <th>Qtd</th>
                                            <th>Pedido em</th>
                                            <th>Previsão</th>
                                            <th>Status</th>
                                            <th></th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {pedidosFiltrados.length === 0 ? (
                                            <tr>
                                                <td colSpan="13" className="empty-row">
                                                    Nenhum pedido encontrado neste filtro.
                                                </td>
                                            </tr>
                                        ) : (
                                            pedidosFiltrados.map((p) => (
                                                <tr
                                                    key={p.id}
                                                    className="row-clickable"
                                                    onClick={() => abrirModal(p)}
                                                >
                                                    <td className="td-id">#{p.id}</td>
                                                    <td>{p.id_pedido || '—'}</td>
                                                    <td>{p.base || '—'}</td>
                                                    <td>{p.aro || '—'}</td>
                                                    <td>{p.prolongador || '—'}</td>
                                                    <td>{p.plastificacao ? 'Sim' : 'Não'}</td>
                                                    <td className="td-bold">{p.modelo}</td>
                                                    <td>{p.tecido}</td>
                                                    <td>
                                                        <span className="qtd-badge">{p.quantidade}x</span>
                                                    </td>
                                                    <td>{fmtDataHora(p.data_pedido)}</td>
                                                    <td className={atrasado(p) ? 'atraso' : ''}>
                                                        {fmt(p.previsao_entrega)}
                                                    </td>
                                                    <td>
                                                        <span className={`status-badge status-${p.status}`}>
                                                            {p.status}
                                                        </span>
                                                    </td>
                                                    <td style={{ textAlign: 'right' }}>
                                                        <button
                                                            type="button"
                                                            className="btn-detalhes"
                                                            onClick={(ev) => {
                                                                ev.stopPropagation();
                                                                abrirModal(p);
                                                            }}
                                                        >
                                                            Detalhes
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                )}

                {/* WIDGETS: ABA NOVO PEDIDO */}
                {aba === 'novo' && (
                    <div key="novo" className="widgets-two-col">
                        <div className="widget widget-card">
                            <div className="widget-header">
                                <h2>Especificações do Pedido</h2>
                            </div>

                            <form onSubmit={enviar} className="staff-form">
                                <div className="form-row">
                                    <label>
                                        ID do pedido
                                        <input
                                            placeholder="Ex: PED-2026-001"
                                            value={f.id_pedido}
                                            onChange={set('id_pedido')}
                                            required
                                        />
                                    </label>
                                    <label>
                                        Base
                                        <input
                                            placeholder="Ex: Base giratória"
                                            value={f.base}
                                            onChange={set('base')}
                                            required
                                        />
                                    </label>
                                </div>

                                <div className="form-row three-col">
                                    <label>
                                        Aro
                                        <input placeholder="Ex: Aro cromado" value={f.aro} onChange={set('aro')} />
                                    </label>
                                    <label>
                                        Prolongador
                                        <input placeholder="Ex: 10 cm" value={f.prolongador} onChange={set('prolongador')} />
                                    </label>
                                    <label>
                                        Plastificação
                                        <select value={String(f.plastificacao)} onChange={(e) => setF({ ...f, plastificacao: e.target.value === 'true' })}>
                                            <option value="false">Não</option>
                                            <option value="true">Sim</option>
                                        </select>
                                    </label>
                                </div>

                                <div className="form-row">
                                    <label>
                                        Modelo da cadeira
                                        <input
                                            placeholder="Ex: Poltrona Eames / Cadeira Presidente"
                                            value={f.modelo}
                                            onChange={set('modelo')}
                                            required
                                        />
                                    </label>
                                    <label>
                                        Tipo de tecido
                                        <input
                                            placeholder="Ex: Linho Cinza / Courino Preto"
                                            value={f.tecido}
                                            onChange={set('tecido')}
                                            required
                                        />
                                    </label>
                                </div>

                                <div className="form-row three-col">
                                    <label>
                                        Quantidade
                                        <input
                                            type="number"
                                            min="1"
                                            value={f.quantidade}
                                            onChange={set('quantidade')}
                                            required
                                        />
                                    </label>
                                    <label>
                                        Data do pedido
                                        <input
                                            type="datetime-local"
                                            value={f.data_pedido}
                                            onChange={set('data_pedido')}
                                        />
                                    </label>
                                    <label>
                                        Previsão de entrega
                                        <input
                                            type="date"
                                            value={f.previsao_entrega}
                                            onChange={set('previsao_entrega')}
                                        />
                                    </label>
                                </div>

                                <label>
                                    Observações para a fábrica
                                    <textarea
                                        rows="3"
                                        placeholder="Cliente, detalhes de costura, base, braços ou embalagem..."
                                        value={f.observacoes}
                                        onChange={set('observacoes')}
                                    />
                                </label>

                                {erroPedido && <p className="msg-erro">{erroPedido}</p>}
                                {okPedido && (
                                    <p className="msg-ok">Pedido enviado para a produção com sucesso!</p>
                                )}

                                <div className="form-actions">
                                    <button type="submit" className="btn-primary" disabled={loading}>
                                        {loading ? 'Enviando...' : 'Confirmar e Enviar Pedido'}
                                    </button>
                                </div>
                            </form>
                        </div>

                        <div className="widget widget-card preview-widget">
                            <div className="widget-header">
                                <h2>Resumo da Ficha</h2>
                            </div>
                            <div className="preview-box">
                                <div className="preview-line">
                                    <span>ID do pedido</span>
                                    <strong>{f.id_pedido || '—'}</strong>
                                </div>
                                <div className="preview-line">
                                    <span>Base</span>
                                    <strong>{f.base || '—'}</strong>
                                </div>
                                <div className="preview-line">
                                    <span>Aro</span>
                                    <strong>{f.aro || '—'}</strong>
                                </div>
                                <div className="preview-line">
                                    <span>Prolongador</span>
                                    <strong>{f.prolongador || '—'}</strong>
                                </div>
                                <div className="preview-line">
                                    <span>Plastificação</span>
                                    <strong>{f.plastificacao ? 'Sim' : 'Não'}</strong>
                                </div>
                                <div className="preview-line">
                                    <span>Data do pedido</span>
                                    <strong>{fmtDataHora(f.data_pedido)}</strong>
                                </div>
                                <div className="preview-line">
                                    <span>Modelo</span>
                                    <strong>{f.modelo || '—'}</strong>
                                </div>
                                <div className="preview-line">
                                    <span>Tecido</span>
                                    <strong>{f.tecido || '—'}</strong>
                                </div>
                                <div className="preview-line">
                                    <span>Quantidade</span>
                                    <strong>{f.quantidade || 1} unidade(s)</strong>
                                </div>
                                <div className="preview-line">
                                    <span>Entrega prevista</span>
                                    <strong>{f.previsao_entrega ? fmt(f.previsao_entrega) : 'Não definida'}</strong>
                                </div>
                                {f.observacoes && (
                                    <div className="preview-obs">
                                        <span>Observações</span>
                                        <p>{f.observacoes}</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {/* WIDGETS: ABA USUÁRIOS */}
                {aba === 'usuarios' && (
                    <div key="usuarios" className="widgets-two-col">
                        <div className="widget widget-card">
                            <div className="widget-header">
                                <h2>Novo Acesso</h2>
                            </div>
                            <form onSubmit={novoU} className="staff-form">
                                <label>
                                    Usuário (login)
                                    <input
                                        placeholder="Ex: joao.producao"
                                        autoCapitalize="none"
                                        value={u.usuario}
                                        onChange={(x) => setU({ ...u, usuario: x.target.value })}
                                        required
                                    />
                                </label>
                                <label>
                                    Nome completo
                                    <input
                                        placeholder="Ex: João Silva"
                                        value={u.nome}
                                        onChange={(x) => setU({ ...u, nome: x.target.value })}
                                    />
                                </label>
                                <div className="form-row">
                                    <label>
                                        Senha (mín. 8 caracteres)
                                        <input
                                            placeholder="••••••••"
                                            type="password"
                                            value={u.senha}
                                            onChange={(x) => setU({ ...u, senha: x.target.value })}
                                            required
                                        />
                                    </label>
                                    <label>
                                        Perfil de acesso
                                        <select
                                            value={u.papel}
                                            onChange={(x) => setU({ ...u, papel: x.target.value })}
                                        >
                                            <option value="producao">Produção</option>
                                            <option value="staff">Staff</option>
                                        </select>
                                    </label>
                                </div>

                                {erroUser && <p className="msg-erro">{erroUser}</p>}

                                <button type="submit" className="btn-primary" disabled={loading}>
                                    Criar Usuário
                                </button>
                            </form>
                        </div>

                        <div className="widget widget-card">
                            <div className="widget-header">
                                <h2>Membros Cadastrados</h2>
                            </div>
                            <div className="table-wrap">
                                <table>
                                    <thead>
                                        <tr>
                                            <th>Usuário</th>
                                            <th>Papel</th>
                                            <th>Status</th>
                                            <th></th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {us.map((x) => (
                                            <tr key={x.id}>
                                                <td className="td-bold">
                                                    {x.usuario}
                                                    {x.nome && <span className="sub-name">{x.nome}</span>}
                                                </td>
                                                <td>
                                                    <span className={`role-badge role-${x.papel}`}>
                                                        {x.papel}
                                                    </span>
                                                </td>
                                                <td>
                                                    <span className={`dot-status ${x.ativo ? 'on' : 'off'}`}>
                                                        {x.ativo ? 'Ativo' : 'Inativo'}
                                                    </span>
                                                </td>
                                                <td style={{ textAlign: 'right' }}>
                                                    {x.ativo && (
                                                        <button
                                                            type="button"
                                                            className="btn-danger-ghost"
                                                            onClick={() => desativar(x.id)}
                                                        >
                                                            Desativar
                                                        </button>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                )}
            </main>

            {/* MODAL DE DETALHES / EDIÇÃO / EXCLUSÃO DO PEDIDO */}
            {pedidoSelecionado && (
                <div className="staff-modal-backdrop" onClick={fecharModal}>
                    <div className="staff-modal-card" onClick={(e) => e.stopPropagation()}>
                        <div className="staff-modal-top">
                            <span className="modal-op-tag">Ficha OP #{pedidoSelecionado.id}</span>
                            <div className="modal-top-right">
                                <span className={`status-badge status-${pedidoSelecionado.status}`}>
                                    {pedidoSelecionado.status}
                                </span>
                                <button
                                    type="button"
                                    className="modal-x-btn"
                                    onClick={fecharModal}
                                    aria-label="Fechar"
                                >
                                    ✕
                                </button>
                            </div>
                        </div>

                        {erroModal && <p className="msg-erro" style={{ marginBottom: 14 }}>{erroModal}</p>}

                        {!editando ? (
                            <>
                                <h2>
                                    {pedidoSelecionado.quantidade}x {pedidoSelecionado.modelo}
                                </h2>

                                <div className="modal-specs-grid">
                                    <div className="modal-spec-box">
                                        <span>ID do pedido</span>
                                        <strong>{pedidoSelecionado.id_pedido || '—'}</strong>
                                    </div>
                                    <div className="modal-spec-box">
                                        <span>Base</span>
                                        <strong>{pedidoSelecionado.base || '—'}</strong>
                                    </div>
                                    <div className="modal-spec-box">
                                        <span>Aro</span>
                                        <strong>{pedidoSelecionado.aro || '—'}</strong>
                                    </div>
                                    <div className="modal-spec-box">
                                        <span>Prolongador</span>
                                        <strong>{pedidoSelecionado.prolongador || '—'}</strong>
                                    </div>
                                    <div className="modal-spec-box">
                                        <span>Plastificação</span>
                                        <strong>{pedidoSelecionado.plastificacao ? 'Sim' : 'Não'}</strong>
                                    </div>
                                    <div className="modal-spec-box">
                                        <span>Tecido</span>
                                        <strong>{pedidoSelecionado.tecido}</strong>
                                    </div>
                                    <div className="modal-spec-box">
                                        <span>Quantidade</span>
                                        <strong>{pedidoSelecionado.quantidade} unidade(s)</strong>
                                    </div>
                                    <div className="modal-spec-box">
                                        <span>Data do Pedido</span>
                                        <strong>{fmtDataHora(pedidoSelecionado.data_pedido)}</strong>
                                    </div>
                                    <div className="modal-spec-box">
                                        <span>Previsão de Entrega</span>
                                        <strong className={atrasado(pedidoSelecionado) ? 'atraso' : 'text-blue'}>
                                            {fmt(pedidoSelecionado.previsao_entrega)}
                                        </strong>
                                    </div>
                                </div>

                                <div className="modal-obs-box">
                                    <span>Observações / Cliente</span>
                                    <p>
                                        {pedidoSelecionado.observacoes ||
                                            'Nenhuma observação registrada neste pedido.'}
                                    </p>
                                </div>

                                {!confirmarExclusao ? (
                                    <div className="modal-footer-actions">
                                        <button
                                            type="button"
                                            className="btn-danger-outline"
                                            onClick={() => setConfirmarExclusao(true)}
                                        >
                                            Excluir Pedido
                                        </button>
                                        <button
                                            type="button"
                                            className="btn-primary"
                                            onClick={() => setEditando(true)}
                                        >
                                            Editar Informações
                                        </button>
                                    </div>
                                ) : (
                                    <div className="modal-confirm-delete">
                                        <p>Tem certeza que deseja excluir este pedido permanentemente?</p>
                                        <div className="modal-footer-actions">
                                            <button
                                                type="button"
                                                className="btn-ghost"
                                                disabled={salvandoModal}
                                                onClick={() => setConfirmarExclusao(false)}
                                            >
                                                Cancelar
                                            </button>
                                            <button
                                                type="button"
                                                className="btn-danger-solid"
                                                disabled={salvandoModal}
                                                onClick={excluirPedido}
                                            >
                                                {salvandoModal ? 'Excluindo...' : 'Sim, Excluir'}
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </>
                        ) : (
                            <form onSubmit={salvarEdicao} className="staff-form">
                                <h2>Editar Pedido #{pedidoSelecionado.id}</h2>

                                <div className="form-row">
                                    <label>
                                        ID do pedido
                                        <input
                                            value={editForm.id_pedido}
                                            onChange={(e) =>
                                                setEditForm({ ...editForm, id_pedido: e.target.value })
                                            }
                                            required
                                        />
                                    </label>
                                    <label>
                                        Base
                                        <input
                                            value={editForm.base}
                                            onChange={(e) =>
                                                setEditForm({ ...editForm, base: e.target.value })
                                            }
                                            required
                                        />
                                    </label>
                                </div>

                                <div className="form-row three-col">
                                    <label>
                                        Aro
                                        <input value={editForm.aro} onChange={(e) => setEditForm({ ...editForm, aro: e.target.value })} />
                                    </label>
                                    <label>
                                        Prolongador
                                        <input value={editForm.prolongador} onChange={(e) => setEditForm({ ...editForm, prolongador: e.target.value })} />
                                    </label>
                                    <label>
                                        Plastificação
                                        <select value={String(editForm.plastificacao)} onChange={(e) => setEditForm({ ...editForm, plastificacao: e.target.value === 'true' })}>
                                            <option value="false">Não</option>
                                            <option value="true">Sim</option>
                                        </select>
                                    </label>
                                </div>

                                <div className="form-row">
                                    <label>
                                        Modelo
                                        <input
                                            value={editForm.modelo}
                                            onChange={(e) =>
                                                setEditForm({ ...editForm, modelo: e.target.value })
                                            }
                                            required
                                        />
                                    </label>
                                    <label>
                                        Tecido
                                        <input
                                            value={editForm.tecido}
                                            onChange={(e) =>
                                                setEditForm({ ...editForm, tecido: e.target.value })
                                            }
                                            required
                                        />
                                    </label>
                                </div>

                                <div className="form-row three-col">
                                    <label>
                                        Qtd
                                        <input
                                            type="number"
                                            min="1"
                                            value={editForm.quantidade}
                                            onChange={(e) =>
                                                setEditForm({ ...editForm, quantidade: e.target.value })
                                            }
                                            required
                                        />
                                    </label>
                                    <label>
                                        Data pedido
                                        <input
                                            type="datetime-local"
                                            value={editForm.data_pedido}
                                            onChange={(e) =>
                                                setEditForm({ ...editForm, data_pedido: e.target.value })
                                            }
                                        />
                                    </label>
                                    <label>
                                        Previsão
                                        <input
                                            type="date"
                                            value={editForm.previsao_entrega}
                                            onChange={(e) =>
                                                setEditForm({
                                                    ...editForm,
                                                    previsao_entrega: e.target.value,
                                                })
                                            }
                                        />
                                    </label>
                                </div>

                                <label>
                                    Observações / Cliente
                                    <textarea
                                        rows="3"
                                        value={editForm.observacoes}
                                        onChange={(e) =>
                                            setEditForm({ ...editForm, observacoes: e.target.value })
                                        }
                                    />
                                </label>

                                <div className="modal-footer-actions">
                                    <button
                                        type="button"
                                        className="btn-ghost"
                                        disabled={salvandoModal}
                                        onClick={() => setEditando(false)}
                                    >
                                        Cancelar
                                    </button>
                                    <button type="submit" className="btn-primary" disabled={salvandoModal}>
                                        {salvandoModal ? 'Salvando...' : 'Salvar Alterações'}
                                    </button>
                                </div>
                            </form>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}