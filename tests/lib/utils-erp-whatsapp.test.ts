import { afterEach, beforeEach, describe, expect, it } from "bun:test";
import { abrirWhatsApp, compartilharWhatsApp } from "@/lib/utils-erp";

interface Ambiente {
  urlsAbertas: string[];
  arquivosCompartilhados: File[][];
  textosCompartilhados: string[];
  textosCopiados: string[];
  downloads: string[];
}

const originais = {
  fetch: globalThis.fetch,
  Image: globalThis.Image,
  createObjectURL: URL.createObjectURL,
  revokeObjectURL: URL.revokeObjectURL,
  createElement: document.createElement,
  open: window.open,
};

let ambiente: Ambiente;

interface OpcoesAmbiente {
  logoDisponivel?: boolean;
  canvasDisponivel?: boolean;
  canShare?: boolean;
  shareFalha?: boolean;
  clipboardFalha?: boolean;
}

function prepararAmbiente(opcoes: OpcoesAmbiente = {}) {
  const {
    logoDisponivel = true,
    canvasDisponivel = true,
    canShare = false,
    shareFalha = false,
    clipboardFalha = false,
  } = opcoes;

  ambiente = {
    urlsAbertas: [],
    arquivosCompartilhados: [],
    textosCompartilhados: [],
    textosCopiados: [],
    downloads: [],
  };

  globalThis.fetch = (async () => {
    if (!logoDisponivel) throw new Error("logo indisponivel");
    return new Response(new Blob(["logo"], { type: "image/png" }), { status: 200 });
  }) as unknown as typeof fetch;

  class ImagemFake {
    onload: (() => void) | null = null;
    onerror: (() => void) | null = null;
    width = 320;
    height = 320;
    set src(_valor: string) {
      queueMicrotask(() => this.onload?.());
    }
  }
  globalThis.Image = ImagemFake as unknown as typeof Image;

  URL.createObjectURL = (() => "blob:fake") as typeof URL.createObjectURL;
  URL.revokeObjectURL = (() => {}) as typeof URL.revokeObjectURL;

  const contexto = {
    fillStyle: "",
    strokeStyle: "",
    font: "",
    lineWidth: 0,
    textAlign: "start",
    imageSmoothingEnabled: false,
    imageSmoothingQuality: "low",
    fillRect: () => {},
    drawImage: () => {},
    beginPath: () => {},
    moveTo: () => {},
    lineTo: () => {},
    stroke: () => {},
    fillText: () => {},
  };

  document.createElement = ((tag: string, opcoes?: ElementCreationOptions) => {
    if (tag === "canvas") {
      return {
        width: 0,
        height: 0,
        getContext: () => (canvasDisponivel ? contexto : null),
        toBlob: (callback: (blob: Blob | null) => void) =>
          callback(new Blob(["png"], { type: "image/png" })),
      } as unknown as HTMLCanvasElement;
    }
    if (tag === "a") {
      const ancora = originais.createElement.call(document, "a") as HTMLAnchorElement;
      ancora.click = () => ambiente.downloads.push(ancora.download);
      return ancora;
    }
    return originais.createElement.call(document, tag, opcoes);
  }) as typeof document.createElement;

  window.open = ((url: string) => {
    ambiente.urlsAbertas.push(url);
    return null;
  }) as typeof window.open;

  Object.defineProperty(navigator, "canShare", {
    value: canShare ? (dados: { files?: File[] }) => Boolean(dados.files?.length) : undefined,
    configurable: true,
    writable: true,
  });
  Object.defineProperty(navigator, "share", {
    value: async (dados: { files?: File[]; text?: string }) => {
      if (shareFalha) throw new Error("cancelado");
      ambiente.arquivosCompartilhados.push(dados.files ?? []);
      ambiente.textosCompartilhados.push(dados.text ?? "");
    },
    configurable: true,
    writable: true,
  });
  Object.defineProperty(navigator, "clipboard", {
    value: {
      writeText: async (texto: string) => {
        if (clipboardFalha) throw new Error("sem permissao");
        ambiente.textosCopiados.push(texto);
      },
    },
    configurable: true,
    writable: true,
  });
}

beforeEach(() => {
  prepararAmbiente();
});

afterEach(() => {
  globalThis.fetch = originais.fetch;
  globalThis.Image = originais.Image;
  URL.createObjectURL = originais.createObjectURL;
  URL.revokeObjectURL = originais.revokeObjectURL;
  document.createElement = originais.createElement;
  window.open = originais.open;
});

describe("abrirWhatsApp", () => {
  it("compartilha imagem e legenda quando o dispositivo suporta Web Share", async () => {
    prepararAmbiente({ canShare: true });

    const resultado = await abrirWhatsApp("(11) 99999-9999", "Sua venda foi registrada");

    expect(resultado).toBe("imagem_enviada");
    expect(ambiente.arquivosCompartilhados[0][0].name).toBe("zapfacil_mensagem.png");
    expect(ambiente.arquivosCompartilhados[0][0].type).toBe("image/png");
    expect(ambiente.textosCompartilhados[0]).toBe("Sua venda foi registrada");
    expect(ambiente.urlsAbertas).toEqual([]);
  });

  it("baixa a imagem, copia o texto e abre o wa.me quando nao ha Web Share", async () => {
    const resultado = await abrirWhatsApp("11999999999", "Mensagem *importante*");

    expect(resultado).toBe("imagem_baixada");
    expect(ambiente.downloads).toEqual(["zapfacil_mensagem.png"]);
    expect(ambiente.textosCopiados).toEqual(["Mensagem *importante*"]);
    expect(ambiente.urlsAbertas[0]).toBe(
      `https://wa.me/5511999999999?text=${encodeURIComponent("Mensagem *importante*")}`
    );
  });

  it("cai no fallback de download quando o usuario cancela o compartilhamento", async () => {
    prepararAmbiente({ canShare: true, shareFalha: true });

    const resultado = await abrirWhatsApp("11999999999", "Oi");

    expect(resultado).toBe("imagem_baixada");
    expect(ambiente.downloads).toHaveLength(1);
    expect(ambiente.urlsAbertas[0]).toContain("wa.me/5511999999999");
  });

  it("envia apenas texto quando o clipboard falha", async () => {
    prepararAmbiente({ clipboardFalha: true });

    const resultado = await abrirWhatsApp("11999999999", "Oi");

    expect(resultado).toBe("texto_apenas");
    expect(ambiente.textosCopiados).toEqual([]);
    expect(ambiente.urlsAbertas).toEqual([
      `https://wa.me/5511999999999?text=${encodeURIComponent("Oi")}`,
    ]);
  });

  it("envia apenas texto quando a logo nao carrega", async () => {
    prepararAmbiente({ logoDisponivel: false });

    const resultado = await abrirWhatsApp("11999999999", "Oi");

    expect(resultado).toBe("texto_apenas");
    expect(ambiente.downloads).toEqual([]);
    expect(ambiente.urlsAbertas[0]).toContain("wa.me/5511999999999");
  });

  it("envia apenas texto quando o canvas nao esta disponivel", async () => {
    prepararAmbiente({ canvasDisponivel: false });

    const resultado = await abrirWhatsApp("11999999999", "Oi");

    expect(resultado).toBe("texto_apenas");
    expect(ambiente.urlsAbertas).toHaveLength(1);
  });

  it("nao duplica o codigo do pais em numeros que ja comecam com 55", async () => {
    await abrirWhatsApp("+55 11 99999-9999", "Oi");

    expect(ambiente.urlsAbertas[0]).toContain("wa.me/5511999999999");
  });

  it("quebra mensagens longas em varias linhas sem falhar", async () => {
    const mensagem = [
      "*Resumo da venda*",
      "",
      "Servico ".repeat(60),
      "Total: R$ 100,00",
    ].join("\n");

    const resultado = await abrirWhatsApp("11999999999", mensagem);

    expect(resultado).toBe("imagem_baixada");
    expect(ambiente.textosCopiados[0]).toBe(mensagem);
  });
});

describe("compartilharWhatsApp", () => {
  it("compartilha imagem sem numero de destino", async () => {
    prepararAmbiente({ canShare: true });

    const resultado = await compartilharWhatsApp("Promocao da semana");

    expect(resultado).toBe("imagem_enviada");
    expect(ambiente.textosCompartilhados).toEqual(["Promocao da semana"]);
    expect(ambiente.urlsAbertas).toEqual([]);
  });

  it("abre o seletor de contatos do WhatsApp no fallback de download", async () => {
    const resultado = await compartilharWhatsApp("Promocao da semana");

    expect(resultado).toBe("imagem_baixada");
    expect(ambiente.downloads).toEqual(["zapfacil_mensagem.png"]);
    expect(ambiente.urlsAbertas[0]).toBe(
      `https://api.whatsapp.com/send?text=${encodeURIComponent("Promocao da semana")}`
    );
  });

  it("cai no fallback de download quando o compartilhamento e cancelado", async () => {
    prepararAmbiente({ canShare: true, shareFalha: true });

    const resultado = await compartilharWhatsApp("Promocao");

    expect(resultado).toBe("imagem_baixada");
    expect(ambiente.urlsAbertas[0]).toContain("api.whatsapp.com/send");
  });

  it("envia apenas texto quando o clipboard falha", async () => {
    prepararAmbiente({ clipboardFalha: true });

    const resultado = await compartilharWhatsApp("Promocao");

    expect(resultado).toBe("texto_apenas");
    expect(ambiente.urlsAbertas).toEqual([
      `https://api.whatsapp.com/send?text=${encodeURIComponent("Promocao")}`,
    ]);
  });

  it("envia apenas texto quando a logo nao carrega", async () => {
    prepararAmbiente({ logoDisponivel: false });

    const resultado = await compartilharWhatsApp("Promocao");

    expect(resultado).toBe("texto_apenas");
    expect(ambiente.downloads).toEqual([]);
  });
});
