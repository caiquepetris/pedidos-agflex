import { useEffect, useState } from 'react';
import { api } from '../../shared/api';
import { usePedidos } from '../../shared/usePedidos';
import { fmt, hoje, atrasado } from '../../shared/date';
import './Staff.css';

export function Staff({ sair }) {
    const [l, load] = usePedidos(sair);
    const [us, setUs] = useState([]);
    const [f, setF] = useState({
        modelo: '',
        tecido: '',
        quantidade: 1,
        data_pedido: hoje(),
        previsao_entrega: '',
        observacoes: '',
    });
    const [u, setU] = useState({ usuario: '', senha: '', nome: '', papel: 'producao' });
    const [erroPedido, setErroPedido] = useState('');
    const [erroUser, setErroUser] = useState('');

    const loadU = () => api('/usuarios').then(setUs).catch((x) => setErroUser(x.message));
    useEffect(() => {
        loadU();
    }, []);

    const set = (k) => (x) => setF({ ...f, [k]: x.target.value });

    const enviar = async (ev) => {
        ev.preventDefault();
        setErroPedido('');
        try {
            await api('/pedidos', {
                method: 'POST',
                body: { ...f, quantidade: Number(f.quantidade) },
            });
            setF({
                ...f,
                modelo: '',
                tecido: '',
                quantidade: 1,
                previsao_entrega: '',
                observacoes: '',
            });
            load();
        } catch (x) {
            setErroPedido(x.message);
        }
    };

    const novoU = async (ev) => {
        ev.preventDefault();
        setErroUser('');
        try {
            await api('/usuarios', { method: 'POST', body: u });
            setU({ ...u, usuario: '', senha: '', nome: '' });
            loadU();
        } catch (x) {
            setErroUser(x.message);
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

    return (
        <main>
            <h2>Novo pedido</h2>
            <form onSubmit={enviar}>
                <input
                    placeholder="Modelo da cadeira"
                    value={f.modelo}
                    onChange={set('modelo')}
                    required
                />
                <input
                    placeholder="Tipo de tecido"
                    value={f.tecido}
                    onChange={set('tecido')}
                    required
                />
                <div className="grid">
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
                        <input type="date" value={f.data_pedido} onChange={set('data_pedido')} />
                    </label>
                </div>
                <label>
                    Previsão de entrega
                    <input
                        type="date"
                        value={f.previsao_entrega}
                        onChange={set('previsao_entrega')}
                    />
                </label>
                <textarea
                    placeholder="Observações"
                    value={f.observacoes}
                    onChange={set('observacoes')}
                />
                {erroPedido && <p className="erro">{erroPedido}</p>}
                <button>Enviar pedido</button>
            </form>

            <h2>Pedidos</h2>
            <div style={{ overflowX: 'auto' }}>
                <table>
                    <thead>
                        <tr>
                            <th>#</th>
                            <th>Modelo</th>
                            <th>Tecido</th>
                            <th>Qtd</th>
                            <th>Entrega</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {l.map((p) => (
                            <tr key={p.id}>
                                <td>{p.id}</td>
                                <td>{p.modelo}</td>
                                <td>{p.tecido}</td>
                                <td>{p.quantidade}</td>
                                <td className={atrasado(p) ? 'atraso' : ''}>
                                    {fmt(p.previsao_entrega)}
                                </td>
                                <td>{p.status}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <h2>Usuários</h2>
            <form onSubmit={novoU} className="grid">
                <input
                    placeholder="Usuário"
                    value={u.usuario}
                    onChange={(x) => setU({ ...u, usuario: x.target.value })}
                    required
                />
                <input
                    placeholder="Nome"
                    value={u.nome}
                    onChange={(x) => setU({ ...u, nome: x.target.value })}
                />
                <input
                    placeholder="Senha (8+)"
                    type="password"
                    value={u.senha}
                    onChange={(x) => setU({ ...u, senha: x.target.value })}
                    required
                />
                <select
                    value={u.papel}
                    onChange={(x) => setU({ ...u, papel: x.target.value })}
                >
                    <option value="producao">Produção</option>
                    <option value="staff">Staff</option>
                </select>
                <button>Criar usuário</button>
            </form>

            {erroUser && <p className="erro">{erroUser}</p>}

            <table>
                <tbody>
                    {us.map((x) => (
                        <tr key={x.id}>
                            <td>{x.usuario}</td>
                            <td>{x.papel}</td>
                            <td>{x.ativo ? 'ativo' : 'inativo'}</td>
                            <td>
                                {x.ativo && (
                                    <button className="sec" onClick={() => desativar(x.id)}>
                                        Desativar
                                    </button>
                                )}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </main>
    );
}