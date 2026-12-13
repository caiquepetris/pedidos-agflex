import { useState } from 'react';
import { api } from '../../shared/api';
import logo from '../../icons/logo.png';
import './Login.css';

export function Login({ onOk }) {
    const [f, setF] = useState({ usuario: '', senha: '' });
    const [e, setE] = useState('');
    const [loading, setLoading] = useState(false);

    const go = async (ev) => {
        ev.preventDefault();
        if (loading) return;
        setE('');
        setLoading(true);
        try {
            onOk(await api('/auth/login', { method: 'POST', body: f }));
        } catch (x) {
            setE(x.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-wrapper">
            <div className="login-glow" aria-hidden="true" />

            <form className="login-card" onSubmit={go}>
                <div className="login-header">
                    <img src={logo} alt="Agflex Móveis" className="login-logo" />
                    <h1>Pedidos Agflex</h1>
                    <p className="login-subtitle">Acesse o painel de produção</p>
                </div>

                <div className="login-fields">
                    <div className="input-group">
                        <input
                            placeholder="Usuário"
                            autoCapitalize="none"
                            autoComplete="username"
                            value={f.usuario}
                            onChange={(x) => setF({ ...f, usuario: x.target.value })}
                            required
                        />
                    </div>

                    <div className="input-group">
                        <input
                            placeholder="Senha"
                            type="password"
                            autoComplete="current-password"
                            value={f.senha}
                            onChange={(x) => setF({ ...f, senha: x.target.value })}
                            required
                        />
                    </div>
                </div>

                {e && (
                    <div className="login-erro" role="alert">
                        {e}
                    </div>
                )}

                <button type="submit" className="login-btn" disabled={loading}>
                    {loading ? <span className="spinner" /> : 'Entrar'}
                </button>
            </form>
        </div>
    );
}