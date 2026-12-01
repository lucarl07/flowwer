// Listar e criar tags!

import { apiFetch } from "./fetch";

export interface Tag {
  id: number;
  nome: string;
}

export function buscarTags() {
  return apiFetch<Tag[]>("/tags");
}

export function criarTag(dados: { nome: string }) {
  return apiFetch<Tag>("/tags", {
    method: "POST",
    body: JSON.stringify(dados),
  });
}