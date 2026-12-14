-- Executar uma única vez no SQL Editor do Supabase antes de publicar a nova versão.
ALTER TABLE pedidos
    ADD COLUMN IF NOT EXISTS id_pedido text,
    ADD COLUMN IF NOT EXISTS base text;

ALTER TABLE pedidos
    ALTER COLUMN data_pedido TYPE timestamp without time zone
    USING data_pedido::timestamp without time zone;
