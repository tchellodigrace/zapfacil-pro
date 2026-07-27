// ============================================
// ZapFácil Pro - Credenciais e sessão do cliente
// ============================================
import {
  CHAVE_AUTH,
  CHAVE_SESSAO,
  carregarJSON,
  criarSessao,
  encerrarSessao,
  salvarJSON,
  sessaoAtiva,
} from "./storage";

export interface Credenciais {
  email: string;
  senha: string;
  nomeEmpresa: string;
  nomeResponsavel: string;
  telefone: string;
}

export function carregarCredenciais(): Credenciais | null {
  return carregarJSON<Credenciais | null>(CHAVE_AUTH, null);
}

export function salvarCredenciais(cred: Credenciais): void {
  salvarJSON(CHAVE_AUTH, cred);
}

export function iniciarSessao(): void {
  criarSessao(CHAVE_SESSAO);
}

export function verificarSessao(): boolean {
  return sessaoAtiva(CHAVE_SESSAO);
}

export function destruirSessao(): void {
  encerrarSessao(CHAVE_SESSAO);
}
