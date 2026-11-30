// Login e cadastro de usuário!

import { apiFetch } from "./fetch";

export interface LoginDados {
  email: string;
  senha: string;
}

export interface CadastroDados {
  nome: string;
  email: string;
  senha: string;
}

export interface AuthResposta {
  token: string;
  usuario: {
    id: number;
    nome: string;
    email: string;
  };
}

export function fazerLogin(dados: LoginDados) {
  return apiFetch<AuthResposta>("/auth/login", {
    method: "POST",
    body: JSON.stringify(dados),
  });
}

export function cadastrarUsuario(dados: CadastroDados) {
  return apiFetch<AuthResposta>("/usuarios", {
    method: "POST",
    body: JSON.stringify(dados),
  });
}