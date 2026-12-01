// Listar e criar categorias!

import { apiFetch } from "./fetch";

export interface Categoria {
  id: number;
  nome: string;
  tipo: "gasto" | "ganho";
}

export function buscarCategorias() {
  return apiFetch<Categoria[]>("/categorias");
}

export function criarCategoria(dados: { nome: string; tipo: "gasto" | "ganho" }) {
  return apiFetch<Categoria>("/categorias", {
    method: "POST",
    body: JSON.stringify(dados),
  });
}