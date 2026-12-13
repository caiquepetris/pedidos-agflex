import { useEffect, useState, useCallback } from 'react';
const api = async (p, o = {}) => {
  const r = await fetch('/api' + p, { credentials: 'include', headers: { 'Content-Type': 'application/json' }, ...o, body: o.body && JSON.stringify(o.body) });
  const d = await r.json().catch(() => ({})); if (!r.ok) throw Object.assign(new Error(d.erro || 'Erro'), { status: r.status }); return d;
};
const fmt = d => (d ? new Date(d).toLocaleDateString('pt-BR', { timeZone: 'UTC' }) : '-');
const hoje = () => new Date().toISOString().slice(0, 10);
const atrasado = p => p.status === 'pendente' && p.previsao_entrega && p.previsao_entrega.slice(0, 10) < hoje();

function Login({ onOk }) {
  const [f, setF] = useState({ usuario: '', senha: '' }), [e, setE] = useState('');
  const go = async ev => { ev.preventDefault(); setE(''); try { onOk(await api('/auth/login', { method: 'POST', body: f })); } catch (x) { setE(x.message); } };
  return <form className="login" onSubmit={go}><h1 style={{ color: '#1d4ed8' }}>Pedidos Agflex</h1>
    <input placeholder="Usuário" autoCapitalize="none" value={f.usuario} onChange={x => setF({ ...f, usuario: x.target.value })} />
    <input placeholder="Senha" type="password" value={f.senha} onChange={x => setF({ ...f, senha: x.target.value })} />
    {e && <p className="erro">{e}</p>}<button style={{ width: '100%' }}>Entrar</button></form>;
}
function usePedidos(sair) {
  const [l, setL] = useState([]);
  const load = useCallback(() => api('/pedidos').then(setL).catch(x => x.status === 401 && sair()), [sair]);
  useEffect(() => { load(); const t = setInterval(load, 20000); return () => clearInterval(t); }, [load]);
  return [l, load];
}
function Producao({ sair }) {
  const [l, load] = usePedidos(sair);
  const ok = async id => { if (confirm('Concluir este pedido?')) { await api(`/pedidos/${id}/concluir`, { method: 'POST' }); load(); } };
  return <main>{!l.length && <p>Nenhum pedido pendente.</p>}{l.map(p => <div className="card" key={p.id}>
    <h3>Pedido #{p.id} · {p.quantidade}x {p.modelo}</h3><p>Tecido: <b>{p.tecido}</b></p>
    <p>Pedido em {fmt(p.data_pedido)} · Entrega: <b className={atrasado(p) ? 'atraso' : ''}>{fmt(p.previsao_entrega)}</b></p>
    {p.observacoes && <p>Obs.: {p.observacoes}</p>}<button onClick={() => ok(p.id)}>Concluir Pedido</button></div>)}</main>;
}
function Staff({ sair }) {
  const [l, load] = usePedidos(sair), [us, setUs] = useState([]);
  const [f, setF] = useState({ modelo: '', tecido: '', quantidade: 1, data_pedido: hoje(), previsao_entrega: '', observacoes: '' });
  const [u, setU] = useState({ usuario: '', senha: '', nome: '', papel: 'producao' }), [e, setE] = useState('');
  const loadU = () => api('/usuarios').then(setUs); useEffect(() => { loadU(); }, []);
  const set = k => x => setF({ ...f, [k]: x.target.value });
  const enviar = async ev => { ev.preventDefault(); setE(''); try { await api('/pedidos', { method: 'POST', body: { ...f, quantidade: Number(f.quantidade) } }); setF({ ...f, modelo: '', tecido: '', quantidade: 1, previsao_entrega: '', observacoes: '' }); load(); } catch (x) { setE(x.message); } };
  const novoU = async ev => { ev.preventDefault(); setE(''); try { await api('/usuarios', { method: 'POST', body: u }); setU({ ...u, usuario: '', senha: '', nome: '' }); loadU(); } catch (x) { setE(x.message); } };
  return <main><h2>Novo pedido</h2><form onSubmit={enviar}>
    <input placeholder="Modelo da cadeira" value={f.modelo} onChange={set('modelo')} required />
    <input placeholder="Tipo de tecido" value={f.tecido} onChange={set('tecido')} required />
    <div className="grid"><label>Quantidade<input type="number" min="1" value={f.quantidade} onChange={set('quantidade')} required /></label>
      <label>Data do pedido<input type="date" value={f.data_pedido} onChange={set('data_pedido')} /></label></div>
    <label>Previsão de entrega<input type="date" value={f.previsao_entrega} onChange={set('previsao_entrega')} /></label>
    <textarea placeholder="Observações" value={f.observacoes} onChange={set('observacoes')} />{e && <p className="erro">{e}</p>}<button>Enviar pedido</button></form>
    <h2>Pedidos</h2><div style={{ overflowX: 'auto' }}><table><thead><tr><th>#</th><th>Modelo</th><th>Tecido</th><th>Qtd</th><th>Entrega</th><th>Status</th></tr></thead><tbody>
      {l.map(p => <tr key={p.id}><td>{p.id}</td><td>{p.modelo}</td><td>{p.tecido}</td><td>{p.quantidade}</td><td className={atrasado(p) ? 'atraso' : ''}>{fmt(p.previsao_entrega)}</td><td>{p.status}</td></tr>)}</tbody></table></div>
    <h2>Usuários</h2><form onSubmit={novoU} className="grid"><input placeholder="Usuário" value={u.usuario} onChange={x => setU({ ...u, usuario: x.target.value })} required />
      <input placeholder="Nome" value={u.nome} onChange={x => setU({ ...u, nome: x.target.value })} />
      <input placeholder="Senha (8+)" type="password" value={u.senha} onChange={x => setU({ ...u, senha: x.target.value })} required />
      <select value={u.papel} onChange={x => setU({ ...u, papel: x.target.value })}><option value="producao">Produção</option><option value="staff">Staff</option></select><button>Criar usuário</button></form>
    <table><tbody>{us.map(x => <tr key={x.id}><td>{x.usuario}</td><td>{x.papel}</td><td>{x.ativo ? 'ativo' : 'inativo'}</td><td>{x.ativo && <button className="sec" onClick={async () => { await api(`/usuarios/${x.id}/desativar`, { method: 'PATCH' }); loadU(); }}>Desativar</button>}</td></tr>)}</tbody></table></main>;
}
export default function App() {
  const [me, setMe] = useState(undefined); const sair = useCallback(() => setMe(null), []);
  useEffect(() => { api('/auth/me').then(setMe).catch(() => setMe(null)); }, []);
  if (me === undefined) return <p style={{ padding: 16 }}>Carregando…</p>; if (!me) return <Login onOk={setMe} />;
  return <><header><span>Pedidos Agflex · {me.nome}</span><button className="sec" onClick={async () => { await api('/auth/logout', { method: 'POST' }); sair(); }}>Sair</button></header>
    {me.papel === 'staff' ? <Staff sair={sair} /> : <Producao sair={sair} />}</>;
}
