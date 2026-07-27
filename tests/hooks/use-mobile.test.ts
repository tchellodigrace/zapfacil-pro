import { afterEach, beforeEach, describe, expect, it } from "bun:test";
import { useIsMobile } from "@/hooks/use-mobile";
import { act, renderHook } from "../helpers/render-hook";

const larguraOriginal = window.innerWidth;
const matchMediaOriginal = window.matchMedia;

let consultas: string[];
let ouvintes: Array<() => void>;

function definirLargura(largura: number) {
  Object.defineProperty(window, "innerWidth", {
    value: largura,
    configurable: true,
    writable: true,
  });
}

beforeEach(() => {
  consultas = [];
  ouvintes = [];
  window.matchMedia = ((query: string) => {
    consultas.push(query);
    return {
      matches: window.innerWidth < 768,
      media: query,
      addEventListener: (_evento: string, ouvinte: () => void) => ouvintes.push(ouvinte),
      removeEventListener: (_evento: string, ouvinte: () => void) => {
        ouvintes = ouvintes.filter((o) => o !== ouvinte);
      },
    };
  }) as unknown as typeof window.matchMedia;
});

afterEach(() => {
  definirLargura(larguraOriginal);
  window.matchMedia = matchMediaOriginal;
});

describe("useIsMobile", () => {
  it("retorna true abaixo do breakpoint e registra a media query", () => {
    definirLargura(500);
    const hook = renderHook(() => useIsMobile());

    expect(hook.current).toBe(true);
    expect(consultas).toEqual(["(max-width: 767px)"]);
    hook.unmount();
  });

  it("retorna false a partir do breakpoint", () => {
    definirLargura(768);
    const hook = renderHook(() => useIsMobile());

    expect(hook.current).toBe(false);
    hook.unmount();
  });

  it("reage a mudancas de largura via media query", () => {
    definirLargura(1200);
    const hook = renderHook(() => useIsMobile());
    expect(hook.current).toBe(false);

    act(() => {
      definirLargura(400);
      ouvintes.forEach((ouvinte) => ouvinte());
    });

    expect(hook.current).toBe(true);
    hook.unmount();
  });

  it("remove o ouvinte ao desmontar", () => {
    const hook = renderHook(() => useIsMobile());
    expect(ouvintes).toHaveLength(1);

    hook.unmount();

    expect(ouvintes).toHaveLength(0);
  });
});
