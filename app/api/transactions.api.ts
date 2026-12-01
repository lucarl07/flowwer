// Listar e criar movimentações!

import type { Centavos } from "~/utils/money";
import { apiFetch } from "./fetch";

export interface Movimentacao {
  id: number;
  categoria_id: number;
  tipo: "ENTRADA" | "SAIDA";
  descricao: string | null;
  valor: Centavos; // vem em centavos do banco
  data_movimentacao: string;
  // tags?: { id: number; nome: string }[];
}

export interface NovaMovimentacaoDados {
  categoria_id: number;
  tipo: "ENTRADA" | "SAIDA";
  descricao: string | null;
  valor: Centavos; // enviar em centavos (ex: R$ 200,00 -> 20000)
  data_movimentacao: string; // formato ISO: "2026-06-05T00:00:00Z"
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
  return apiFetch<Movimentacao[]>(`/movimentacoes?pagina=${pagina}`);
}

export async function criarMovimentacao(dados: NovaMovimentacaoDados) {
  return apiFetch<Movimentacao>("/movimentacoes", {
    method: "POST",
    body: JSON.stringify(dados),
  });
}

export const excluirMovimentacao = (id: number) => {
  apiFetch<void>(`/movimentacoes/${id}`, { method: "DELETE" });
}

export async function buscarSaldo() {
  return apiFetch<Saldo>("/movimentacoes/saldo")
}

export async function buscarEvolucaoSaldo(meses = 6): Promise<EvolucaoMensal[]> {
  return apiFetch<EvolucaoMensal[]>(`/movimentacoes/evolucao-saldo?meses=${meses}`)
}

