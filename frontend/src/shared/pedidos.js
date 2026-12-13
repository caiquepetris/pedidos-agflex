import { atrasado } from './date';

const FILTROS = {
    todos: () => true,
    atrasados: (p) => atrasado(p),
    prazo: (p) => !atrasado(p),
};

export const filtrarProducao = (lista, filtro) => lista.filter(FILTROS[filtro] ?? FILTROS.todos);

export const contarProducao = (lista) => {
    const atrasados = lista.filter((p) => atrasado(p)).length;
    return { todos: lista.length, atrasados, prazo: lista.length - atrasados };
};