import { afterEach, beforeEach, describe, expect, it, jest } from "bun:test";
import {
  exportarParaCSV,
  filtrarVendasPorPeriodo,
  formatarDataHora,
  formatarMoeda,
  gerarId,
  obterChavePixLimpa,
  obterPeriodoLabel,
  sanitizarTexto,
  validarCNPJ,
  validarCPF,
  validarChavePix,
} from "@/lib/utils-erp";

const CPF_VALIDO = "529.982.247-25";
const CNPJ_VALIDO = "11.222.333/0001-81";

describe("gerarId", () => {
  it("gera ids no formato timestamp-sufixo", () => {
    expect(gerarId()).toMatch(/^\d+-[a-z0-9]{1,7}$/);
  });

  it("gera ids distintos em sequencia", () => {
    const ids = new Set(Array.from({ length: 50 }, () => gerarId()));
    expect(ids.size).toBe(50);
  });
});

describe("formatarMoeda", () => {
  const normalizar = (valor: number) => formatarMoeda(valor).replace(/\u00a0/g, " ");

  it("formata valores em BRL", () => {
    expect(normalizar(1234.5)).toBe("R$ 1.234,50");
  });

  it("formata zero e valores negativos", () => {
    expect(normalizar(0)).toBe("R$ 0,00");
    expect(normalizar(-10)).toBe("-R$ 10,00");
  });

  it("arredonda para duas casas decimais", () => {
    expect(normalizar(9.999)).toBe("R$ 10,00");
  });
});

describe("formatarDataHora", () => {
  it("retorna data e hora no formato pt-BR", () => {
    const { data, hora } = formatarDataHora();
    expect(data).toMatch(/^\d{2}\/\d{2}\/\d{4}$/);
    expect(hora).toMatch(/^\d{2}:\d{2}:\d{2}$/);
  });
});

describe("sanitizarTexto", () => {
  it("escapa html potencialmente perigoso", () => {
    expect(sanitizarTexto("<img src=x onerror=alert(1)>")).toBe(
      "&lt;img src=x onerror=alert(1)&gt;"
    );
  });

  it("escapa e comercial e mantem texto simples", () => {
    expect(sanitizarTexto("Bar & Cia")).toBe("Bar &amp; Cia");
    expect(sanitizarTexto("Servico 1")).toBe("Servico 1");
  });
});

describe("validarCPF", () => {
  it("aceita cpf valido formatado e sem formatacao", () => {
    expect(validarCPF(CPF_VALIDO)).toBe(true);
    expect(validarCPF("52998224725")).toBe(true);
  });

  it("rejeita digito verificador incorreto", () => {
    expect(validarCPF("52998224724")).toBe(false);
    expect(validarCPF("52998224715")).toBe(false);
  });

  it("rejeita tamanho invalido e digitos repetidos", () => {
    expect(validarCPF("123")).toBe(false);
    expect(validarCPF("529982247250")).toBe(false);
    expect(validarCPF("111.111.111-11")).toBe(false);
  });
});

describe("validarCNPJ", () => {
  it("aceita cnpj valido formatado e sem formatacao", () => {
    expect(validarCNPJ(CNPJ_VALIDO)).toBe(true);
    expect(validarCNPJ("11222333000181")).toBe(true);
  });

  it("rejeita digitos verificadores incorretos", () => {
    expect(validarCNPJ("11222333000180")).toBe(false);
    expect(validarCNPJ("11222333000191")).toBe(false);
  });

  it("rejeita tamanho invalido e digitos repetidos", () => {
    expect(validarCNPJ("1122233300018")).toBe(false);
    expect(validarCNPJ("22222222222222")).toBe(false);
  });
});

describe("validarChavePix", () => {
  it("rejeita chave vazia independente do tipo", () => {
    expect(validarChavePix("CPF", "   ")).toBe(false);
    expect(validarChavePix("E-mail", "")).toBe(false);
  });

  it("valida CPF e CNPJ delegando aos validadores", () => {
    expect(validarChavePix("CPF", CPF_VALIDO)).toBe(true);
    expect(validarChavePix("CPF", "12345678900")).toBe(false);
    expect(validarChavePix("CNPJ", CNPJ_VALIDO)).toBe(true);
    expect(validarChavePix("CNPJ", "11222333000180")).toBe(false);
  });

  it("valida celular com 10 ou 11 digitos", () => {
    expect(validarChavePix("Celular", "(11) 98765-4321")).toBe(true);
    expect(validarChavePix("Celular", "1187654321")).toBe(true);
    expect(validarChavePix("Celular", "987654321")).toBe(false);
  });

  it("valida e-mail", () => {
    expect(validarChavePix("E-mail", "contato@empresa.com.br")).toBe(true);
    expect(validarChavePix("E-mail", "contato@empresa")).toBe(false);
    expect(validarChavePix("E-mail", "sem-arroba.com")).toBe(false);
  });

  it("valida chave aleatoria com no minimo 32 caracteres", () => {
    expect(validarChavePix("Aleatória", "a".repeat(32))).toBe(true);
    expect(validarChavePix("Aleatória", "a".repeat(31))).toBe(false);
  });

  it("aceita tipos desconhecidos com chave preenchida", () => {
    expect(validarChavePix("QUALQUER", "algum-valor")).toBe(true);
  });
});

describe("obterChavePixLimpa", () => {
  it("remove o prefixo do tipo quando presente", () => {
    expect(obterChavePixLimpa("CPF: 529.982.247-25")).toBe("529.982.247-25");
  });

  it("mantem a chave quando nao ha prefixo", () => {
    expect(obterChavePixLimpa("529.982.247-25")).toBe("529.982.247-25");
  });

  it("retorna string vazia para valor vazio", () => {
    expect(obterChavePixLimpa("")).toBe("");
  });
});

describe("obterPeriodoLabel", () => {
  it("traduz os periodos conhecidos", () => {
    expect(obterPeriodoLabel("hoje")).toBe("Hoje");
    expect(obterPeriodoLabel("semana")).toBe("Esta Semana");
    expect(obterPeriodoLabel("mes")).toBe("Este Mês");
    expect(obterPeriodoLabel("todos")).toBe("Todo Período");
  });

  it("usa o rotulo padrao para periodo desconhecido", () => {
    expect(obterPeriodoLabel("trimestre")).toBe("Todo Período");
  });
});

describe("filtrarVendasPorPeriodo", () => {
  // Quarta-feira, 15/01/2025 12:00 local — semana comeca no domingo 12/01.
  const agora = new Date(2025, 0, 15, 12, 0, 0);

  const itens = [
    { id: "hoje", timestamp: new Date(2025, 0, 15, 9, 0, 0).getTime() },
    { id: "semana", timestamp: new Date(2025, 0, 13, 9, 0, 0).getTime() },
    { id: "mes", timestamp: new Date(2025, 0, 2, 9, 0, 0).getTime() },
    { id: "antigo", timestamp: new Date(2024, 11, 20, 9, 0, 0).getTime() },
  ];

  beforeEach(() => {
    jest.useFakeTimers({ now: agora });
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it("filtra apenas o dia atual", () => {
    expect(filtrarVendasPorPeriodo(itens, "hoje").map((i) => i.id)).toEqual(["hoje"]);
  });

  it("filtra a semana corrente a partir do domingo", () => {
    expect(filtrarVendasPorPeriodo(itens, "semana").map((i) => i.id)).toEqual([
      "hoje",
      "semana",
    ]);
  });

  it("filtra o mes corrente", () => {
    expect(filtrarVendasPorPeriodo(itens, "mes").map((i) => i.id)).toEqual([
      "hoje",
      "semana",
      "mes",
    ]);
  });

  it("retorna tudo para periodo todos ou desconhecido", () => {
    expect(filtrarVendasPorPeriodo(itens, "todos")).toHaveLength(4);
    expect(filtrarVendasPorPeriodo(itens, "qualquer")).toHaveLength(4);
  });

  it("retorna lista vazia quando nao ha itens", () => {
    expect(filtrarVendasPorPeriodo([], "hoje")).toEqual([]);
  });
});

describe("exportarParaCSV", () => {
  let blobs: Blob[];
  let ancoras: HTMLAnchorElement[];
  let criarUrlOriginal: typeof URL.createObjectURL;
  let revogarUrlOriginal: typeof URL.revokeObjectURL;
  let criarElementoOriginal: typeof document.createElement;

  beforeEach(() => {
    blobs = [];
    ancoras = [];
    criarUrlOriginal = URL.createObjectURL;
    revogarUrlOriginal = URL.revokeObjectURL;
    criarElementoOriginal = document.createElement;

    URL.createObjectURL = ((blob: Blob) => {
      blobs.push(blob);
      return `blob:${blobs.length}`;
    }) as typeof URL.createObjectURL;
    URL.revokeObjectURL = (() => {}) as typeof URL.revokeObjectURL;

    document.createElement = ((tag: string, opcoes?: ElementCreationOptions) => {
      const elemento = criarElementoOriginal.call(document, tag, opcoes);
      if (tag === "a") {
        const ancora = elemento as HTMLAnchorElement;
        ancora.click = () => {};
        ancoras.push(ancora);
      }
      return elemento;
    }) as typeof document.createElement;
  });

  afterEach(() => {
    URL.createObjectURL = criarUrlOriginal;
    URL.revokeObjectURL = revogarUrlOriginal;
    document.createElement = criarElementoOriginal;
  });

  it("nao gera arquivo quando nao ha vendas", () => {
    exportarParaCSV([]);
    expect(blobs).toHaveLength(0);
    expect(ancoras).toHaveLength(0);
  });

  it("gera csv com cabecalho, BOM e nome de arquivo com a data", async () => {
    exportarParaCSV([
      { cliente: "Ana", valor: 10 },
      { cliente: "Bruno", valor: 20 },
    ]);

    expect(blobs).toHaveLength(1);
    const conteudo = await blobs[0].text();
    expect(conteudo).toBe('\uFEFFcliente,valor\n"Ana","10"\n"Bruno","20"');
    expect(blobs[0].type).toContain("text/csv");
    expect(ancoras[0].download).toMatch(/^zapfacil_relatorio_\d{4}-\d{2}-\d{2}\.csv$/);
  });

  it("escapa aspas e converte valores nulos em string vazia", async () => {
    exportarParaCSV([{ obs: 'disse "ok"', extra: null }]);

    const conteudo = await blobs[0].text();
    expect(conteudo).toBe('\uFEFFobs,extra\n"disse ""ok""",""');
  });

  it("usa as chaves do primeiro registro como cabecalho", async () => {
    exportarParaCSV([{ a: 1 }, { a: 2, b: 3 }]);

    const conteudo = await blobs[0].text();
    expect(conteudo).toBe('\uFEFFa\n"1"\n"2"');
  });
});
