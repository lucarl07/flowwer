// Listar e criar orçamentos!

import { apiFetch } from "./fetch";

export interface Orcamento {
  id: number;
  categoria_id: number;
  valor_limite: number; // em centavos
  valor_gasto?: number; // calculado pelo back-end para a barra de progresso
  inicio_periodo: string;
  fim_periodo: string;
  categoria?: { nome: string };
}

export interface NovoOrcamentoDados {
  categoria_id: number;
  valor_limite: number; // em centavos
  inicio_periodo: string;
  fim_periodo: string;
}

export function buscarOrcamentos() {
  return apiFetch<Orcamento[]>("/orcamentos");
}

export function criarOrcamento(dados: NovoOrcamentoDados) {
  return apiFetch<Orcamento>("/orcamentos", {
    method: "POST",
    body: JSON.stringify(dados),
  });
}