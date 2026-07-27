import { NextResponse } from "next/server";

/**
 * Cria um handler POST que faz o parse do corpo JSON e responde 500 com
 * `mensagemErro` quando algo falha.
 */
export function criarRotaPost<TCorpo, TResposta>(
  mensagemErro: string,
  responder: (corpo: TCorpo) => TResposta | Promise<TResposta>
) {
  return async function POST(request: Request) {
    try {
      const corpo = (await request.json()) as TCorpo;
      return NextResponse.json(await responder(corpo));
    } catch {
      return NextResponse.json({ error: mensagemErro }, { status: 500 });
    }
  };
}
