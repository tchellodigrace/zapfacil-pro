import { afterEach, beforeEach, describe, expect, it } from "bun:test";
import { useZapBotProStore } from "@/hooks/use-zapbot-pro-store";

const ESTADO_LIMPO = {
  configEvolution: {
    apiUrl: "http://localhost:8080",
    apiKey: "",
    instanceName: "zapbot-pro",
  },
  conectado: false,
  qrCodeBase64: null,
  statusConexao: "desconectado" as const,
  chatbotAtivo: false,
  mensagensLog: [],
  totalEnviadas: 0,
  totalRecebidas: 0,
  totalAutomaticas: 0,
};

const fetchOriginal = globalThis.fetch;

function menuBase() {
  return [
    {
      id: "m1",
      numero: "1",
      titulo: "Horarios",
      resposta: "8h as 18h",
      submenu: [],
      ativo: true,
    },
    {
      id: "m2",
      numero: "2",
      titulo: "Servicos",
      resposta: "Lista de servicos",
      submenu: [
        { id: "s1", numero: "2.1", titulo: "Corte", resposta: "R$ 30", ativo: true },
      ],
      ativo: true,
    },
  ];
}

beforeEach(() => {
  localStorage.clear();
  useZapBotProStore.setState({ ...ESTADO_LIMPO, menuItems: menuBase() });
});

afterEach(() => {
  globalThis.fetch = fetchOriginal;
});

describe("configuracao da Evolution API", () => {
  it("mescla apenas os campos informados", () => {
    useZapBotProStore.getState().setConfigEvolution({ apiKey: "chave" });

    expect(useZapBotProStore.getState().configEvolution).toEqual({
      apiUrl: "http://localhost:8080",
      apiKey: "chave",
      instanceName: "zapbot-pro",
    });
  });
});

describe("status de conexao", () => {
  it("marca conectado apenas no status conectado", () => {
    useZapBotProStore.getState().setStatusConexao("conectando");
    expect(useZapBotProStore.getState()).toMatchObject({
      statusConexao: "conectando",
      conectado: false,
    });

    useZapBotProStore.getState().setStatusConexao("conectado");
    expect(useZapBotProStore.getState().conectado).toBe(true);

    useZapBotProStore.getState().setStatusConexao("erro");
    expect(useZapBotProStore.getState().conectado).toBe(false);
  });

  it("armazena e limpa o qr code", () => {
    useZapBotProStore.getState().setQrCode("base64-qr");
    expect(useZapBotProStore.getState().qrCodeBase64).toBe("base64-qr");

    useZapBotProStore.getState().setQrCode(null);
    expect(useZapBotProStore.getState().qrCodeBase64).toBeNull();
  });
});

describe("chatbot", () => {
  it("atualiza flag e mensagens", () => {
    const store = useZapBotProStore.getState();
    store.setChatbotAtivo(true);
    store.setMensagemBoasVindas("Bem-vindo!");
    store.setMensagemPadrao("Nao entendi");

    expect(useZapBotProStore.getState()).toMatchObject({
      chatbotAtivo: true,
      mensagemBoasVindas: "Bem-vindo!",
      mensagemPadrao: "Nao entendi",
    });
  });
});

describe("itens de menu", () => {
  it("adiciona item com submenu vazio e id gerado", () => {
    useZapBotProStore.getState().addMenuItem({
      numero: "3",
      titulo: "Promocoes",
      resposta: "Confira",
      ativo: true,
    });

    const item = useZapBotProStore.getState().menuItems.at(-1)!;
    expect(item).toMatchObject({ numero: "3", titulo: "Promocoes", submenu: [] });
    expect(item.id).toMatch(/^\d+-[a-z0-9]+$/);
  });

  it("atualiza apenas o item informado", () => {
    useZapBotProStore.getState().updateMenuItem("m1", { titulo: "Horario novo", ativo: false });

    const itens = useZapBotProStore.getState().menuItems;
    expect(itens[0]).toMatchObject({
      titulo: "Horario novo",
      ativo: false,
      resposta: "8h as 18h",
    });
    expect(itens[1].titulo).toBe("Servicos");
  });

  it("remove item por id", () => {
    useZapBotProStore.getState().removeMenuItem("m1");

    expect(useZapBotProStore.getState().menuItems.map((m) => m.id)).toEqual(["m2"]);
  });

  it("ignora atualizacao e remocao de id inexistente", () => {
    useZapBotProStore.getState().updateMenuItem("nao-existe", { titulo: "X" });
    useZapBotProStore.getState().removeMenuItem("nao-existe");

    expect(useZapBotProStore.getState().menuItems).toHaveLength(2);
  });
});

describe("submenus", () => {
  it("adiciona submenu somente no item alvo", () => {
    useZapBotProStore.getState().addSubmenuItem("m1", {
      numero: "1.1",
      titulo: "Sabado",
      resposta: "8h as 12h",
      ativo: true,
    });

    const itens = useZapBotProStore.getState().menuItems;
    expect(itens[0].submenu).toHaveLength(1);
    expect(itens[0].submenu[0]).toMatchObject({ numero: "1.1", titulo: "Sabado" });
    expect(itens[1].submenu).toHaveLength(1);
  });

  it("atualiza e remove submenu por id", () => {
    useZapBotProStore.getState().updateSubmenuItem("m2", "s1", { resposta: "R$ 35" });
    expect(useZapBotProStore.getState().menuItems[1].submenu[0]).toMatchObject({
      titulo: "Corte",
      resposta: "R$ 35",
    });

    useZapBotProStore.getState().removeSubmenuItem("m2", "s1");
    expect(useZapBotProStore.getState().menuItems[1].submenu).toEqual([]);
  });

  it("ignora submenu de item inexistente", () => {
    useZapBotProStore.getState().addSubmenuItem("nao-existe", {
      numero: "9.1",
      titulo: "X",
      resposta: "Y",
      ativo: true,
    });

    expect(
      useZapBotProStore.getState().menuItems.flatMap((m) => m.submenu)
    ).toHaveLength(1);
  });
});

describe("log e estatisticas", () => {
  const mensagem = {
    numero: "11999999999",
    nome: "Ana",
    texto: "oi",
    tipo: "recebida" as const,
    data: "2025-01-15T10:00:00.000Z",
    instancia: "zapbot-pro",
  };

  it("insere no inicio e limita a 200 registros", () => {
    for (let i = 0; i < 201; i++) {
      useZapBotProStore.getState().addMensagemLog({ ...mensagem, texto: `msg-${i}` });
    }

    const log = useZapBotProStore.getState().mensagensLog;
    expect(log).toHaveLength(200);
    expect(log[0].texto).toBe("msg-200");
  });

  it("limpa o log", () => {
    useZapBotProStore.getState().addMensagemLog(mensagem);
    useZapBotProStore.getState().limparMensagens();

    expect(useZapBotProStore.getState().mensagensLog).toEqual([]);
  });

  it("conta automatica tambem como enviada", () => {
    const store = useZapBotProStore.getState();
    store.incrementarStats("enviada");
    store.incrementarStats("recebida");
    store.incrementarStats("automatica");

    expect(useZapBotProStore.getState()).toMatchObject({
      totalEnviadas: 2,
      totalRecebidas: 1,
      totalAutomaticas: 1,
    });
  });
});

describe("conectar", () => {
  it("guarda o qr code retornado pela api mantendo status conectando", async () => {
    globalThis.fetch = (async () =>
      new Response(JSON.stringify({ qrCode: "qr-base64" }), {
        status: 200,
      })) as unknown as typeof fetch;

    await useZapBotProStore.getState().conectar();

    expect(useZapBotProStore.getState()).toMatchObject({
      qrCodeBase64: "qr-base64",
      statusConexao: "conectando",
      conectado: false,
    });
  });

  it("marca conectado quando a api responde connected", async () => {
    globalThis.fetch = (async () =>
      new Response(JSON.stringify({ connected: true }), { status: 200 })) as unknown as typeof fetch;

    await useZapBotProStore.getState().conectar();

    expect(useZapBotProStore.getState()).toMatchObject({
      statusConexao: "conectado",
      conectado: true,
      qrCodeBase64: null,
    });
  });

  it("envia a configuracao atual no corpo da requisicao", async () => {
    let corpo = "";
    globalThis.fetch = (async (_url: string, init: RequestInit) => {
      corpo = String(init.body);
      return new Response(JSON.stringify({ qrCode: "qr" }), { status: 200 });
    }) as unknown as typeof fetch;

    useZapBotProStore.getState().setConfigEvolution({ apiKey: "chave" });
    await useZapBotProStore.getState().conectar();

    expect(JSON.parse(corpo)).toEqual({
      apiUrl: "http://localhost:8080",
      apiKey: "chave",
      instanceName: "zapbot-pro",
    });
  });

  it("cai no modo demonstracao quando a api falha", async () => {
    globalThis.fetch = (async () => new Response("erro", { status: 500 })) as unknown as typeof fetch;

    await useZapBotProStore.getState().conectar();

    expect(useZapBotProStore.getState()).toMatchObject({
      statusConexao: "conectado",
      conectado: true,
      qrCodeBase64: null,
    });
  });
});

describe("desconectar", () => {
  it("limpa conexao e qr code", () => {
    useZapBotProStore.setState({
      statusConexao: "conectado",
      conectado: true,
      qrCodeBase64: "qr",
    });

    useZapBotProStore.getState().desconectar();

    expect(useZapBotProStore.getState()).toMatchObject({
      statusConexao: "desconectado",
      conectado: false,
      qrCodeBase64: null,
    });
  });
});

describe("persistencia", () => {
  it("persiste apenas os campos do partialize", () => {
    useZapBotProStore.getState().setChatbotAtivo(true);
    useZapBotProStore.getState().addMensagemLog({
      numero: "1",
      nome: "Ana",
      texto: "oi",
      tipo: "enviada",
      data: "2025-01-15T10:00:00.000Z",
      instancia: "zapbot-pro",
    });

    const persistido = JSON.parse(localStorage.getItem("zapbot-pro-storage") as string).state;
    expect(persistido.chatbotAtivo).toBe(true);
    expect(persistido.mensagensLog).toBeUndefined();
    expect(persistido.conectado).toBeUndefined();
  });
});
