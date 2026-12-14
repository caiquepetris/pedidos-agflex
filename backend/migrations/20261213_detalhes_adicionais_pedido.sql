-- Executar uma única vez no SQL Editor do Supabase antes de publicar esta versão.
ALTER TABLE pedidos
    ADD COLUMN IF NOT EXISTS aro text,
    ADD COLUMN IF NOT EXISTS prolongador text,
    ADD COLUMN IF NOT EXISTS plastificacao boolean NOT NULL DEFAULT false;
