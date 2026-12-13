import { useState } from 'react';
import { api } from '../../shared/api';
import logo from '../../icons/logo.png';
import './Login.css';

export function Login({ onOk }) {
    const [form, setForm] = useState({ usuario: '', senha: '' });
    const [erro, setErro] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (ev) => {
        ev.preventDefault();
        if (loading) return;

        setErro('');
        setLoading(true);

        const payload = {
            usuario: form.usuario.trim(),
            senha: form.senha,
        };

        try {
            const data = await api('/auth/login', { method: 'POST', body: payload });
            setForm({ usuario: '', senha: '' });
            onOk(data);
        } catch (err) {
            setForm((prev) => ({ ...prev, senha: '' }));
            setErro(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-wrapper">
            <div className="login-glow" aria-hidden="true" />

            <form className="login-card" onSubmit={handleSubmit}>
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
                            autoCorrect="off"
                            spellCheck="false"
                            autoComplete="username"
                            maxLength={80}
                            disabled={loading}
                            value={form.usuario}
                            onChange={(ev) => setForm({ ...form, usuario: ev.target.value })}
                            required
                        />
                    </div>

                    <div className="input-group">
                        <input
                            placeholder="Senha"
                            type="password"
                            autoComplete="current-password"
                            maxLength={128}
                            disabled={loading}
                            value={form.senha}
                            onChange={(ev) => setForm({ ...form, senha: ev.target.value })}
                            required
                        />
                    </div>
                </div>

                {erro && (
                    <div className="login-erro" role="alert">
                        {erro}
                    </div>
                )}

                <button type="submit" className="login-btn" disabled={loading}>
                    {loading ? <span className="spinner" /> : 'Entrar'}
                </button>
            </form>
        </div>
    );
}