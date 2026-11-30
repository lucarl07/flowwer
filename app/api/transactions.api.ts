// Listar e criar movimentações!

import { apiFetch } from "./fetch";

export interface Movimentacao {
  id: number;
  categoria_id: number;
  tipo: "gasto" | "ganho";
  descricao: string;
  valor: number; // vem em centavos do banco
  data_movimentacao: string;
  categoria?: { nome: string };
  tags?: { id: number; nome: string }[];
}

export interface NovaMovimentacaoDados {
  categoria_id: number;
  tipo: "gasto" | "ganho";
  descricao: string;
  valor: number; // enviar em centavos (ex: R$ 200,00 -> 20000)
  data_movimentacao: string; // formato ISO: "2026-06-05T00:00:00Z"
  tag_ids?: number[];
}

export function buscarMovimentacoes(mes?: number, ano?: number) {
  const query = mes && ano ? `?mes=${mes}&ano=${ano}` : "";
  return apiFetch<Movimentacao[]>(`/movimentacoes${query}`);
}

export function criarMovimentacao(dados: NovaMovimentacaoDados) {
  return apiFetch<Movimentacao>("/movimentacoes", {
    method: "POST",
    body: JSON.stringify(dados),
  });
}