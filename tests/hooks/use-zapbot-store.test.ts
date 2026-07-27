import { beforeEach, describe, expect, it } from "bun:test";
import { useZapBotStore } from "@/hooks/use-zapbot-store";

beforeEach(() => {
  localStorage.clear();
  useZapBotStore.getState().resetar();
});

describe("conexao", () => {
  it("guarda credenciais da Evolution API", () => {
    useZapBotStore.getState().configurarConexao("http://api", "loja", "chave");

    expect(useZapBotStore.getState()).toMatchObject({
      apiUrl: "http://api",
      instanceName: "loja",
      apiKey: "chave",
      conectado: false,
    });
  });

  it("alterna o status de conexao", () => {
    useZapBotStore.getState().setConectado(true);
    expect(useZapBotStore.getState().conectado).toBe(true);

    useZapBotStore.getState().setConectado(false);
    expect(useZapBotStore.getState().conectado).toBe(false);
  });
});

describe("mensagens configuraveis", () => {
  it("atualiza textos, flags e horarios", () => {
    const store = useZapBotStore.getState();
    store.setMensagemBoasVindas("Ola!");
    store.setMensagemForaHorario("Fechado");
    store.setAtivarBoasVindas(false);
    store.setAtivarForaHorario(true);
    store.setHorarioInicio("09:00");
    store.setHorarioFim("19:00");

    expect(useZapBotStore.getState()).toMatchObject({
      mensagemBoasVindas: "Ola!",
      mensagemForaHorario: "Fechado",
      ativarBoasVindas: false,
      ativarForaHorario: true,
      horarioInicio: "09:00",
      horarioFim: "19:00",
    });
  });
});

describe("respostas automaticas", () => {
  it("comeca com as respostas padrao ativas", () => {
    const { respostas } = useZapBotStore.getState();
    expect(respostas).toHaveLength(5);
    expect(respostas.every((r) => r.ativo)).toBe(true);
    expect(respostas[0].gatilho).toBe("menu");
  });

  it("adiciona normalizando gatilho para minusculas e aparando espacos", () => {
    useZapBotStore.getState().adicionarResposta("  ENTREGA  ", "  Entregamos em 1h  ");

    const nova = useZapBotStore.getState().respostas.at(-1);
    expect(nova).toMatchObject({
      gatilho: "entrega",
      resposta: "Entregamos em 1h",
      ativo: true,
    });
  });

  it("edita, alterna e remove uma resposta", () => {
    useZapBotStore.getState().adicionarResposta("entrega", "Em 1h");
    const id = useZapBotStore.getState().respostas.at(-1)!.id;

    useZapBotStore.getState().editarResposta(id, " FRETE ", " Frete gratis ");
    expect(useZapBotStore.getState().respostas.at(-1)).toMatchObject({
      gatilho: "frete",
      resposta: "Frete gratis",
    });

    useZapBotStore.getState().toggleResposta(id);
    expect(useZapBotStore.getState().respostas.at(-1)!.ativo).toBe(false);

    useZapBotStore.getState().removerResposta(id);
    expect(useZapBotStore.getState().respostas.some((r) => r.id === id)).toBe(false);
  });
});

describe("menu interativo", () => {
  it("atualiza titulo e flag de ativacao", () => {
    useZapBotStore.getState().setMenuAtivo(false);
    useZapBotStore.getState().setTituloMenu("Atendimento");

    expect(useZapBotStore.getState().menuAtivo).toBe(false);
    expect(useZapBotStore.getState().tituloMenu).toBe("Atendimento");
  });

  it("numera novo item a partir do maior numero existente", () => {
    useZapBotStore.getState().adicionarItemMenu("  Promocoes  ", "  Veja as ofertas  ");

    const item = useZapBotStore.getState().itensMenu.at(-1);
    expect(item).toMatchObject({
      numero: 5,
      texto: "Promocoes",
      resposta: "Veja as ofertas",
      ativo: true,
    });
  });

  it("renumera os itens em sequencia ao remover", () => {
    const segundo = useZapBotStore.getState().itensMenu[1];

    useZapBotStore.getState().removerItemMenu(segundo.id);

    const itens = useZapBotStore.getState().itensMenu;
    expect(itens).toHaveLength(3);
    expect(itens.map((i) => i.numero)).toEqual([1, 2, 3]);
    expect(itens.some((i) => i.id === segundo.id)).toBe(false);
  });

  it("edita e alterna um item do menu", () => {
    const primeiro = useZapBotStore.getState().itensMenu[0];

    useZapBotStore.getState().editarItemMenu(primeiro.id, " Horarios ", " 8h as 18h ");
    expect(useZapBotStore.getState().itensMenu[0]).toMatchObject({
      texto: "Horarios",
      resposta: "8h as 18h",
    });

    useZapBotStore.getState().toggleItemMenu(primeiro.id);
    expect(useZapBotStore.getState().itensMenu[0].ativo).toBe(false);
  });
});

describe("log de mensagens", () => {
  const mensagem = {
    numero: "11999999999",
    nome: "Ana",
    tipo: "recebida" as const,
    conteudo: "menu",
    data: "15/01/2025",
    hora: "10:00",
  };

  it("insere a mensagem mais recente no inicio com id gerado", () => {
    useZapBotStore.getState().adicionarMensagem({ ...mensagem, conteudo: "primeira" });
    useZapBotStore.getState().adicionarMensagem({ ...mensagem, conteudo: "segunda" });

    const mensagens = useZapBotStore.getState().mensagens;
    expect(mensagens.map((m) => m.conteudo)).toEqual(["segunda", "primeira"]);
    expect(mensagens[0].id).toMatch(/^\d+-[a-z0-9]+$/);
  });

  it("mantem no maximo 200 mensagens", () => {
    for (let i = 0; i < 205; i++) {
      useZapBotStore.getState().adicionarMensagem({ ...mensagem, conteudo: `msg-${i}` });
    }

    const mensagens = useZapBotStore.getState().mensagens;
    expect(mensagens).toHaveLength(200);
    expect(mensagens[0].conteudo).toBe("msg-204");
  });

  it("limpa o log", () => {
    useZapBotStore.getState().adicionarMensagem(mensagem);
    useZapBotStore.getState().limparLog();

    expect(useZapBotStore.getState().mensagens).toEqual([]);
  });
});

describe("resetar", () => {
  it("volta ao estado inicial", () => {
    const store = useZapBotStore.getState();
    store.configurarConexao("http://api", "loja", "chave");
    store.setConectado(true);
    store.adicionarResposta("entrega", "Em 1h");
    store.adicionarMensagem({
      numero: "1",
      nome: "Ana",
      tipo: "enviada",
      conteudo: "oi",
      data: "15/01/2025",
      hora: "10:00",
    });

    useZapBotStore.getState().resetar();

    expect(useZapBotStore.getState()).toMatchObject({
      apiUrl: "",
      instanceName: "",
      apiKey: "",
      conectado: false,
      mensagens: [],
    });
    expect(useZapBotStore.getState().respostas).toHaveLength(5);
  });
});

describe("persistencia", () => {
  it("grava o estado no localStorage sob a chave zapfacil_zapbot", () => {
    useZapBotStore.getState().setTituloMenu("Persistido");

    const bruto = localStorage.getItem("zapfacil_zapbot");
    expect(bruto).not.toBeNull();
    expect(JSON.parse(bruto as string).state.tituloMenu).toBe("Persistido");
  });
});
