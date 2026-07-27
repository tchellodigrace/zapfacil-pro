import { afterEach, describe, expect, it } from "bun:test";
import { reducer, useToast } from "@/hooks/use-toast";
import { act, renderHook } from "../helpers/render-hook";

type State = Parameters<typeof reducer>[0];
type Action = Parameters<typeof reducer>[1];

const toast = (id: string, extra: Record<string, unknown> = {}) => ({
  id,
  title: `Toast ${id}`,
  open: true,
  ...extra,
});

const estado = (...ids: string[]): State => ({ toasts: ids.map((id) => toast(id)) });

describe("ADD_TOAST", () => {
  it("adiciona no inicio da lista", () => {
    const resultado = reducer(estado(), { type: "ADD_TOAST", toast: toast("1") } as Action);

    expect(resultado.toasts.map((t) => t.id)).toEqual(["1"]);
  });

  it("respeita o limite de um toast visivel", () => {
    const resultado = reducer(estado("1"), { type: "ADD_TOAST", toast: toast("2") } as Action);

    expect(resultado.toasts.map((t) => t.id)).toEqual(["2"]);
  });
});

describe("UPDATE_TOAST", () => {
  it("mescla os campos do toast correspondente", () => {
    const resultado = reducer(estado("1", "2"), {
      type: "UPDATE_TOAST",
      toast: { id: "2", title: "Atualizado" },
    } as Action);

    expect(resultado.toasts[1]).toMatchObject({ id: "2", title: "Atualizado", open: true });
    expect(resultado.toasts[0].title).toBe("Toast 1");
  });

  it("nao altera nada para id inexistente", () => {
    const inicial = estado("1");
    const resultado = reducer(inicial, {
      type: "UPDATE_TOAST",
      toast: { id: "99", title: "X" },
    } as Action);

    expect(resultado.toasts).toEqual(inicial.toasts);
  });
});

describe("DISMISS_TOAST", () => {
  it("fecha apenas o toast informado", () => {
    const resultado = reducer(estado("1", "2"), {
      type: "DISMISS_TOAST",
      toastId: "1",
    } as Action);

    expect(resultado.toasts[0].open).toBe(false);
    expect(resultado.toasts[1].open).toBe(true);
  });

  it("fecha todos os toasts quando nenhum id e informado", () => {
    const resultado = reducer(estado("1", "2"), { type: "DISMISS_TOAST" } as Action);

    expect(resultado.toasts.every((t) => t.open === false)).toBe(true);
  });
});

describe("REMOVE_TOAST", () => {
  it("remove o toast informado", () => {
    const resultado = reducer(estado("1", "2"), {
      type: "REMOVE_TOAST",
      toastId: "1",
    } as Action);

    expect(resultado.toasts.map((t) => t.id)).toEqual(["2"]);
  });

  it("limpa a lista quando nenhum id e informado", () => {
    const resultado = reducer(estado("1", "2"), { type: "REMOVE_TOAST" } as Action);

    expect(resultado.toasts).toEqual([]);
  });
});

describe("useToast", () => {
  type ToastHook = ReturnType<typeof renderHook<ReturnType<typeof useToast>>>;
  const montados: ToastHook[] = [];

  function montar(): ToastHook {
    const hook = renderHook(() => useToast());
    montados.push(hook);
    return hook;
  }

  afterEach(() => {
    while (montados.length) {
      const hook = montados.pop()!;
      act(() => {
        hook.current.dismiss();
      });
      hook.unmount();
    }
  });

  it("expoe o toast criado com id gerado", () => {
    const hook = montar();

    let criado: { id: string } | undefined;
    act(() => {
      criado = hook.current.toast({ title: "Venda salva" });
    });

    expect(hook.current.toasts).toHaveLength(1);
    expect(hook.current.toasts[0]).toMatchObject({
      id: criado!.id,
      title: "Venda salva",
      open: true,
    });
  });

  it("mantem somente o toast mais recente", () => {
    const hook = montar();

    act(() => {
      hook.current.toast({ title: "Primeiro" });
      hook.current.toast({ title: "Segundo" });
    });

    expect(hook.current.toasts.map((t) => t.title)).toEqual(["Segundo"]);
  });

  it("atualiza o toast pelo handle retornado", () => {
    const hook = montar();

    let handle: ReturnType<typeof hook.current.toast>;
    act(() => {
      handle = hook.current.toast({ title: "Salvando" });
    });
    act(() => {
      handle.update({ id: handle.id, title: "Salvo" });
    });

    expect(hook.current.toasts[0].title).toBe("Salvo");
  });

  it("fecha o toast pelo handle e pelo dismiss do hook", () => {
    const hook = montar();

    let handle: ReturnType<typeof hook.current.toast>;
    act(() => {
      handle = hook.current.toast({ title: "Aviso" });
    });
    act(() => {
      handle.dismiss();
    });
    expect(hook.current.toasts[0].open).toBe(false);

    act(() => {
      hook.current.toast({ title: "Outro" });
    });
    expect(hook.current.toasts[0].open).toBe(true);

    act(() => {
      hook.current.dismiss();
    });
    expect(hook.current.toasts.every((t) => t.open === false)).toBe(true);
  });

  it("fecha o toast quando onOpenChange recebe false", () => {
    const hook = montar();

    act(() => {
      hook.current.toast({ title: "Com onOpenChange" });
    });
    act(() => {
      hook.current.toasts[0].onOpenChange?.(false);
    });

    expect(hook.current.toasts[0].open).toBe(false);
  });

  it("propaga o estado para todas as instancias do hook", () => {
    const primeiro = montar();
    const segundo = montar();

    act(() => {
      primeiro.current.toast({ title: "Compartilhado" });
    });

    expect(segundo.current.toasts[0].title).toBe("Compartilhado");
  });
});
