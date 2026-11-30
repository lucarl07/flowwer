// Listar metas, criar meta e adicionar aportes!

import { apiFetch } from "./fetch";

export interface Aporte {
  id: number;
  valor: number; // em centavos
  data_aporte: string;
}

export interface Meta {
  id: number;
  nome: string;
  valor_alvo: number; // em centavos
  valor_atual?: number; // soma dos aportes vinda do back-end
  data_limite?: string;
  aportes?: Aporte[];
}

export function buscarMetas() {
  return apiFetch<Meta[]>("/metas");
}

export function criarMeta(dados: { nome: string; valor_alvo: number }) {
  return apiFetch<Meta>("/metas", {
    method: "POST",
    body: JSON.stringify(dados),
  });
}

export function adicionarAporte(metaId: number, valor: number) {
  return apiFetch<Aporte>(`/metas/${metaId}/aportes`, {
    method: "POST",
    body: JSON.stringify({ valor }), // em centavos
  });
}