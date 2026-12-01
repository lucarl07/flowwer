// Listar e criar categorias!

import { apiFetch } from "./fetch";

export interface Categoria {
  id: number;
  nome: string;
  tipo: "SAIDA" | "ENTRADA";
  cor?: string;
  icone?: string;
  total_gasto?: number;
  percentual?: number;
}

export function buscarCategorias() {
  return apiFetch<Categoria[]>("/categorias");
}

export function criarCategoria(dados: {
  nome: string;
  tipo: "SAIDA" | "ENTRADA";
  cor?: string;
  icone?: string;
}) {
  return apiFetch<Categoria>("/categorias", {
    method: "POST",
    body: JSON.stringify(dados),
  });
}

export const buscarCategoria = (id: number) =>
  apiFetch<Categoria>(`/categorias/${id}`);
export const atualizarCategoria = (
  id: number,
  dados: {
    nome: string;
    tipo: "ENTRADA" | "SAIDA";
    cor?: string;
    icone?: string;
  },
) =>
  apiFetch<Categoria>(`/categorias/${id}`, {
    method: "PUT",
    body: JSON.stringify(dados),
  });
export const excluirCategoria = (id: number) =>
  apiFetch<void>(`/categorias/${id}`, { method: "DELETE" });
