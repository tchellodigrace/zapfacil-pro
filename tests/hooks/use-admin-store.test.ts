import { afterEach, beforeEach, describe, expect, it, jest } from "bun:test";
import {
  criarSessaoAdmin,
  destruirSessaoAdmin,
  useAdminStore,
  verificarSessaoAdmin,
  type Cobranca,
  type SistemaCliente,
} from "@/hooks/use-admin-store";

function lerStorage<T>(chave: string): T {
  return JSON.parse(localStorage.getItem(`zapfacil_admin_${chave}`) as string) as T;
}

function dadosSistema(
  overrides: Partial<Omit<SistemaCliente, "id" | "criadoEm">> = {}
): Omit<SistemaCliente, "id" | "criadoEm"> {
  return {
    empresa: "Salao Ana",
    responsavel: "Ana",
    telefone: "11999999999",
    email: "ana@salao.com",
    cidade: "Sao Paulo",
    dataInstalacao: "2025-01-02",
    dataVencimento: "2025-01-10",
    status: "ATIVO",
    plano: "PRO",
    tipoLicenca: "ALUGUEL",
    valorMensal: 99,
    valorAquisicao: 0,
    taxaInstalacao: 0,
    observacoes: "",
    zapbotAtivo: false,
    disparoAtivo: false,
    funilAtivo: false,
    fluxosAtivo: false,
    dadosRegistro: null,
    ...overrides,
  };
}

function dadosCobranca(overrides: Partial<Omit<Cobranca, "id" | "criadoEm">> = {}) {
  return {
    sistemaId: "s1",
    sistemaNome: "Salao Ana",
    tipo: "MENSALIDADE" as const,
    descricao: "Mensalidade - janeiro",
    valor: 99,
    dataVencimento: "2025-01-10",
    dataPagamento: null,
    status: "PENDENTE" as const,
    formaPagamento: null,
    observacoes: "",
    ...overrides,
  };
}

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  useAdminStore.setState({
    adminCredenciais: { usuario: "admin", senha: "zapfacil123" },
    emailRecuperacao: "",
    primeiroAcesso: false,
    dadosGestor: null,
    sistemas: [],
    cobrancas: [],
    pedidosRecuperacao: [],
  });
});

describe("credenciais admin", () => {
  it("normaliza usuario ao configurar", () => {
    useAdminStore.getState().configurarAdmin("  Gestor  ", "senha123");

    expect(useAdminStore.getState().adminCredenciais).toEqual({
      usuario: "gestor",
      senha: "senha123",
    });
    expect(lerStorage<{ usuario: string }>("credenciais").usuario).toBe("gestor");
  });

  it("altera a senha somente com a senha atual correta", () => {
    expect(useAdminStore.getState().alterarSenha("errada", "nova")).toBe(false);
    expect(useAdminStore.getState().adminCredenciais?.senha).toBe("zapfacil123");

    expect(useAdminStore.getState().alterarSenha("zapfacil123", "nova")).toBe(true);
    expect(useAdminStore.getState().adminCredenciais).toEqual({
      usuario: "admin",
      senha: "nova",
    });
  });

  it("falha ao alterar senha sem credenciais carregadas", () => {
    useAdminStore.setState({ adminCredenciais: null });
    expect(useAdminStore.getState().alterarSenha("zapfacil123", "nova")).toBe(false);
  });

  it("reseta a senha preservando o usuario", () => {
    useAdminStore.getState().configurarAdmin("gestor", "antiga");
    useAdminStore.getState().resetarSenhaAdmin("recuperada");

    expect(useAdminStore.getState().adminCredenciais).toEqual({
      usuario: "gestor",
      senha: "recuperada",
    });
  });

  it("usa o usuario padrao ao resetar sem credenciais", () => {
    useAdminStore.setState({ adminCredenciais: null });
    useAdminStore.getState().resetarSenhaAdmin("recuperada");

    expect(useAdminStore.getState().adminCredenciais).toEqual({
      usuario: "admin",
      senha: "recuperada",
    });
  });

  it("normaliza o email de recuperacao", () => {
    useAdminStore.getState().configurarEmailRecuperacao("  Gestor@Empresa.COM ");
    expect(useAdminStore.getState().emailRecuperacao).toBe("gestor@empresa.com");
  });
});

describe("primeiro acesso", () => {
  it("grava credenciais, gestor e email normalizados", () => {
    useAdminStore.getState().configurarPrimeiroAcesso({
      usuario: " Gestor ",
      senha: "s3nha",
      nome: " Ana Maria ",
      email: " ANA@empresa.com ",
      telefone: " 1199 ",
      emailRecuperacao: " Recupera@Empresa.com ",
    });

    const state = useAdminStore.getState();
    expect(state.adminCredenciais).toEqual({ usuario: "gestor", senha: "s3nha" });
    expect(state.dadosGestor).toEqual({
      nome: "Ana Maria",
      email: "ana@empresa.com",
      telefone: "1199",
    });
    expect(state.emailRecuperacao).toBe("recupera@empresa.com");
    expect(state.primeiroAcesso).toBe(true);
    expect(lerStorage<boolean>("primeiro_acesso")).toBe(true);
  });

  it("reseta a flag de primeiro acesso", () => {
    useAdminStore.setState({ primeiroAcesso: true });
    useAdminStore.getState().resetarPrimeiroAcesso();

    expect(useAdminStore.getState().primeiroAcesso).toBe(false);
    expect(lerStorage<boolean>("primeiro_acesso")).toBe(false);
  });
});

describe("sistemas", () => {
  it("adiciona no inicio com defaults e id gerado", () => {
    useAdminStore.getState().adicionarSistema(
      dadosSistema({ tipoLicenca: undefined as unknown as "ALUGUEL" })
    );

    const sistema = useAdminStore.getState().sistemas[0];
    expect(sistema.tipoLicenca).toBe("ALUGUEL");
    expect(sistema.valorAquisicao).toBe(0);
    expect(sistema.id).toMatch(/^\d+-[a-z0-9]+$/);
    expect(Number.isNaN(Date.parse(sistema.criadoEm))).toBe(false);
  });

  it("liga a flag global do zapbot ao cadastrar sistema com zapbot", () => {
    useAdminStore.getState().adicionarSistema(dadosSistema({ zapbotAtivo: true }));
    expect(localStorage.getItem("zapfacil_zapbot_habilitado")).toBe("true");
  });

  it("sincroniza a flag global ao editar zapbotAtivo", () => {
    useAdminStore.getState().adicionarSistema(dadosSistema());
    const { id } = useAdminStore.getState().sistemas[0];

    useAdminStore.getState().editarSistema(id, { zapbotAtivo: true });
    expect(localStorage.getItem("zapfacil_zapbot_habilitado")).toBe("true");

    useAdminStore.getState().editarSistema(id, { zapbotAtivo: false });
    expect(localStorage.getItem("zapfacil_zapbot_habilitado")).toBe("false");
  });

  it("nao toca a flag global em edicoes que nao envolvem zapbot", () => {
    useAdminStore.getState().adicionarSistema(dadosSistema());
    const { id } = useAdminStore.getState().sistemas[0];

    useAdminStore.getState().editarSistema(id, { cidade: "Campinas" });

    expect(localStorage.getItem("zapfacil_zapbot_habilitado")).toBeNull();
    expect(useAdminStore.getState().sistemas[0].cidade).toBe("Campinas");
  });

  it("remove o sistema junto com suas cobrancas", () => {
    useAdminStore.getState().adicionarSistema(dadosSistema());
    const { id } = useAdminStore.getState().sistemas[0];
    useAdminStore.getState().adicionarCobranca(dadosCobranca({ sistemaId: id }));
    useAdminStore.getState().adicionarCobranca(dadosCobranca({ sistemaId: "outro" }));

    useAdminStore.getState().removerSistema(id);

    expect(useAdminStore.getState().sistemas).toEqual([]);
    expect(useAdminStore.getState().cobrancas.map((c) => c.sistemaId)).toEqual(["outro"]);
    expect(lerStorage<Cobranca[]>("cobrancas")).toHaveLength(1);
  });

  it("altera o status apenas do sistema informado", () => {
    useAdminStore.getState().adicionarSistema(dadosSistema({ empresa: "A" }));
    useAdminStore.getState().adicionarSistema(dadosSistema({ empresa: "B" }));
    const alvo = useAdminStore.getState().sistemas[1];

    useAdminStore.getState().alterarStatus(alvo.id, "CANCELADO");

    const sistemas = useAdminStore.getState().sistemas;
    expect(sistemas.find((s) => s.id === alvo.id)?.status).toBe("CANCELADO");
    expect(sistemas.find((s) => s.id !== alvo.id)?.status).toBe("ATIVO");
  });
});

describe("salvarRegistroCliente", () => {
  const registro = {
    usuario: "ana",
    nomeEmpresa: "Salao Ana",
    telefone: "11999999999",
    email: "ana@salao.com",
    senha: "123",
    registradoEm: "2025-01-05T10:00:00.000Z",
  };

  it("vincula ao sistema existente com telefone igual", () => {
    useAdminStore.getState().adicionarSistema(dadosSistema({ responsavel: "" }));

    useAdminStore.getState().salvarRegistroCliente(registro);

    const sistemas = useAdminStore.getState().sistemas;
    expect(sistemas).toHaveLength(1);
    expect(sistemas[0].dadosRegistro).toEqual(registro);
    expect(sistemas[0].responsavel).toBe("ana");
  });

  it("vincula por nome de empresa ignorando caixa", () => {
    useAdminStore.getState().adicionarSistema(
      dadosSistema({ empresa: "SALAO ANA", telefone: "outro" })
    );

    useAdminStore.getState().salvarRegistroCliente(registro);

    expect(useAdminStore.getState().sistemas[0].dadosRegistro).toEqual(registro);
  });

  it("preserva o responsavel ja preenchido", () => {
    useAdminStore.getState().adicionarSistema(dadosSistema({ responsavel: "Ana Maria" }));

    useAdminStore.getState().salvarRegistroCliente(registro);

    expect(useAdminStore.getState().sistemas[0].responsavel).toBe("Ana Maria");
  });

  it("cria sistema TRIAL quando nenhum sistema corresponde", () => {
    useAdminStore.getState().salvarRegistroCliente(registro);

    const sistema = useAdminStore.getState().sistemas[0];
    expect(sistema).toMatchObject({
      empresa: "Salao Ana",
      responsavel: "ana",
      status: "TRIAL",
      plano: "PRO",
      tipoLicenca: "ALUGUEL",
      valorMensal: 0,
      observacoes: "Registro automatico via link",
      criadoEm: registro.registradoEm,
    });
    expect(sistema.dadosRegistro).toEqual(registro);
  });

  it("cria novo sistema quando o existente ja tem dadosRegistro", () => {
    useAdminStore.getState().adicionarSistema(
      dadosSistema({ dadosRegistro: { ...registro, usuario: "outro" } })
    );

    useAdminStore.getState().salvarRegistroCliente(registro);

    expect(useAdminStore.getState().sistemas).toHaveLength(2);
    expect(useAdminStore.getState().sistemas[0].status).toBe("TRIAL");
  });
});

describe("cobrancas", () => {
  it("adiciona no inicio com id e criadoEm", () => {
    useAdminStore.getState().adicionarCobranca(dadosCobranca({ descricao: "primeira" }));
    useAdminStore.getState().adicionarCobranca(dadosCobranca({ descricao: "segunda" }));

    const cobrancas = useAdminStore.getState().cobrancas;
    expect(cobrancas.map((c) => c.descricao)).toEqual(["segunda", "primeira"]);
    expect(Number.isNaN(Date.parse(cobrancas[0].criadoEm))).toBe(false);
  });

  it("edita, cancela e remove", () => {
    useAdminStore.getState().adicionarCobranca(dadosCobranca());
    const { id } = useAdminStore.getState().cobrancas[0];

    useAdminStore.getState().editarCobranca(id, { valor: 149, observacoes: "reajuste" });
    expect(useAdminStore.getState().cobrancas[0]).toMatchObject({
      valor: 149,
      observacoes: "reajuste",
      status: "PENDENTE",
    });

    useAdminStore.getState().cancelarCobranca(id);
    expect(useAdminStore.getState().cobrancas[0].status).toBe("CANCELADO");

    useAdminStore.getState().removerCobranca(id);
    expect(useAdminStore.getState().cobrancas).toEqual([]);
  });

  it("registra pagamento marcando como pago", () => {
    useAdminStore.getState().adicionarCobranca(dadosCobranca());
    const { id } = useAdminStore.getState().cobrancas[0];

    useAdminStore.getState().registrarPagamento(id, "2025-01-09", "PIX");

    expect(useAdminStore.getState().cobrancas[0]).toMatchObject({
      status: "PAGO",
      dataPagamento: "2025-01-09",
      formaPagamento: "PIX",
    });
    expect(lerStorage<Cobranca[]>("cobrancas")[0].status).toBe("PAGO");
  });

  it("filtra cobrancas por sistema", () => {
    useAdminStore.getState().adicionarCobranca(dadosCobranca({ sistemaId: "s1" }));
    useAdminStore.getState().adicionarCobranca(dadosCobranca({ sistemaId: "s2" }));

    expect(useAdminStore.getState().getCobrancasBySistema("s1")).toHaveLength(1);
    expect(useAdminStore.getState().getCobrancasBySistema("s3")).toEqual([]);
  });
});

describe("geracao automatica de cobrancas", () => {
  afterEach(() => {
    jest.useRealTimers();
  });

  it("gera mensalidade no proximo mes quando o dia de vencimento ja passou", () => {
    jest.useFakeTimers({ now: new Date(2025, 0, 20, 12, 0, 0) });
    useAdminStore.getState().adicionarSistema(
      dadosSistema({ dataVencimento: "2025-01-10", valorMensal: 99 })
    );
    const { id } = useAdminStore.getState().sistemas[0];

    useAdminStore.getState().gerarCobrancaMensal(id);

    const cobranca = useAdminStore.getState().cobrancas[0];
    expect(cobranca).toMatchObject({
      tipo: "MENSALIDADE",
      valor: 99,
      status: "PENDENTE",
      dataVencimento: "2025-02-10",
      formaPagamento: null,
    });
    expect(cobranca.descricao).toContain("Mensalidade");
  });

  it("gera mensalidade no mes corrente quando o vencimento ainda nao chegou", () => {
    jest.useFakeTimers({ now: new Date(2025, 0, 5, 12, 0, 0) });
    useAdminStore.getState().adicionarSistema(dadosSistema({ dataVencimento: "2025-01-10" }));
    const { id } = useAdminStore.getState().sistemas[0];

    useAdminStore.getState().gerarCobrancaMensal(id);

    expect(useAdminStore.getState().cobrancas[0].dataVencimento).toBe("2025-01-10");
  });

  it("ignora mensalidade para licenca de aquisicao ou sistema inexistente", () => {
    useAdminStore.getState().adicionarSistema(dadosSistema({ tipoLicenca: "AQUISICAO" }));
    const { id } = useAdminStore.getState().sistemas[0];

    useAdminStore.getState().gerarCobrancaMensal(id);
    useAdminStore.getState().gerarCobrancaMensal("inexistente");

    expect(useAdminStore.getState().cobrancas).toEqual([]);
  });

  it("gera cobranca de aquisicao com vencimento em 30 dias", () => {
    jest.useFakeTimers({ now: new Date(2025, 0, 5, 12, 0, 0) });
    useAdminStore.getState().adicionarSistema(
      dadosSistema({ tipoLicenca: "AQUISICAO", valorAquisicao: 2500 })
    );
    const { id } = useAdminStore.getState().sistemas[0];

    useAdminStore.getState().gerarCobrancaAquisicao(id);

    expect(useAdminStore.getState().cobrancas[0]).toMatchObject({
      tipo: "AQUISICAO",
      valor: 2500,
      status: "PENDENTE",
      dataVencimento: "2025-02-04",
    });
  });

  it("ignora aquisicao para licenca de aluguel", () => {
    useAdminStore.getState().adicionarSistema(dadosSistema({ tipoLicenca: "ALUGUEL" }));
    const { id } = useAdminStore.getState().sistemas[0];

    useAdminStore.getState().gerarCobrancaAquisicao(id);

    expect(useAdminStore.getState().cobrancas).toEqual([]);
  });
});

describe("pedidos de recuperacao", () => {
  it("cria pedido pendente normalizando email e telefone", () => {
    useAdminStore.getState().criarPedidoRecuperacao("  Ana@Empresa.com ", " 1199 ");

    expect(useAdminStore.getState().pedidosRecuperacao[0]).toMatchObject({
      email: "ana@empresa.com",
      telefoneSolicitado: "1199",
      status: "PENDENTE",
      dataResposta: null,
    });
  });

  it("resolve o pedido registrando a data de resposta", () => {
    useAdminStore.getState().criarPedidoRecuperacao("ana@empresa.com", "1199");
    const { id } = useAdminStore.getState().pedidosRecuperacao[0];

    useAdminStore.getState().resolverPedidoRecuperacao(id, "ENVIADO");

    const pedido = useAdminStore.getState().pedidosRecuperacao[0];
    expect(pedido.status).toBe("ENVIADO");
    expect(Number.isNaN(Date.parse(pedido.dataResposta as string))).toBe(false);
  });

  it("limpa apenas os pedidos resolvidos", () => {
    useAdminStore.getState().criarPedidoRecuperacao("a@a.com", "1");
    useAdminStore.getState().criarPedidoRecuperacao("b@b.com", "2");
    const resolvido = useAdminStore.getState().pedidosRecuperacao[0];
    useAdminStore.getState().resolverPedidoRecuperacao(resolvido.id, "IGNORADO");

    useAdminStore.getState().limparPedidosResolvidos();

    expect(useAdminStore.getState().pedidosRecuperacao.map((p) => p.email)).toEqual(["a@a.com"]);
  });
});

describe("recarregarDados", () => {
  it("le do localStorage aplicando migracao e atraso", () => {
    const sistemaAntigo = {
      ...dadosSistema({ plano: "PREMIUM" }),
      id: "s-antigo",
      criadoEm: "2024-01-01T00:00:00.000Z",
    } as Record<string, unknown>;
    delete sistemaAntigo.tipoLicenca;
    delete sistemaAntigo.valorAquisicao;
    delete sistemaAntigo.taxaInstalacao;
    delete sistemaAntigo.zapbotAtivo;
    delete sistemaAntigo.disparoAtivo;
    delete sistemaAntigo.funilAtivo;
    delete sistemaAntigo.fluxosAtivo;

    localStorage.setItem("zapfacil_admin_sistemas", JSON.stringify([sistemaAntigo]));
    localStorage.setItem(
      "zapfacil_admin_cobrancas",
      JSON.stringify([
        { ...dadosCobranca({ dataVencimento: "2000-01-01" }), id: "c1", criadoEm: "x" },
        { ...dadosCobranca({ dataVencimento: "2999-01-01" }), id: "c2", criadoEm: "x" },
        {
          ...dadosCobranca({ dataVencimento: "2000-01-01", status: "PAGO" }),
          id: "c3",
          criadoEm: "x",
        },
      ])
    );
    localStorage.setItem("zapfacil_admin_email_recuperacao", JSON.stringify("a@a.com"));

    useAdminStore.getState().recarregarDados();

    const state = useAdminStore.getState();
    expect(state.emailRecuperacao).toBe("a@a.com");
    expect(state.sistemas[0]).toMatchObject({
      tipoLicenca: "ALUGUEL",
      valorAquisicao: 0,
      taxaInstalacao: 0,
      zapbotAtivo: true,
      disparoAtivo: true,
      funilAtivo: true,
      fluxosAtivo: true,
    });
    expect(state.cobrancas.map((c) => c.status)).toEqual(["ATRASADO", "PENDENTE", "PAGO"]);
  });

  it("usa os padroes quando o storage tem json invalido", () => {
    localStorage.setItem("zapfacil_admin_sistemas", "{ invalido");
    localStorage.setItem("zapfacil_admin_cobrancas", "{ invalido");

    useAdminStore.getState().recarregarDados();

    expect(useAdminStore.getState().sistemas).toEqual([]);
    expect(useAdminStore.getState().cobrancas).toEqual([]);
    expect(useAdminStore.getState().dadosGestor).toBeNull();
  });
});

describe("sessao admin", () => {
  it("cria, verifica e destroi a sessao", () => {
    expect(verificarSessaoAdmin()).toBe(false);

    criarSessaoAdmin();
    expect(verificarSessaoAdmin()).toBe(true);

    destruirSessaoAdmin();
    expect(verificarSessaoAdmin()).toBe(false);
  });
});
