import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { wrap, auth } from './helpers.js';
import { authController } from './controller/AuthController.js';
import { pedidosController } from './controller/PedidosController.js';
import { userController } from './controller/UserController.js';

export const routes = Router();

// --- HEALTH ---
routes.get('/health', (q, r) => r.send('ok'));

// --- AUTH ---
routes.post('/auth/login', rateLimit({ windowMs: 15 * 60e3, limit: 10 }), wrap(authController.login));
routes.post('/auth/logout', authController.logout);
routes.get('/auth/me', auth(), authController.me);

// --- PEDIDOS ---
routes.get('/pedidos', auth(), wrap(pedidosController.listar));
routes.post('/pedidos', auth('staff'), wrap(pedidosController.criar));
routes.put('/pedidos/:id', auth('staff'), wrap(pedidosController.atualizar));
routes.delete('/pedidos/:id', auth('staff'), wrap(pedidosController.deletar));
routes.post('/pedidos/:id/concluir', auth('producao', 'staff'), wrap(pedidosController.concluir));

// --- USUÁRIOS ---
routes.get('/usuarios', auth('staff'), wrap(userController.listar));
routes.post('/usuarios', auth('staff'), wrap(userController.criar));
routes.patch('/usuarios/:id/desativar', auth('staff'), wrap(userController.desativar));