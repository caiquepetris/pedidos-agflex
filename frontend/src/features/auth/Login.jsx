import { useState } from 'react';
import { api } from '../../shared/api';
import './Login.css';

export function Login({ onOk }) {
    const [f, setF] = useState({ usuario: '', senha: '' });
    const [e, setE] = useState('');

    const go = async (ev) => {
        ev.preventDefault();
        setE('');
        try {
            onOk(await api('/auth/login', { method: 'POST', body: f }));
        } catch (x) {
            setE(x.message);
        }
    };

    return (
        <form className="login" onSubmit={go}>
            <h1>Pedidos Agflex</h1>
            <input
                placeholder="Usuário"
                autoCapitalize="none"
                value={f.usuario}
                onChange={(x) => setF({ ...f, usuario: x.target.value })}
            />
            <input
                placeholder="Senha"
                type="password"
                value={f.senha}
                onChange={(x) => setF({ ...f, senha: x.target.value })}
            />
            {e && <p className="erro">{e}</p>}
            <button>Entrar</button>
        </form>
    );
}