import * as React from "react";
import { createRoot, type Root } from "react-dom/client";

interface HookHandle<T> {
  readonly current: T;
  unmount: () => void;
}

/**
 * Renderiza um hook em um root React isolado, sem dependencias externas de teste.
 */
export function renderHook<T>(hook: () => T): HookHandle<T> {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

  const container = document.createElement("div");
  document.body.appendChild(container);

  let root: Root;
  let valor: T;

  function Sonda() {
    valor = hook();
    return null;
  }

  React.act(() => {
    root = createRoot(container);
    root.render(<Sonda />);
  });

  return {
    get current() {
      return valor;
    },
    unmount: () => {
      React.act(() => {
        root.unmount();
      });
      container.remove();
    },
  };
}

export const act = React.act;
