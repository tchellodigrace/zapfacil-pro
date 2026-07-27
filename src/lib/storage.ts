// ============================================
// ZapFácil Pro - Persistência local (localStorage / sessionStorage)
// ============================================

export const PREFIXO_APP = "zapfacil_";
export const PREFIXO_ADMIN = "zapfacil_admin_";

export const CHAVE_AUTH = `${PREFIXO_APP}auth`;
export const CHAVE_SESSAO = `${PREFIXO_APP}session`;
export const CHAVE_SESSAO_ADMIN = `${PREFIXO_ADMIN}session`;
export const CHAVE_SISTEMAS_ADMIN = `${PREFIXO_ADMIN}sistemas`;

export const CHAVES_FEATURES = {
  zapbot: `${PREFIXO_APP}zapbot_habilitado`,
  disparo: `${PREFIXO_APP}disparo_habilitado`,
  funil: `${PREFIXO_APP}funil_habilitado`,
  fluxos: `${PREFIXO_APP}fluxos_habilitado`,
} as const;

const VALOR_SESSAO = "autenticado";

export function carregarJSON<T>(chave: string, padrao: T): T {
  if (typeof window === "undefined") return padrao;
  try {
    const item = localStorage.getItem(chave);
    return item ? (JSON.parse(item) as T) : padrao;
  } catch {
    return padrao;
  }
}

export function salvarJSON(chave: string, valor: unknown): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(chave, JSON.stringify(valor));
  } catch (e) {
    console.error("Erro ao salvar no localStorage:", e);
  }
}

/**
 * Cria um par carregar/salvar com prefixo fixo de chaves.
 */
export function criarArmazenamento(prefixo: string) {
  return {
    carregar: <T>(chave: string, padrao: T): T =>
      carregarJSON(`${prefixo}${chave}`, padrao),
    salvar: (chave: string, valor: unknown): void =>
      salvarJSON(`${prefixo}${chave}`, valor),
  };
}

/**
 * Cria um `persistir(chave, valor)` que grava no armazenamento e atualiza o
 * estado da store — para stores cujas chaves de armazenamento têm o mesmo
 * nome dos campos de estado.
 */
export function criarPersistidor<S>(
  salvarChave: (chave: string, valor: unknown) => void,
  set: (parcial: Partial<S>) => void
) {
  return <K extends keyof S & string>(chave: K, valor: S[K]): void => {
    salvarChave(chave, valor);
    set({ [chave]: valor } as unknown as Partial<S>);
  };
}

export function carregarFlag(chave: string): boolean {
  if (typeof window === "undefined") return false;
  try {
    return localStorage.getItem(chave) === "true";
  } catch {
    return false;
  }
}

export function salvarFlag(chave: string, valor: boolean): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(chave, String(valor));
  } catch {
    // ignora
  }
}

export function criarSessao(chave: string): void {
  if (typeof window === "undefined") return;
  sessionStorage.setItem(chave, VALOR_SESSAO);
}

export function sessaoAtiva(chave: string): boolean {
  if (typeof window === "undefined") return false;
  return sessionStorage.getItem(chave) === VALOR_SESSAO;
}

export function encerrarSessao(chave: string): void {
  if (typeof window === "undefined") return;
  sessionStorage.removeItem(chave);
}
