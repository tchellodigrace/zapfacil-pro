import { afterEach, beforeEach, describe, expect, it } from "bun:test";
import { useERPStore } from "@/hooks/use-erp-store";
import type { Agendamento, Despesa, Venda } from "@/types";

const EMPRESA_VAZIA = {
  nome: "",
  endereco: "",
  telefone: "",
  logoBase64: "",
  linkBaseMercadoPago: "",
};

function lerStorage<T>(chave: string): T {
  return JSON.parse(localStorage.getItem(`zapfacil_${chave}`) as string) as T;
}

function criarVenda(overrides: Partial<Venda> = {}): Venda {
  return {
    id: "v1",
    empresa: "Salao",
    endereco: "Rua 1",
    telefone: "11999999999",
    cliente: "Ana",
    docCliente: "",
    itens: [],
    valor: 100,
    desconto: 0,
    acrescimo: 0,
    total: 100,
    formaPagamento: "PIX",
    status: "PAGO",
    chavePix: "",
    colaboradorId: "",
    colaboradorNome: "",
    data: "15/01/2025",
    hora: "10:00",
    timestamp: 1736938800000,
    ...overrides,
  };
}

function criarAgendamento(overrides: Partial<Agendamento> = {}): Agendamento {
  return {
    id: "a1",
    clienteNome: "Ana",
    clienteTelefone: "11999999999",
    servicoNome: "Corte",
    colaboradorId: "",
    colaboradorNome: "",
    data: "2025-01-15",
    hora: "10:00",
    duracaoMinutos: 30,
    valor: 50,
    status: "AGENDADO",
    observacoes: "",
    criadoEm: "2025-01-10T10:00:00.000Z",
    timestamp: 1736938800000,
    ...overrides,
  };
}

function criarDespesa(overrides: Partial<Despesa> = {}): Despesa {
  return {
    id: "d1",
    descricao: "Aluguel",
    categoria: "ALUGUEL",
    valor: 1500,
    data: "2025-01-05",
    recorrente: true,
    observacoes: "",
    timestamp: 1736038800000,
    ...overrides,
  };
}

beforeEach(() => {
  localStorage.clear();
  useERPStore.setState({
    empresa: { ...EMPRESA_VAZIA },
    chavesPix: [],
    servicos: [],
    clientes: [],
    vendas: [],
    agendamentos: [],
    despesas: [],
    colaboradores: [],
  });
});

describe("empresa", () => {
  it("mescla dados parciais e persiste", () => {
    useERPStore.getState().atualizarEmpresa({ nome: "Salao Ana", telefone: "1199" });

    expect(useERPStore.getState().empresa).toEqual({
      ...EMPRESA_VAZIA,
      nome: "Salao Ana",
      telefone: "1199",
    });
    expect(lerStorage<typeof EMPRESA_VAZIA>("empresa").nome).toBe("Salao Ana");
  });

  it("salva e remove a logo sem afetar os outros campos", () => {
    useERPStore.getState().atualizarEmpresa({ nome: "Salao Ana" });
    useERPStore.getState().salvarLogo("data:image/png;base64,AAA");
    expect(useERPStore.getState().empresa.logoBase64).toBe("data:image/png;base64,AAA");

    useERPStore.getState().removerLogo();
    expect(useERPStore.getState().empresa.logoBase64).toBe("");
    expect(useERPStore.getState().empresa.nome).toBe("Salao Ana");
    expect(lerStorage<typeof EMPRESA_VAZIA>("empresa").logoBase64).toBe("");
  });
});

describe("chaves pix", () => {
  it("marca a primeira chave como ativa e as seguintes como inativas", () => {
    expect(useERPStore.getState().adicionarChavePix("CPF", " 529.982.247-25 ")).toBe(true);
    expect(useERPStore.getState().adicionarChavePix("E-mail", "a@b.com")).toBe(true);

    const chaves = useERPStore.getState().chavesPix;
    expect(chaves).toHaveLength(2);
    expect(chaves[0]).toMatchObject({ tipo: "CPF", valor: "529.982.247-25", ativa: true });
    expect(chaves[1].ativa).toBe(false);
    expect(useERPStore.getState().obterChavePixAtiva()?.tipo).toBe("CPF");
  });

  it("rejeita chave em branco", () => {
    expect(useERPStore.getState().adicionarChavePix("CPF", "   ")).toBe(false);
    expect(useERPStore.getState().chavesPix).toHaveLength(0);
  });

  it("troca a chave ativa deixando apenas uma ativa", () => {
    useERPStore.getState().adicionarChavePix("CPF", "111");
    useERPStore.getState().adicionarChavePix("E-mail", "a@b.com");
    const segunda = useERPStore.getState().chavesPix[1];

    useERPStore.getState().definirChavePixAtiva(segunda.id);

    expect(useERPStore.getState().chavesPix.filter((c) => c.ativa)).toEqual([
      { ...segunda, ativa: true },
    ]);
  });

  it("promove a primeira chave restante ao remover a ativa", () => {
    useERPStore.getState().adicionarChavePix("CPF", "111");
    useERPStore.getState().adicionarChavePix("E-mail", "a@b.com");
    const ativa = useERPStore.getState().chavesPix[0];

    useERPStore.getState().removerChavePix(ativa.id);

    const restantes = useERPStore.getState().chavesPix;
    expect(restantes).toHaveLength(1);
    expect(restantes[0].ativa).toBe(true);
    expect(lerStorage<{ ativa: boolean }[]>("chavesPix")[0].ativa).toBe(true);
  });

  it("nao promove nada quando a chave removida era inativa", () => {
    useERPStore.getState().adicionarChavePix("CPF", "111");
    useERPStore.getState().adicionarChavePix("E-mail", "a@b.com");
    const inativa = useERPStore.getState().chavesPix[1];

    useERPStore.getState().removerChavePix(inativa.id);

    expect(useERPStore.getState().chavesPix.map((c) => c.valor)).toEqual(["111"]);
    expect(useERPStore.getState().obterChavePixAtiva()?.valor).toBe("111");
  });

  it("remove a ultima chave sem erro e sem chave ativa", () => {
    useERPStore.getState().adicionarChavePix("CPF", "111");
    const unica = useERPStore.getState().chavesPix[0];

    useERPStore.getState().removerChavePix(unica.id);

    expect(useERPStore.getState().chavesPix).toEqual([]);
    expect(useERPStore.getState().obterChavePixAtiva()).toBeUndefined();
  });
});

describe("servicos", () => {
  it("adiciona, edita e remove com trim no nome", () => {
    useERPStore.getState().adicionarServico("  Corte  ", 30);
    const servico = useERPStore.getState().servicos[0];
    expect(servico).toMatchObject({ nome: "Corte", valor: 30 });

    useERPStore.getState().editarServico(servico.id, "  Corte + Barba ", 45);
    expect(useERPStore.getState().servicos[0]).toMatchObject({
      nome: "Corte + Barba",
      valor: 45,
    });

    useERPStore.getState().removerServico(servico.id);
    expect(useERPStore.getState().servicos).toEqual([]);
    expect(lerStorage<unknown[]>("servicos")).toEqual([]);
  });

  it("ignora edicao de id inexistente", () => {
    useERPStore.getState().adicionarServico("Corte", 30);
    useERPStore.getState().editarServico("nao-existe", "Outro", 99);
    expect(useERPStore.getState().servicos[0]).toMatchObject({ nome: "Corte", valor: 30 });
  });
});

describe("clientes", () => {
  it("adiciona aplicando trim e registrando criadoEm", () => {
    useERPStore.getState().adicionarCliente("  Ana  ", " 529.982.247-25 ", " 1199 ", " a@b.com ");

    const cliente = useERPStore.getState().clientes[0];
    expect(cliente).toMatchObject({
      nome: "Ana",
      documento: "529.982.247-25",
      telefone: "1199",
      email: "a@b.com",
    });
    expect(Number.isNaN(Date.parse(cliente.criadoEm))).toBe(false);
  });

  it("edita mantendo criadoEm e remove", () => {
    useERPStore.getState().adicionarCliente("Ana", "1", "1199", "a@b.com");
    const cliente = useERPStore.getState().clientes[0];

    useERPStore.getState().editarCliente(cliente.id, " Ana Maria ", "2", "1188", "ana@b.com");
    const editado = useERPStore.getState().clientes[0];
    expect(editado).toMatchObject({ nome: "Ana Maria", documento: "2", telefone: "1188" });
    expect(editado.criadoEm).toBe(cliente.criadoEm);

    useERPStore.getState().removerCliente(cliente.id);
    expect(useERPStore.getState().clientes).toEqual([]);
  });
});

describe("vendas", () => {
  it("insere a venda mais recente no inicio da lista", () => {
    useERPStore.getState().adicionarVenda(criarVenda({ id: "v1" }));
    useERPStore.getState().adicionarVenda(criarVenda({ id: "v2" }));

    expect(useERPStore.getState().vendas.map((v) => v.id)).toEqual(["v2", "v1"]);
    expect(lerStorage<Venda[]>("vendas").map((v) => v.id)).toEqual(["v2", "v1"]);
  });

  it("remove por id", () => {
    useERPStore.getState().adicionarVenda(criarVenda({ id: "v1" }));
    useERPStore.getState().adicionarVenda(criarVenda({ id: "v2" }));

    useERPStore.getState().removerVenda("v1");

    expect(useERPStore.getState().vendas.map((v) => v.id)).toEqual(["v2"]);
  });
});

describe("agendamentos", () => {
  it("adiciona no inicio, edita parcialmente e altera status", () => {
    useERPStore.getState().adicionarAgendamento(criarAgendamento({ id: "a1" }));
    useERPStore.getState().adicionarAgendamento(criarAgendamento({ id: "a2" }));
    expect(useERPStore.getState().agendamentos.map((a) => a.id)).toEqual(["a2", "a1"]);

    useERPStore.getState().editarAgendamento("a1", { hora: "14:00", valor: 80 });
    const editado = useERPStore.getState().agendamentos.find((a) => a.id === "a1");
    expect(editado).toMatchObject({ hora: "14:00", valor: 80, clienteNome: "Ana" });

    useERPStore.getState().alterarStatusAgendamento("a1", "CONCLUIDO");
    expect(useERPStore.getState().agendamentos.find((a) => a.id === "a1")?.status).toBe(
      "CONCLUIDO"
    );
    expect(useERPStore.getState().agendamentos.find((a) => a.id === "a2")?.status).toBe(
      "AGENDADO"
    );
  });

  it("remove por id e persiste", () => {
    useERPStore.getState().adicionarAgendamento(criarAgendamento({ id: "a1" }));
    useERPStore.getState().removerAgendamento("a1");

    expect(useERPStore.getState().agendamentos).toEqual([]);
    expect(lerStorage<unknown[]>("agendamentos")).toEqual([]);
  });
});

describe("despesas", () => {
  it("adiciona no inicio, edita e remove", () => {
    useERPStore.getState().adicionarDespesa(criarDespesa({ id: "d1" }));
    useERPStore.getState().adicionarDespesa(criarDespesa({ id: "d2", descricao: "Energia" }));
    expect(useERPStore.getState().despesas.map((d) => d.id)).toEqual(["d2", "d1"]);

    useERPStore.getState().editarDespesa("d1", { valor: 1600, recorrente: false });
    expect(useERPStore.getState().despesas.find((d) => d.id === "d1")).toMatchObject({
      valor: 1600,
      recorrente: false,
      descricao: "Aluguel",
    });

    useERPStore.getState().removerDespesa("d2");
    expect(useERPStore.getState().despesas.map((d) => d.id)).toEqual(["d1"]);
  });
});

describe("colaboradores", () => {
  it("adiciona ativo por padrao com campos normalizados", () => {
    useERPStore.getState().adicionarColaborador(" Bruno ", " 1199 ", " Barbeiro ", 20);

    const colaborador = useERPStore.getState().colaboradores[0];
    expect(colaborador).toMatchObject({
      nome: "Bruno",
      telefone: "1199",
      especialidade: "Barbeiro",
      comissaoPercentual: 20,
      ativo: true,
    });
  });

  it("edita, alterna ativo e remove", () => {
    useERPStore.getState().adicionarColaborador("Bruno", "1199", "Barbeiro", 20);
    const { id } = useERPStore.getState().colaboradores[0];

    useERPStore.getState().editarColaborador(id, " Bruno S ", "1188", " Cabeleireiro ", 30);
    expect(useERPStore.getState().colaboradores[0]).toMatchObject({
      nome: "Bruno S",
      especialidade: "Cabeleireiro",
      comissaoPercentual: 30,
      ativo: true,
    });

    useERPStore.getState().toggleColaboradorAtivo(id);
    expect(useERPStore.getState().colaboradores[0].ativo).toBe(false);
    useERPStore.getState().toggleColaboradorAtivo(id);
    expect(useERPStore.getState().colaboradores[0].ativo).toBe(true);

    useERPStore.getState().removerColaborador(id);
    expect(useERPStore.getState().colaboradores).toEqual([]);
  });
});

describe("backup", () => {
  it("exporta os dados atuais na versao 12.0", () => {
    useERPStore.getState().atualizarEmpresa({ nome: "Salao Ana" });
    useERPStore.getState().adicionarServico("Corte", 30);
    useERPStore.getState().adicionarVenda(criarVenda());

    const backup = JSON.parse(useERPStore.getState().exportarBackup());

    expect(backup.versao).toBe("12.0");
    expect(Number.isNaN(Date.parse(backup.exportadoEm))).toBe(false);
    expect(backup.empresa.nome).toBe("Salao Ana");
    expect(backup.servicos).toHaveLength(1);
    expect(backup.vendas).toHaveLength(1);
    expect(backup.agendamentos).toEqual([]);
  });

  it("importa backup completo sobrescrevendo o estado e o storage", () => {
    const backup = {
      versao: "12.0",
      exportadoEm: new Date().toISOString(),
      empresa: { ...EMPRESA_VAZIA, nome: "Importada" },
      chavesPix: [{ id: "p1", tipo: "CPF", valor: "111", ativa: true }],
      servicos: [{ id: "s1", nome: "Corte", valor: 30 }],
      clientes: [],
      vendas: [criarVenda()],
      agendamentos: [criarAgendamento()],
      despesas: [criarDespesa()],
      colaboradores: [],
    };

    expect(useERPStore.getState().importarBackup(JSON.stringify(backup))).toBe(true);
    expect(useERPStore.getState().empresa.nome).toBe("Importada");
    expect(useERPStore.getState().servicos).toHaveLength(1);
    expect(useERPStore.getState().vendas).toHaveLength(1);
    expect(lerStorage<{ nome: string }>("empresa").nome).toBe("Importada");
  });

  it("preenche listas ausentes do backup com arrays vazios", () => {
    const backup = {
      versao: "10.0",
      empresa: { ...EMPRESA_VAZIA, nome: "Antiga" },
    };

    expect(useERPStore.getState().importarBackup(JSON.stringify(backup))).toBe(true);
    const state = useERPStore.getState();
    expect(state.chavesPix).toEqual([]);
    expect(state.agendamentos).toEqual([]);
    expect(state.despesas).toEqual([]);
    expect(state.colaboradores).toEqual([]);
  });

  it("rejeita json invalido ou sem versao mantendo o estado", () => {
    useERPStore.getState().atualizarEmpresa({ nome: "Atual" });

    expect(useERPStore.getState().importarBackup("{ invalido")).toBe(false);
    expect(useERPStore.getState().importarBackup(JSON.stringify({ empresa: {} }))).toBe(false);
    expect(useERPStore.getState().empresa.nome).toBe("Atual");
  });
});

describe("persistencia resiliente", () => {
  it("mantem o estado em memoria quando o localStorage falha ao gravar", () => {
    const setItemOriginal = localStorage.setItem;
    localStorage.setItem = () => {
      throw new Error("quota excedida");
    };

    try {
      useERPStore.getState().adicionarServico("Corte", 30);
      expect(useERPStore.getState().servicos).toHaveLength(1);
    } finally {
      localStorage.setItem = setItemOriginal;
    }
  });
});

describe("inicializarLogoPadrao", () => {
  const originais = {
    fetch: globalThis.fetch,
    createImageBitmap: globalThis.createImageBitmap,
    createElement: document.createElement,
  };

  function prepararCanvas(largura: number, altura: number) {
    let dimensoes = { width: 0, height: 0 };
    globalThis.fetch = (async () =>
      new Response(new Blob(["logo"], { type: "image/png" }))) as unknown as typeof fetch;
    globalThis.createImageBitmap = (async () => ({
      width: largura,
      height: altura,
    })) as unknown as typeof createImageBitmap;

    document.createElement = ((tag: string, opcoes?: ElementCreationOptions) => {
      if (tag === "canvas") {
        return {
          set width(valor: number) {
            dimensoes.width = valor;
          },
          get width() {
            return dimensoes.width;
          },
          set height(valor: number) {
            dimensoes.height = valor;
          },
          get height() {
            return dimensoes.height;
          },
          getContext: () => ({
            imageSmoothingEnabled: false,
            imageSmoothingQuality: "low",
            drawImage: () => {},
          }),
          toDataURL: () => "data:image/png;base64,LOGO",
        } as unknown as HTMLCanvasElement;
      }
      return originais.createElement.call(document, tag, opcoes);
    }) as typeof document.createElement;

    return () => dimensoes;
  }

  afterEach(() => {
    globalThis.fetch = originais.fetch;
    globalThis.createImageBitmap = originais.createImageBitmap;
    document.createElement = originais.createElement;
  });

  it("gera a logo padrao redimensionada e persiste na empresa", async () => {
    const lerDimensoes = prepararCanvas(1600, 800);

    await useERPStore.getState().inicializarLogoPadrao();

    expect(useERPStore.getState().empresa.logoBase64).toBe("data:image/png;base64,LOGO");
    expect(lerDimensoes()).toEqual({ width: 800, height: 400 });
    expect(lerStorage<{ logoBase64: string }>("empresa").logoBase64).toBe(
      "data:image/png;base64,LOGO"
    );
  });

  it("reutiliza a logo em cache sem baixar novamente", async () => {
    prepararCanvas(400, 400);
    let chamadas = 0;
    const fetchComContagem = globalThis.fetch;
    globalThis.fetch = ((...args: Parameters<typeof fetch>) => {
      chamadas += 1;
      return fetchComContagem(...args);
    }) as unknown as typeof fetch;

    await useERPStore.getState().inicializarLogoPadrao();
    useERPStore.setState({ empresa: { ...EMPRESA_VAZIA } });
    await useERPStore.getState().inicializarLogoPadrao();

    expect(useERPStore.getState().empresa.logoBase64).toBe("data:image/png;base64,LOGO");
    expect(chamadas).toBeLessThanOrEqual(1);
  });

  it("nao sobrescreve uma logo ja definida", async () => {
    prepararCanvas(400, 400);
    useERPStore.getState().salvarLogo("data:image/png;base64,ATUAL");

    await useERPStore.getState().inicializarLogoPadrao();

    expect(useERPStore.getState().empresa.logoBase64).toBe("data:image/png;base64,ATUAL");
  });
});
