"use client";

import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Eye,
  EyeOff,
  Lock,
  ArrowRight,
  ShieldCheck,
  Mail,
  Building2,
  User,
} from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Phone } from "lucide-react";

const AUTH_KEY = "zapfacil_auth";
const SESSION_KEY = "zapfacil_session";

interface Credenciais {
  email: string;
  senha: string;
  nomeEmpresa: string;
  nomeResponsavel: string;
  telefone: string;
}

function carregarCredenciais(): Credenciais | null {
  if (typeof window === "undefined") return null;
  try {
    const item = localStorage.getItem(AUTH_KEY);
    return item ? (JSON.parse(item) as Credenciais) : null;
  } catch (e) {
    console.warn("Erro ao carregar credenciais salvas:", e);
    return null;
  }
}

function salvarCredenciais(cred: Credenciais): boolean {
  if (typeof window === "undefined") return false;
  try {
    localStorage.setItem(AUTH_KEY, JSON.stringify(cred));
    return true;
  } catch (e) {
    console.error("Erro ao salvar credenciais:", e);
    return false;
  }
}

function criarSessao(): void {
  if (typeof window === "undefined") return;
  sessionStorage.setItem(SESSION_KEY, "autenticado");
}

function verificarSessao(): boolean {
  if (typeof window === "undefined") return false;
  return sessionStorage.getItem(SESSION_KEY) === "autenticado";
}

function destruirSessao(): void {
  if (typeof window === "undefined") return;
  sessionStorage.removeItem(SESSION_KEY);
}

export function TelaLogin({ onAutenticado }: { onAutenticado: () => void }) {
  const [temCredenciais, setTemCredenciais] = useState<boolean | null>(null);
  const [mostrarCadastro, setMostrarCadastro] = useState(false);
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");
  const [nomeEmpresa, setNomeEmpresa] = useState("");
  const [nomeResponsavel, setNomeResponsavel] = useState("");
  const [telefone, setTelefone] = useState("");
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [mostrarConfirmar, setMostrarConfirmar] = useState(false);
  const [carregando, setCarregando] = useState(false);
  const [etapaCadastro, setEtapaCadastro] = useState(0);
  const [dialogRecuperar, setDialogRecuperar] = useState(false);
  const [recuperarEmail, setRecuperarEmail] = useState("");
  const [recuperarTelefone, setRecuperarTelefone] = useState("");
  const [enviandoPedido, setEnviandoPedido] = useState(false);

  useEffect(() => {
    if (verificarSessao()) {
      onAutenticado();
      return;
    }
    const cred = carregarCredenciais();
    setTemCredenciais(!!cred);
  }, [onAutenticado]);

  const handleCriarConta = useCallback(() => {
    if (!nomeEmpresa.trim()) {
      toast.error("Informe o nome da empresa.");
      return;
    }
    if (!nomeResponsavel.trim()) {
      toast.error("Informe seu nome.");
      return;
    }
    if (!email.trim() || !email.includes("@")) {
      toast.error("Informe um e-mail valido.");
      return;
    }
    if (!senha.trim() || senha.length < 6) {
      toast.error("A senha deve ter pelo menos 6 caracteres.");
      return;
    }
    if (senha !== confirmarSenha) {
      toast.error("As senhas nao conferem.");
      return;
    }

    const cred: Credenciais = {
      email: email.trim().toLowerCase(),
      senha,
      nomeEmpresa: nomeEmpresa.trim(),
      nomeResponsavel: nomeResponsavel.trim(),
      telefone: telefone.trim(),
    };
    if (!salvarCredenciais(cred)) {
      toast.error("Não foi possível salvar seus dados. O armazenamento pode estar cheio.");
      return;
    }
    criarSessao();

    // Salvar registro do cliente no localStorage (visivel pelo admin)
    const registroCliente = {
      usuario: nomeResponsavel.trim(),
      nomeEmpresa: nomeEmpresa.trim(),
      telefone: telefone.trim(),
      email: email.trim().toLowerCase(),
      senha,
      registradoEm: new Date().toISOString(),
    };

    // Metodo 1: salvar direto no localStorage como sistema novo (fallback garantido)
    const ADMIN_PREFIX = "zapfacil_admin_";
    try {
      const sistemasRaw = localStorage.getItem(`${ADMIN_PREFIX}sistemas`);
      const sistemas = sistemasRaw ? JSON.parse(sistemasRaw) : [];
      const novoSistema = {
        id: `${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
        empresa: registroCliente.nomeEmpresa,
        responsavel: registroCliente.usuario,
        telefone: registroCliente.telefone,
        email: registroCliente.email,
        cidade: "",
        dataInstalacao: new Date().toISOString().split("T")[0],
        dataVencimento: "",
        status: "TRIAL",
        plano: "PRO",
        tipoLicenca: "ALUGUEL",
        valorMensal: 0,
        valorAquisicao: 0,
        taxaInstalacao: 0,
        observacoes: "Registro automatico via link",
        criadoEm: registroCliente.registradoEm,
        dadosRegistro: registroCliente,
      };
      sistemas.unshift(novoSistema);
      localStorage.setItem(`${ADMIN_PREFIX}sistemas`, JSON.stringify(sistemas));
    } catch (e) {
      console.error("Erro ao salvar registro no admin store:", e);
    }

    // Metodo 2: tentar via Zustand store (se disponivel)
    try {
      import("@/hooks/use-admin-store").then(({ useAdminStore }) => {
        useAdminStore.getState().recarregarDados();
      }).catch(() => {});
    } catch {
      // Admin store pode nao estar disponivel
    }

    toast.success("Conta criada com sucesso!");
    onAutenticado();
  }, [email, senha, confirmarSenha, nomeEmpresa, nomeResponsavel, telefone, onAutenticado]);

  const handleRecuperarSenha = useCallback(() => {
    if (!recuperarEmail.trim() || !recuperarEmail.includes("@")) {
      toast.error("Informe um e-mail valido.");
      return;
    }
    setEnviandoPedido(true);
    setTimeout(() => {
      import("@/hooks/use-admin-store").then(({ useAdminStore }) => {
        useAdminStore.getState().criarPedidoRecuperacao(
          recuperarEmail.trim(),
          recuperarTelefone.trim()
        );
      }).catch(() => {});
      setEnviandoPedido(false);
      setDialogRecuperar(false);
      setRecuperarEmail("");
      setRecuperarTelefone("");
      toast.success(
        "Pedido enviado ao administrador! Voce recebera seus dados de acesso pelo WhatsApp."
      );
    }, 800);
  }, [recuperarEmail, recuperarTelefone]);

  const handleLogin = useCallback(() => {
    if (!email.trim() || !senha.trim()) {
      toast.error("Preencha e-mail e senha.");
      return;
    }
    setCarregando(true);
    setTimeout(() => {
      const emailNorm = email.trim().toLowerCase();

      // 1. Verificar credenciais ja salvas no zapfacil_auth
      const cred = carregarCredenciais();
      if (
        cred &&
        cred.email === emailNorm &&
        cred.senha === senha
      ) {
        criarSessao();
        toast.success(`Bem-vindo, ${cred.nomeResponsavel}!`);
        onAutenticado();
        setCarregando(false);
        return;
      }

      // 2. Verificar credenciais definidas pelo admin em zapfacil_admin_sistemas
      try {
        const ADMIN_PREFIX = "zapfacil_admin_";
        const sistemasRaw = localStorage.getItem(`${ADMIN_PREFIX}sistemas`);
        if (sistemasRaw) {
          const sistemas = JSON.parse(sistemasRaw);
          const sistemaAdmin = sistemas.find(
            (s: any) =>
              s.dadosRegistro &&
              s.dadosRegistro.email &&
              s.dadosRegistro.email.toLowerCase() === emailNorm &&
              s.dadosRegistro.senha === senha
          );
          if (sistemaAdmin && sistemaAdmin.dadosRegistro) {
            // Encontrou! Salvar no zapfacil_auth para proximos logins
            const novasCred: Credenciais = {
              email: sistemaAdmin.dadosRegistro.email,
              senha: sistemaAdmin.dadosRegistro.senha,
              nomeEmpresa: sistemaAdmin.dadosRegistro.nomeEmpresa || sistemaAdmin.empresa,
              nomeResponsavel: sistemaAdmin.dadosRegistro.usuario || sistemaAdmin.responsavel,
              telefone: sistemaAdmin.dadosRegistro.telefone || sistemaAdmin.telefone || "",
            };
            salvarCredenciais(novasCred);
            criarSessao();
            toast.success(`Bem-vindo, ${novasCred.nomeResponsavel}!`);
            onAutenticado();
            setCarregando(false);
            return;
          }
        }
      } catch (e) {
        console.error("Erro ao verificar credenciais admin:", e);
      }

      // 3. Nenhuma credencial encontrada
      toast.error("E-mail ou senha incorretos.");
      setCarregando(false);
    }, 800);
  }, [email, senha, onAutenticado]);

  // Loading
  if (temCredenciais === null) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <img src="/logo-empresa.png" alt="" className="h-24 w-auto object-contain animate-pulse opacity-40" />
      </div>
    );
  }

  // === CADASTRO (primeiro acesso) ===
  if (mostrarCadastro) {
    const podeAvancarEtapa0 = nomeEmpresa.trim() && nomeResponsavel.trim() && email.trim().includes("@");
    const podeAvancarEtapa1 = telefone.trim().length >= 10;

    return (
      <div className="min-h-screen bg-white flex">
        {/* Lado esquerdo - branding */}
        <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-emerald-600 to-emerald-800 p-12 flex-col justify-between relative overflow-hidden">
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-20 left-10 w-72 h-72 rounded-full bg-white/20 blur-3xl" />
            <div className="absolute bottom-20 right-10 w-96 h-96 rounded-full bg-white/10 blur-3xl" />
          </div>
          <div className="relative z-10">
            <img src="/logo-empresa.png" alt="Logo" className="h-16 w-auto object-contain brightness-0 invert" />
          </div>
          <div className="relative z-10 space-y-6">
            <h2 className="text-3xl font-bold text-white leading-tight">
              Configure seu sistema<br />de gestao em 2 minutos.
            </h2>
            <p className="text-emerald-100 text-sm leading-relaxed max-w-md">
              Preencha seus dados para criar sua conta. Depois e so comecar a usar: lancar vendas, agendar clientes, controlar financeiro e muito mais.
            </p>
            <div className="flex items-center gap-4 pt-4">
              <div className="flex -space-x-2">
                {["bg-amber-400", "bg-blue-400", "bg-pink-400", "bg-purple-400"].map((c, i) => (
                  <div key={i} className={`w-8 h-8 rounded-full ${c} border-2 border-emerald-700 flex items-center justify-center text-[10px] font-bold text-white`}>
                    {["A", "B", "C", "D"][i]}
                  </div>
                ))}
              </div>
              <p className="text-emerald-200 text-xs">
                <span className="font-semibold">+2.000 empresas</span> ja usam o sistema
              </p>
            </div>
          </div>
          <div className="relative z-10 flex items-center gap-2 text-emerald-200 text-[11px]">
            <ShieldCheck className="w-3.5 h-3.5" />
            Seus dados ficam salvos apenas no seu dispositivo
          </div>
        </div>

        {/* Lado direito - formulário */}
        <div className="flex-1 flex items-center justify-center p-6 sm:p-12">
          <div className="w-full max-w-md space-y-8">
            {/* Header mobile */}
            <div className="lg:hidden text-center space-y-4">
              <img src="/logo-empresa.png" alt="Logo" className="h-20 w-auto mx-auto object-contain" />
              <div>
                <h2 className="text-xl font-bold text-gray-900">Criar sua conta</h2>
                <p className="text-sm text-gray-500 mt-1">Configure o sistema em poucos passos</p>
              </div>
            </div>

            {/* Steps indicator */}
            <div className="hidden lg:flex items-center gap-2">
              {[0, 1, 2].map((i) => (
                <div key={i} className="flex items-center gap-2">
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                    etapaCadastro > i
                      ? "bg-emerald-600 text-white"
                      : etapaCadastro === i
                        ? "bg-emerald-100 text-emerald-700 ring-2 ring-emerald-600"
                        : "bg-gray-100 text-gray-400"
                  }`}>
                    {etapaCadastro > i ? "✓" : i + 1}
                  </div>
                  {i < 2 && (
                    <div className={`w-12 h-0.5 transition-colors ${etapaCadastro > i ? "bg-emerald-600" : "bg-gray-200"}`} />
                  )}
                </div>
              ))}
            </div>

            {/* Etapa 0: Dados da empresa */}
            {etapaCadastro === 0 && (
              <div className="space-y-5">
                <div className="hidden lg:block">
                  <h3 className="text-lg font-semibold text-gray-900">Dados da empresa</h3>
                  <p className="text-sm text-gray-500 mt-0.5">Como podemos chamar seu negocio?</p>
                </div>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-gray-700">Nome da empresa</Label>
                    <div className="relative">
                      <Building2 className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <Input
                        placeholder="Ex: Barbearia do Joao"
                        value={nomeEmpresa}
                        onChange={(e) => setNomeEmpresa(e.target.value)}
                        className="pl-11 h-12 text-sm rounded-xl border-gray-200 focus-visible:ring-emerald-500"
                        autoFocus
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-gray-700">Seu nome</Label>
                    <div className="relative">
                      <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <Input
                        placeholder="Ex: Joao Silva"
                        value={nomeResponsavel}
                        onChange={(e) => setNomeResponsavel(e.target.value)}
                        className="pl-11 h-12 text-sm rounded-xl border-gray-200 focus-visible:ring-emerald-500"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-gray-700">E-mail</Label>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <Input
                        type="email"
                        placeholder="contato@empresa.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="pl-11 h-12 text-sm rounded-xl border-gray-200 focus-visible:ring-emerald-500"
                        onKeyDown={(e) => e.key === "Enter" && podeAvancarEtapa0 && setEtapaCadastro(1)}
                      />
                    </div>
                  </div>
                </div>
                <Button
                  className="w-full h-12 bg-emerald-600 hover:bg-emerald-700 text-sm font-semibold rounded-xl"
                  disabled={!podeAvancarEtapa0}
                  onClick={() => setEtapaCadastro(1)}
                >
                  Continuar
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </div>
            )}

            {/* Etapa 1: Contato */}
            {etapaCadastro === 1 && (
              <div className="space-y-5">
                <div className="hidden lg:block">
                  <h3 className="text-lg font-semibold text-gray-900">Contato</h3>
                  <p className="text-sm text-gray-500 mt-0.5">Como podemos entrar em contato?</p>
                </div>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-gray-700">Telefone / WhatsApp</Label>
                    <Input
                      placeholder="(00) 00000-0000"
                      value={telefone}
                      onChange={(e) => setTelefone(e.target.value)}
                      className="h-12 text-sm rounded-xl border-gray-200 focus-visible:ring-emerald-500"
                      autoFocus
                    />
                    <p className="text-xs text-gray-400">Opcional, mas recomendado para suporte via WhatsApp</p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <Button
                    variant="outline"
                    className="flex-1 h-12 rounded-xl text-sm font-medium border-gray-200"
                    onClick={() => setEtapaCadastro(0)}
                  >
                    Voltar
                  </Button>
                  <Button
                    className="flex-1 h-12 bg-emerald-600 hover:bg-emerald-700 text-sm font-semibold rounded-xl"
                    onClick={() => setEtapaCadastro(2)}
                  >
                    Continuar
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </div>
              </div>
            )}

            {/* Etapa 2: Senha */}
            {etapaCadastro === 2 && (
              <div className="space-y-5">
                <div className="hidden lg:block">
                  <h3 className="text-lg font-semibold text-gray-900">Seguranca</h3>
                  <p className="text-sm text-gray-500 mt-0.5">Crie uma senha para proteger seu acesso.</p>
                </div>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-gray-700">Senha</Label>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <Input
                        type={mostrarSenha ? "text" : "password"}
                        placeholder="Minimo 6 caracteres"
                        value={senha}
                        onChange={(e) => setSenha(e.target.value)}
                        className="pl-11 pr-11 h-12 text-sm rounded-xl border-gray-200 focus-visible:ring-emerald-500"
                        onKeyDown={(e) => e.key === "Enter" && handleCriarConta()}
                        autoFocus
                      />
                      <button
                        type="button"
                        onClick={() => setMostrarSenha(!mostrarSenha)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                      >
                        {mostrarSenha ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                    {/* Indicador de forca */}
                    {senha.length > 0 && (
                      <div className="space-y-1.5">
                        <div className="flex gap-1">
                          {[0, 1, 2].map((i) => (
                            <div
                              key={i}
                              className={`h-1 flex-1 rounded-full transition-colors ${
                                senha.length >= 6 && senha.length < 8
                                  ? "bg-amber-400"
                                  : senha.length >= 8
                                    ? "bg-emerald-500"
                                    : "bg-gray-200"
                              }`}
                            />
                          ))}
                        </div>
                        <p className="text-[11px] text-gray-400">
                          {senha.length < 6
                            ? "Muito curta"
                            : senha.length < 8
                              ? "Razoavel"
                              : "Forte"}
                        </p>
                      </div>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-gray-700">Confirmar senha</Label>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <Input
                        type={mostrarConfirmar ? "text" : "password"}
                        placeholder="Repita a senha"
                        value={confirmarSenha}
                        onChange={(e) => setConfirmarSenha(e.target.value)}
                        className={`pl-11 pr-11 h-12 text-sm rounded-xl border-gray-200 focus-visible:ring-emerald-500 ${
                          confirmarSenha && confirmarSenha !== senha ? "border-red-300 focus-visible:ring-red-500" : ""
                        }`}
                        onKeyDown={(e) => e.key === "Enter" && handleCriarConta()}
                      />
                      <button
                        type="button"
                        onClick={() => setMostrarConfirmar(!mostrarConfirmar)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                      >
                        {mostrarConfirmar ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                    {confirmarSenha && confirmarSenha !== senha && (
                      <p className="text-xs text-red-500">As senhas nao conferem</p>
                    )}
                  </div>
                </div>
                <div className="flex gap-3">
                  <Button
                    variant="outline"
                    className="flex-1 h-12 rounded-xl text-sm font-medium border-gray-200"
                    onClick={() => setEtapaCadastro(1)}
                  >
                    Voltar
                  </Button>
                  <Button
                    className="flex-1 h-12 bg-emerald-600 hover:bg-emerald-700 text-sm font-semibold rounded-xl"
                    onClick={handleCriarConta}
                  >
                    Criar conta
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </div>
                <button type="button" onClick={() => setMostrarCadastro(false)} className="w-full text-center text-sm text-emerald-600 hover:text-emerald-700 font-medium underline underline-offset-4">Ja tem conta? Fazer login</button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // === LOGIN ===
  return (
    <div className="min-h-screen bg-white flex">
      {/* Lado esquerdo - branding */}
      <div className="hidden lg:flex lg:w-[45%] bg-gradient-to-br from-emerald-600 to-emerald-800 p-12 flex-col justify-between relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-10 w-72 h-72 rounded-full bg-white/20 blur-3xl" />
          <div className="absolute bottom-20 right-10 w-96 h-96 rounded-full bg-white/10 blur-3xl" />
        </div>
        <div className="relative z-10">
          <img src="/logo-empresa.png" alt="Logo" className="h-16 w-auto object-contain brightness-0 invert" />
        </div>
        <div className="relative z-10 space-y-4">
          <h2 className="text-3xl font-bold text-white leading-tight">
            Bem-vindo de volta.
          </h2>
          <p className="text-emerald-100 text-sm leading-relaxed max-w-sm">
            Acesse seu sistema de gestao e controle seu negocio de qualquer lugar.
          </p>
        </div>
        <div className="relative z-10 flex items-center gap-2 text-emerald-200 text-[11px]">
          <ShieldCheck className="w-3.5 h-3.5" />
          Seus dados ficam salvos apenas no seu dispositivo
        </div>
      </div>

      {/* Lado direito - login */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-sm space-y-8">
          <div className="lg:hidden text-center space-y-4">
            <img src="/logo-empresa.png" alt="Logo" className="h-20 w-auto mx-auto object-contain" />
            <h2 className="text-xl font-bold text-gray-900">Bem-vindo de volta</h2>
          </div>

          <div className="hidden lg:block space-y-1">
            <h2 className="text-2xl font-bold text-gray-900">Entrar</h2>
            <p className="text-sm text-gray-500">Use seu e-mail e senha para acessar</p>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label className="text-sm font-medium text-gray-700">E-mail</Label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  type="email"
                  placeholder="seu@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-11 h-12 text-sm rounded-xl border-gray-200 focus-visible:ring-emerald-500"
                  onKeyDown={(e) => e.key === "Enter" && handleLogin()}
                  autoFocus
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="text-sm font-medium text-gray-700">Senha</Label>
                <button
                  type="button"
                  className="text-xs text-emerald-600 hover:text-emerald-700 font-medium"
                  onClick={() => setDialogRecuperar(true)}
                >
                  Esqueceu a senha?
                </button>
              </div>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  type={mostrarSenha ? "text" : "password"}
                  placeholder="Sua senha"
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                  className="pl-11 pr-11 h-12 text-sm rounded-xl border-gray-200 focus-visible:ring-emerald-500"
                  onKeyDown={(e) => e.key === "Enter" && handleLogin()}
                />
                <button
                  type="button"
                  onClick={() => setMostrarSenha(!mostrarSenha)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  {mostrarSenha ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <Button
              className="w-full h-12 bg-emerald-600 hover:bg-emerald-700 text-sm font-semibold rounded-xl"
              onClick={handleLogin}
              disabled={carregando}
            >
              {carregando ? (
                <span className="flex items-center gap-2">
                  <span className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Entrando...
                </span>
              ) : (
                "Entrar no sistema"
              )}
            </Button>
          </div>

          <p className="text-center text-xs text-gray-400">
            Sistema protegido. Acesso privado e seguro.
          </p>
          <button type="button" onClick={() => setMostrarCadastro(true)} className="w-full text-center text-sm text-emerald-600 hover:text-emerald-700 font-medium underline underline-offset-4">Nao tem conta? Cadastre-se</button>
        </div>
      </div>

      {/* Dialog Esqueceu a Senha */}
      <Dialog open={dialogRecuperar} onOpenChange={setDialogRecuperar}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-base">
              <Lock className="h-5 w-5 text-emerald-600" />
              Recuperar acesso
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-gray-500 leading-relaxed">
              Informe o e-mail usado no cadastro. O administrador enviara seus dados de acesso pelo WhatsApp.
            </p>
            <div className="space-y-2">
              <Label className="text-sm font-medium text-gray-700">E-mail cadastrado</Label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  type="email"
                  placeholder="seu@email.com"
                  value={recuperarEmail}
                  onChange={(e) => setRecuperarEmail(e.target.value)}
                  className="pl-11 h-11 text-sm rounded-xl border-gray-200 focus-visible:ring-emerald-500"
                  onKeyDown={(e) => e.key === "Enter" && handleRecuperarSenha()}
                  autoFocus
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label className="text-sm font-medium text-gray-700">WhatsApp (opcional)</Label>
              <div className="relative">
                <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="(00) 00000-0000"
                  value={recuperarTelefone}
                  onChange={(e) => setRecuperarTelefone(e.target.value)}
                  className="pl-11 h-11 text-sm rounded-xl border-gray-200 focus-visible:ring-emerald-500"
                  onKeyDown={(e) => e.key === "Enter" && handleRecuperarSenha()}
                />
              </div>
              <p className="text-[11px] text-gray-400">Se informado, o admin usara este numero para contato</p>
            </div>
            <div className="flex gap-2 pt-1">
              <Button
                variant="outline"
                className="flex-1 h-11 rounded-xl text-sm"
                onClick={() => setDialogRecuperar(false)}
              >
                Cancelar
              </Button>
              <Button
                className="flex-1 h-11 bg-emerald-600 hover:bg-emerald-700 text-sm font-semibold rounded-xl"
                onClick={handleRecuperarSenha}
                disabled={enviandoPedido}
              >
                {enviandoPedido ? (
                  <span className="flex items-center gap-2">
                    <span className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Enviando...
                  </span>
                ) : (
                  <>
                    <ArrowRight className="h-4 w-4 mr-1" />
                    Solicitar
                  </>
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export { destruirSessao, carregarCredenciais };