import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { wrap, auth } from './helpers.js';
import { controller } from './controller.js';

export const routes = Router();

routes.get('/health', controller.health);

routes.post('/auth/login', rateLimit({ windowMs: 15 * 60e3, limit: 10 }), wrap(controller.login));
routes.post('/auth/logout', controller.logout);
routes.get('/auth/me', auth(), controller.me);

routes.get('/pedidos', auth(), wrap(controller.listarPedidos));
routes.post('/pedidos', auth('staff'), wrap(controller.criarPedido));
routes.put('/pedidos/:id', auth('staff'), wrap(controller.atualizarPedido));
routes.delete('/pedidos/:id', auth('staff'), wrap(controller.deletarPedido));
routes.post('/pedidos/:id/concluir', auth('producao', 'staff'), wrap(controller.concluirPedido));

routes.get('/usuarios', auth('staff'), wrap(controller.listarUsuarios));
routes.post('/usuarios', auth('staff'), wrap(controller.criarUsuario));
routes.patch('/usuarios/:id/desativar', auth('staff'), wrap(controller.desativarUsuario));