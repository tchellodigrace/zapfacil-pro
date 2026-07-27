// ============================================
// ZapFácil Pro - Store (Zustand + localStorage)
// ============================================
import { create } from "zustand";
import type {
  Empresa,
  ChavePix,
  Servico,
  Cliente,
  Venda,
  DadosBackup,
  Agendamento,
  Despesa,
  Colaborador,
  StatusAgendamento,
} from "@/types";
import { criarArmazenamento, criarPersistidor, PREFIXO_APP } from "@/lib/storage";
import { gerarId } from "@/lib/utils-erp";

const DEFAULT_LOGO_URL = "/logo.png";

// Cache da logo padrão em base64
let cachedDefaultLogo: string | null = null;

async function obterLogoDefault(): Promise<string> {
  if (cachedDefaultLogo) return cachedDefaultLogo;
  try {
    const res = await fetch(DEFAULT_LOGO_URL);
    const blob = await res.blob();
    // Redimensiona para max 800px mantendo qualidade alta
    const bitmap = await createImageBitmap(blob);
    const MAX = 800;
    let w = bitmap.width;
    let h = bitmap.height;
    if (w > MAX || h > MAX) {
      if (w > h) { h = Math.round((h / w) * MAX); w = MAX; }
      else { w = Math.round((w / h) * MAX); h = MAX; }
    }
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d")!;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(bitmap, 0, 0, w, h);
    cachedDefaultLogo = canvas.toDataURL("image/png", 1.0);
    return cachedDefaultLogo || "";
  } catch {
    return "";
  }
}

const { carregar, salvar } = criarArmazenamento(PREFIXO_APP);

interface ERPState {
  // --- Dados ---
  empresa: Empresa;
  chavesPix: ChavePix[];
  servicos: Servico[];
  clientes: Cliente[];
  vendas: Venda[];
  agendamentos: Agendamento[];
  despesas: Despesa[];
  colaboradores: Colaborador[];

  // --- Ações Empresa ---
  atualizarEmpresa: (dados: Partial<Empresa>) => void;
  salvarLogo: (base64: string) => void;
  removerLogo: () => void;

  // --- Ações Chave Pix ---
  adicionarChavePix: (tipo: string, valor: string) => boolean;
  definirChavePixAtiva: (id: string) => void;
  removerChavePix: (id: string) => void;

  // --- Ações Serviços ---
  adicionarServico: (nome: string, valor: number) => void;
  editarServico: (id: string, nome: string, valor: number) => void;
  removerServico: (id: string) => void;

  // --- Ações Clientes ---
  adicionarCliente: (nome: string, documento: string, telefone: string, email: string) => void;
  editarCliente: (id: string, nome: string, documento: string, telefone: string, email: string) => void;
  removerCliente: (id: string) => void;

  // --- Ações Vendas ---
  adicionarVenda: (venda: Venda) => void;
  removerVenda: (id: string) => void;

  // --- Ações Agendamentos ---
  adicionarAgendamento: (agendamento: Agendamento) => void;
  editarAgendamento: (id: string, dados: Partial<Agendamento>) => void;
  alterarStatusAgendamento: (id: string, status: StatusAgendamento) => void;
  removerAgendamento: (id: string) => void;

  // --- Ações Despesas ---
  adicionarDespesa: (despesa: Despesa) => void;
  editarDespesa: (id: string, dados: Partial<Despesa>) => void;
  removerDespesa: (id: string) => void;

  // --- Ações Colaboradores ---
  adicionarColaborador: (nome: string, telefone: string, especialidade: string, comissaoPercentual: number) => void;
  editarColaborador: (id: string, nome: string, telefone: string, especialidade: string, comissaoPercentual: number) => void;
  toggleColaboradorAtivo: (id: string) => void;
  removerColaborador: (id: string) => void;

  // --- Ações Backup ---
  exportarBackup: () => string;
  importarBackup: (json: string) => boolean;
  obterChavePixAtiva: () => ChavePix | undefined;
  inicializarLogoPadrao: () => Promise<void>;
}

// Grava a chave no localStorage e atualiza o estado da store.
const persistir = criarPersistidor<ERPState>(salvar, (parcial) =>
  useERPStore.setState(parcial)
);

export const useERPStore = create<ERPState>((set, get) => ({
  empresa: carregar<Empresa>("empresa", {
    nome: "",
    endereco: "",
    telefone: "",
    logoBase64: "",
    linkBaseMercadoPago: "",
  }),
  chavesPix: carregar<ChavePix[]>("chavesPix", []),
  servicos: carregar<Servico[]>("servicos", []),
  clientes: carregar<Cliente[]>("clientes", []),
  vendas: carregar<Venda[]>("vendas", []),
  agendamentos: carregar<Agendamento[]>("agendamentos", []),
  despesas: carregar<Despesa[]>("despesas", []),
  colaboradores: carregar<Colaborador[]>("colaboradores", []),

  // --- Empresa ---
  atualizarEmpresa: (dados) => {
    const nova = { ...get().empresa, ...dados };
    persistir("empresa", nova);
  },
  salvarLogo: (base64) => {
    const nova = { ...get().empresa, logoBase64: base64 };
    persistir("empresa", nova);
  },
  removerLogo: () => {
    const nova = { ...get().empresa, logoBase64: "" };
    persistir("empresa", nova);
  },

  // --- Chave Pix ---
  adicionarChavePix: (tipo, valor) => {
    if (!valor.trim()) return false;
    const chave: ChavePix = {
      id: gerarId(),
      tipo: tipo as ChavePix["tipo"],
      valor: valor.trim(),
      ativa: get().chavesPix.length === 0,
    };
    const novaLista = [...get().chavesPix, chave];
    persistir("chavesPix", novaLista);
    return true;
  },
  definirChavePixAtiva: (id) => {
    const novaLista = get().chavesPix.map((c) => ({
      ...c,
      ativa: c.id === id,
    }));
    persistir("chavesPix", novaLista);
  },
  removerChavePix: (id) => {
    const novaLista = get().chavesPix.filter((c) => c.id !== id);
    if (novaLista.length && !novaLista.some((c) => c.ativa)) {
      novaLista[0].ativa = true;
    }
    persistir("chavesPix", novaLista);
  },

  // --- Serviços ---
  adicionarServico: (nome, valor) => {
    const servico: Servico = {
      id: gerarId(),
      nome: nome.trim(),
      valor,
    };
    const novaLista = [...get().servicos, servico];
    persistir("servicos", novaLista);
  },
  editarServico: (id, nome, valor) => {
    const novaLista = get().servicos.map((s) =>
      s.id === id ? { ...s, nome: nome.trim(), valor } : s
    );
    persistir("servicos", novaLista);
  },
  removerServico: (id) => {
    const novaLista = get().servicos.filter((s) => s.id !== id);
    persistir("servicos", novaLista);
  },

  // --- Clientes ---
  adicionarCliente: (nome, documento, telefone, email) => {
    const cliente: Cliente = {
      id: gerarId(),
      nome: nome.trim(),
      documento: documento.trim(),
      telefone: telefone.trim(),
      email: email.trim(),
      criadoEm: new Date().toISOString(),
    };
    const novaLista = [...get().clientes, cliente];
    persistir("clientes", novaLista);
  },
  editarCliente: (id, nome, documento, telefone, email) => {
    const novaLista = get().clientes.map((c) =>
      c.id === id
        ? { ...c, nome: nome.trim(), documento: documento.trim(), telefone: telefone.trim(), email: email.trim() }
        : c
    );
    persistir("clientes", novaLista);
  },
  removerCliente: (id) => {
    const novaLista = get().clientes.filter((c) => c.id !== id);
    persistir("clientes", novaLista);
  },

  // --- Vendas ---
  adicionarVenda: (venda) => {
    const novaLista = [venda, ...get().vendas];
    persistir("vendas", novaLista);
  },
  removerVenda: (id) => {
    const novaLista = get().vendas.filter((v) => v.id !== id);
    persistir("vendas", novaLista);
  },

  // --- Agendamentos ---
  adicionarAgendamento: (agendamento) => {
    const novaLista = [agendamento, ...get().agendamentos];
    persistir("agendamentos", novaLista);
  },
  editarAgendamento: (id, dados) => {
    const novaLista = get().agendamentos.map((a) =>
      a.id === id ? { ...a, ...dados } : a
    );
    persistir("agendamentos", novaLista);
  },
  alterarStatusAgendamento: (id, status) => {
    const novaLista = get().agendamentos.map((a) =>
      a.id === id ? { ...a, status } : a
    );
    persistir("agendamentos", novaLista);
  },
  removerAgendamento: (id) => {
    const novaLista = get().agendamentos.filter((a) => a.id !== id);
    persistir("agendamentos", novaLista);
  },

  // --- Despesas ---
  adicionarDespesa: (despesa) => {
    const novaLista = [despesa, ...get().despesas];
    persistir("despesas", novaLista);
  },
  editarDespesa: (id, dados) => {
    const novaLista = get().despesas.map((d) =>
      d.id === id ? { ...d, ...dados } : d
    );
    persistir("despesas", novaLista);
  },
  removerDespesa: (id) => {
    const novaLista = get().despesas.filter((d) => d.id !== id);
    persistir("despesas", novaLista);
  },

  // --- Colaboradores ---
  adicionarColaborador: (nome, telefone, especialidade, comissaoPercentual) => {
    const colaborador: Colaborador = {
      id: gerarId(),
      nome: nome.trim(),
      telefone: telefone.trim(),
      especialidade: especialidade.trim(),
      comissaoPercentual,
      ativo: true,
      criadoEm: new Date().toISOString(),
    };
    const novaLista = [...get().colaboradores, colaborador];
    persistir("colaboradores", novaLista);
  },
  editarColaborador: (id, nome, telefone, especialidade, comissaoPercentual) => {
    const novaLista = get().colaboradores.map((c) =>
      c.id === id
        ? { ...c, nome: nome.trim(), telefone: telefone.trim(), especialidade: especialidade.trim(), comissaoPercentual }
        : c
    );
    persistir("colaboradores", novaLista);
  },
  toggleColaboradorAtivo: (id) => {
    const novaLista = get().colaboradores.map((c) =>
      c.id === id ? { ...c, ativo: !c.ativo } : c
    );
    persistir("colaboradores", novaLista);
  },
  removerColaborador: (id) => {
    const novaLista = get().colaboradores.filter((c) => c.id !== id);
    persistir("colaboradores", novaLista);
  },

  // --- Backup ---
  exportarBackup: () => {
    const state = get();
    const dados: DadosBackup = {
      versao: "12.0",
      exportadoEm: new Date().toISOString(),
      empresa: state.empresa,
      chavesPix: state.chavesPix,
      servicos: state.servicos,
      clientes: state.clientes,
      vendas: state.vendas,
      agendamentos: state.agendamentos,
      despesas: state.despesas,
      colaboradores: state.colaboradores,
    };
    return JSON.stringify(dados, null, 2);
  },
  importarBackup: (json) => {
    try {
      const dados = JSON.parse(json) as DadosBackup;
      if (!dados.versao) return false;
      salvar("empresa", dados.empresa);
      salvar("chavesPix", dados.chavesPix || []);
      salvar("servicos", dados.servicos || []);
      salvar("clientes", dados.clientes || []);
      salvar("vendas", dados.vendas || []);
      salvar("agendamentos", dados.agendamentos || []);
      salvar("despesas", dados.despesas || []);
      salvar("colaboradores", dados.colaboradores || []);
      set({
        empresa: dados.empresa,
        chavesPix: dados.chavesPix || [],
        servicos: dados.servicos || [],
        clientes: dados.clientes || [],
        vendas: dados.vendas || [],
        agendamentos: dados.agendamentos || [],
        despesas: dados.despesas || [],
        colaboradores: dados.colaboradores || [],
      });
      return true;
    } catch {
      return false;
    }
  },
  obterChavePixAtiva: () => {
    return get().chavesPix.find((c) => c.ativa);
  },
  inicializarLogoPadrao: async () => {
    const empresaAtual = get().empresa;
    if (empresaAtual.logoBase64) return; // Já tem logo
    const base64 = await obterLogoDefault();
    if (base64) {
      const nova = { ...empresaAtual, logoBase64: base64 };
      persistir("empresa", nova);
    }
  },
}));
