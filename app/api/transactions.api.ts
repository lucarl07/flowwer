// Listar e criar movimentações!

import { apiFetch } from "./fetch";

export interface Movimentacao {
  id: number;
  categoria_id: number;
  tipo: "ENTRADA" | "SAIDA";
  descricao: string;
  valor: number; // vem em centavos do banco
  data_movimentacao: string;
  categoria?: { nome: string };
  tags?: { id: number; nome: string }[];
  repeticao?: string;
  fim_repeticao?: string;
}

export interface NovaMovimentacaoDados {
  categoria_id: number;
  tipo: "gasto" | "ganho";
  descricao: string;
  valor: number; // enviar em centavos (ex: R$ 200,00 -> 20000)
  data_movimentacao: string; // formato ISO: "2026-06-05T00:00:00Z"
  tag_ids?: number[];
  repeticao?: string;
  fim_repeticao?: string;
}

export function buscarMovimentacoes(
  page: number = 1,
  limit: number = 10,
  filtros?: { mes: string; categoria: string; tag: string; busca: string },
) {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
    ...(filtros || {}),
  });
  return apiFetch<Movimentacao[]>(`/movimentacoes?${params}`);
}

export function criarMovimentacao(dados: NovaMovimentacaoDados) {
  return apiFetch<Movimentacao>("/movimentacoes", {
    method: "POST",
    body: JSON.stringify(dados),
  });
}

export const buscarMovimentacao = (id: number) =>
  apiFetch<Movimentacao>(`/movimentacoes/${id}`);
export const atualizarMovimentacao = (
  id: number,
  dados: NovaMovimentacaoDados,
) =>
  apiFetch<Movimentacao>(`/movimentacoes/${id}`, {
    method: "PUT",
    body: JSON.stringify(dados),
  });
export const excluirMovimentacao = (id: number) =>
  apiFetch<void>(`/movimentacoes/${id}`, { method: "DELETE" });
