// ============================================
// ZapFácil Pro - Integração WhatsApp
// ============================================
import { toast } from "sonner";
import { URL_LOGO_EMPRESA } from "./constantes";

/** Normaliza um telefone brasileiro para o formato aceito pelo wa.me (55 + DDD + numero). */
export function normalizarNumeroBR(telefone: string): string {
  const telLimpo = telefone.replace(/\D/g, "");
  return telLimpo.startsWith("55") ? telLimpo : `55${telLimpo}`;
}

/** Remove tudo que não é dígito de um telefone. */
export function apenasDigitos(telefone: string): string {
  return telefone.replace(/\D/g, "");
}

export function linkWhatsApp(telefone: string, mensagem: string): string {
  return `https://wa.me/${normalizarNumeroBR(telefone)}?text=${encodeURIComponent(mensagem)}`;
}

export function linkCompartilharWhatsApp(mensagem: string): string {
  return `https://api.whatsapp.com/send?text=${encodeURIComponent(mensagem)}`;
}

/** Abre o WhatsApp em nova aba com a mensagem pré-preenchida (somente texto). */
export function abrirWhatsAppTexto(telefone: string, mensagem: string): void {
  window.open(linkWhatsApp(telefone, mensagem), "_blank");
}

/** Abre o seletor de contatos do WhatsApp com a mensagem pré-preenchida (somente texto). */
export function compartilharWhatsAppTexto(mensagem: string): void {
  window.open(linkCompartilharWhatsApp(mensagem), "_blank");
}

/**
 * Gera imagem PNG branca com a logomarca no topo e mensagem de texto formatada.
 * Retorna um Blob PNG pronto para compartilhar.
 */
async function gerarImagemMensagem(textoMensagem: string): Promise<Blob | null> {
  try {
    // Carregar a logo
    const logoResp = await fetch(URL_LOGO_EMPRESA);
    const logoBlob = await logoResp.blob();
    const logoImg = await criarImagem(logoBlob);

    // Configurar canvas
    const LARGURA = 800;
    const LOGO_H = 200;
    const PADDING = 40;
    const LINHA_H = 28;
    const FONTE = "16px sans-serif";

    // Quebrar texto em linhas
    const linhas: string[] = [];
    const paragrafos = textoMensagem.split("\n");
    for (const p of paragrafos) {
      if (p.trim() === "") {
        linhas.push("");
        continue;
      }
      // Remover formatação WhatsApp (*bold*, _italic_)
      const limpo = p.replace(/\*/g, "").replace(/_/g, "");
      // Wrap simples
      const maxChars = Math.floor((LARGURA - PADDING * 2) / 8);
      if (limpo.length <= maxChars) {
        linhas.push(limpo);
      } else {
        const palavras = limpo.split(" ");
        let linhaAtual = "";
        for (const palavra of palavras) {
          if ((linhaAtual + " " + palavra).trim().length > maxChars) {
            linhas.push(linhaAtual.trim());
            linhaAtual = palavra;
          } else {
            linhaAtual += " " + palavra;
          }
        }
        if (linhaAtual.trim()) linhas.push(linhaAtual.trim());
      }
    }

    const textoH = linhas.length * LINHA_H + PADDING * 2;
    const ALTURA = LOGO_H + textoH;

    const canvas = document.createElement("canvas");
    canvas.width = LARGURA;
    canvas.height = ALTURA;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    // Fundo branco
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, LARGURA, ALTURA);

    // Logo centralizada no topo
    const logoW = 160;
    const logoX = (LARGURA - logoW) / 2;
    ctx.drawImage(logoImg, logoX, 20, logoW, logoW);

    // Linha separadora
    ctx.strokeStyle = "#10b981";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(PADDING, LOGO_H + 10);
    ctx.lineTo(LARGURA - PADDING, LOGO_H + 10);
    ctx.stroke();

    // Texto da mensagem
    ctx.fillStyle = "#1f2937";
    ctx.font = FONTE;
    let y = LOGO_H + 30;
    for (const linha of linhas) {
      if (linha.trim() === "") {
        y += LINHA_H * 0.6;
        continue;
      }
      ctx.fillText(linha, PADDING, y);
      y += LINHA_H;
    }

    // Rodapé
    ctx.fillStyle = "#9ca3af";
    ctx.font = "italic 12px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Powered by ZapFacil Pro", LARGURA / 2, ALTURA - 15);
    ctx.textAlign = "start";

    return new Promise((resolve) => {
      canvas.toBlob((blob) => resolve(blob), "image/png", 1.0);
    });
  } catch {
    return null;
  }
}

function criarImagem(blob: Blob): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = URL.createObjectURL(blob);
  });
}

/** Resultado do envio WhatsApp */
export type ResultadoWhatsApp = "imagem_enviada" | "imagem_baixada" | "texto_apenas";

/**
 * Envia a mensagem com a logomarca anexada, caindo para texto puro quando necessário.
 * No mobile: usa Web Share API (imagem + texto).
 * No desktop: baixa a imagem + copia o texto + abre `urlWhatsApp`.
 */
async function enviarComLogomarca(
  mensagem: string,
  urlWhatsApp: string
): Promise<ResultadoWhatsApp> {
  const imagemBlob = await gerarImagemMensagem(mensagem);
  if (imagemBlob) {
    const file = new File([imagemBlob], "zapfacil_mensagem.png", { type: "image/png" });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({ files: [file], text: mensagem });
        return "imagem_enviada";
      } catch {
        // Usuário cancelou ou erro — segue para fallback
      }
    }

    // Desktop fallback: baixar imagem + copiar texto + abrir WhatsApp
    try {
      const urlImagem = URL.createObjectURL(imagemBlob);
      const a = document.createElement("a");
      a.download = "zapfacil_mensagem.png";
      a.href = urlImagem;
      a.click();
      setTimeout(() => URL.revokeObjectURL(urlImagem), 5000);

      await navigator.clipboard.writeText(mensagem);
      window.open(urlWhatsApp, "_blank");
      return "imagem_baixada";
    } catch {
      // Falha no clipboard/download — segue para texto puro
    }
  }

  // Fallback final: texto puro sem imagem
  window.open(urlWhatsApp, "_blank");
  return "texto_apenas";
}

/**
 * Abre o WhatsApp do contato com a logomarca como imagem anexada + mensagem como legenda.
 */
export function abrirWhatsApp(telefone: string, mensagem: string): Promise<ResultadoWhatsApp> {
  return enviarComLogomarca(mensagem, linkWhatsApp(telefone, mensagem));
}

/**
 * Versão sem número de telefone — abre o seletor de contatos do WhatsApp.
 */
export function compartilharWhatsApp(mensagem: string): Promise<ResultadoWhatsApp> {
  return enviarComLogomarca(mensagem, linkCompartilharWhatsApp(mensagem));
}

/**
 * Mostra o toast adequado para cada resultado de envio.
 * `textoApenas` é opcional: quando ausente, o fallback de texto puro não notifica.
 */
export function notificarEnvioWhatsApp(
  resultado: ResultadoWhatsApp,
  mensagens: { imagemEnviada: string; imagemBaixada?: string; textoApenas?: string }
): void {
  const padraoBaixada = "Imagem baixada! Anexe no WhatsApp com a mensagem copiada.";
  if (resultado === "imagem_enviada") {
    toast.success(mensagens.imagemEnviada);
  } else if (resultado === "imagem_baixada") {
    toast.success(mensagens.imagemBaixada ?? padraoBaixada);
  } else if (mensagens.textoApenas) {
    toast.success(mensagens.textoApenas);
  }
}
