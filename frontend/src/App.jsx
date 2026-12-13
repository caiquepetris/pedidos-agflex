import { useEffect, useState, useCallback } from 'react';
import { Analytics } from '@vercel/analytics/react';
import { api } from './shared/api';
import { Login } from './features/auth/Login';
import { Staff } from './features/staff/Staff';
import { Producao } from './features/prod/Producao';

export default function App() {
  const [me, setMe] = useState(undefined);
  const sair = useCallback(() => setMe(null), []);

  useEffect(() => {
    api('/auth/me').then(setMe).catch(() => setMe(null));
  }, []);

  if (me === undefined) return <p style={{ padding: 16 }}>Carregando…</p>;
  if (!me) return <Login onOk={setMe} />;

  return (
    <>
      <header>
        <span>Pedidos Agflex · {me.nome}</span>
        <button
          className="sec"
          onClick={async () => {
            await api('/auth/logout', { method: 'POST' });
            sair();
          }}
        >
          Sair
        </button>
      </header>
      {me.papel === 'staff' ? <Staff sair={sair} /> : <Producao sair={sair} />}
      <Analytics />
    </>
  );
}