import { describe, expect, it } from "bun:test";
import { cn } from "@/lib/utils";

describe("cn", () => {
  it("junta classes condicionais ignorando valores falsos", () => {
    expect(cn("px-2", false && "hidden", undefined, "text-sm")).toBe("px-2 text-sm");
  });

  it("resolve conflitos do tailwind mantendo a ultima classe", () => {
    expect(cn("px-2", "px-4")).toBe("px-4");
  });

  it("aceita arrays e objetos como clsx", () => {
    expect(cn(["flex", { hidden: false, "gap-2": true }])).toBe("flex gap-2");
  });

  it("retorna string vazia sem argumentos", () => {
    expect(cn()).toBe("");
  });
});
