import { db } from '../db.js';

export const userRepository = {
  async buscarAtivoPorLogin(usuario) {
    const { rows } = await db.query(
      'select * from usuarios where usuario=$1 and ativo',
      [usuario]
    );
    return rows[0] || null;
  },

  async listar() {
    const { rows } = await db.query(
      'select id,usuario,nome,papel,ativo from usuarios order by usuario'
    );
    return rows;
  },

  async criar({ usuario, senhaHash, papel, nome }) {
    await db.query(
      'insert into usuarios(usuario,senha_hash,papel,nome) values($1,$2,$3,$4)',
      [usuario, senhaHash, papel, nome]
    );
  },

  async desativar(id, adminId) {
    await db.query(
      'update usuarios set ativo=false where id=$1 and id<>$2',
      [id, adminId]
    );
  },
};