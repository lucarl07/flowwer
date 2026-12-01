// Resumo de saldo, gráficos e metas de tela de início!

import { apiFetch } from "./fetch";

export interface ResumoDashboard {
  saldo_atual: number; // em centavos
  total_receitas: number;
  total_despesas: number;
  gastos_por_categoria: {
    categoria: string;
    total: number;
    percentual: number;
  }[];
  evolucao_mensal: {
    mes: string;
    saldo: number;
    receita: number;
    despesa: number;
  }[];
}

export function buscarResumoDashboard() {
  return apiFetch<ResumoDashboard>("/dashboard");
}