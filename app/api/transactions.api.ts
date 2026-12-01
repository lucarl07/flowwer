// Listar e criar movimentações!

import type { Centavos } from "~/utils/money";
import { apiFetch } from "./fetch";

export interface Movimentacao {
  id: number;
  categoriaId: number;
  tipo: "ENTRADA" | "SAIDA";
  descricao: string | null;
  valor: Centavos; // vem em centavos do banco
  dataMovimentacao: string;
  // tags?: { id: number; nome: string }[];
}

export interface OrdenacaoPagina {
  empty: boolean;
  sorted: boolean;
  unsorted: boolean;
}

export interface MetadadosPaginaMovimentacoes {
  offset: number;
  pageNumber: number;
  pageSize: number;
  paged: boolean;
  sort: OrdenacaoPagina;
  unpaged: boolean;
}

export interface RetornoMovimentacoes {
  content: Movimentacao[];
  empty: boolean;
  first: boolean;
  last: boolean;
  number: number;
  numberOfElements: number;
  pageable: MetadadosPaginaMovimentacoes;
  size: number;
  sort: OrdenacaoPagina;
  totalElements: number;
  totalPages: number;
}

export interface NovaMovimentacaoDados {
  categoriaId: number;
  tipo: "ENTRADA" | "SAIDA";
  descricao: string | null;
  valor: Centavos; // enviar em centavos (ex: R$ 200,00 -> 20000)
  dataMovimentacao: string; // formato LocalDate: "2026-06-05"
  // tag_ids?: number[];
}

export interface Saldo {
  saldo: Centavos;
  totalEntradas: Centavos;
  totalSaidas: Centavos;
}

export type EvolucaoMensal = {
  mes: string; // "yyyy-MM", ex.: "2026-07"
  saldo: Centavos;
  receita: Centavos;
  despesa: Centavos;
};

export async function buscarMovimentacoes(pagina: number = 0) {
  return apiFetch<RetornoMovimentacoes>(`/movimentacoes?pagina=${pagina}`);
}

export async function buscarMovimentacao(id: number) {
  return apiFetch<Movimentacao>(`/movimentacoes/${id}`);
}

export async function criarMovimentacao(dados: NovaMovimentacaoDados) {
  return apiFetch<Movimentacao>("/movimentacoes", {
    method: "POST",
    body: JSON.stringify(dados),
  });
}

export const atualizarMovimentacao = (id: number, data: NovaMovimentacaoDados) => {
  apiFetch<Movimentacao>(`/movimentacoes/${id}`, { 
    method: "PUT",
    body: JSON.stringify(data)
  });
}

export const excluirMovimentacao = (id: number) => {
  return apiFetch<void>(`/movimentacoes/${id}`, { method: "DELETE" });
}

export async function buscarSaldo() {
  return apiFetch<Saldo>("/movimentacoes/saldo")
}

export async function buscarEvolucaoSaldo(meses = 6): Promise<EvolucaoMensal[]> {
  return apiFetch<EvolucaoMensal[]>(`/movimentacoes/evolucao-saldo?meses=${meses}`)
}

