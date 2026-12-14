# Pedidos Agflex
1. Supabase > SQL Editor: rode `backend/schema.sql`.
2. Render (Web Service, root `backend`, build `npm install`, start `npm start`): env DATABASE_URL (string do pooler), JWT_SECRET, NODE_ENV=production.
3. Crie o 1º staff: `DATABASE_URL=... npm run criar-usuario -- admin SENHA staff Admin` (em backend/).
4. Vercel (root `frontend`): ajuste a URL do Render em `frontend/vercel.json`.


## Atualização: identificação e data/hora dos pedidos

Antes de publicar esta versão, execute uma única vez o script
`backend/migrations/20261213_campos_pedido.sql` no SQL Editor do Supabase.
Ele adiciona os campos de identificador manual e base e converte a data do pedido
para armazenar também o horário. Pedidos antigos permanecem com os novos campos
em branco e com horário `00:00`.

A especificação adicional (aro, prolongador e plastificação) requer também a
execução única de `backend/migrations/20261213_detalhes_adicionais_pedido.sql`.
Pedidos existentes recebem plastificação como `Não` por padrão; aro e
prolongador permanecem vazios.
