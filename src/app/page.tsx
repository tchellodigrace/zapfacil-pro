"use client";

import { useState, useCallback, useEffect } from "react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  Sun,
  Moon,
  FileText,
  BarChart3,
  Building2,
  LayoutDashboard,
  CalendarDays,
  Receipt,
  Users,
  LogOut,
  Bot,
  QrCode,
  MessageSquare,
  Send,
  TrendingUp,
  GitBranch,
} from "lucide-react";
import { EmpresaPanel } from "@/components/erp/empresa-panel";
import { CatalogoServicos } from "@/components/erp/catalogo-servicos";
import { CRMClientes } from "@/components/erp/crm-clientes";
import { LancamentoForm } from "@/components/erp/lancamento-form";
import { AcoesCupom } from "@/components/erp/acoes-cupom";
import { Historico } from "@/components/erp/historico";
import { DashboardGrafico } from "@/components/erp/dashboard-grafico";
import { PainelAgendamento } from "@/components/erp/painel-agendamento";
import { PainelDespesas } from "@/components/erp/painel-despesas";
import { PainelColaboradores } from "@/components/erp/painel-colaboradores";
import { InicializadorLogo } from "@/components/erp/inicializador-logo";
import { TelaLogin, destruirSessao } from "@/components/erp/tela-login";
import { ZapBotConexao } from "@/components/zapbot/conexao";
import { ZapBotChatbot } from "@/components/zapbot/chatbot-config";
import { ZapBotMensagens } from "@/components/zapbot/mensagens-log";
import { ZapBotDashboard } from "@/components/zapbot/dashboard";
import { ZapBotDisparo } from "@/components/zapbot/disparo-massa";
import { ZapBotFluxos } from "@/components/zapbot/fluxos-automacao";
import { FunilLeads } from "@/components/crm/funil-leads";

import type { Venda } from "@/types";

const SESSION_KEY = "zapfacil_session";
const ZAPBOT_KEY = "zapfacil_zapbot_habilitado";
const DISPARO_KEY = "zapfacil_disparo_habilitado";
const FUNIL_KEY = "zapfacil_funil_habilitado";
const FLUXOS_KEY = "zapfacil_fluxos_habilitado";

function verificarSessao(): boolean {
  if (typeof window === "undefined") return false;
  return sessionStorage.getItem(SESSION_KEY) === "autenticado";
}

function verificarFeatureHabilitada(key: string): boolean {
  if (typeof window === "undefined") return false;
  try {
    const item = localStorage.getItem(key);
    return item === "true";
  } catch {
    return false;
  }
}

function verificarZapBotHabilitado(): boolean {
  return verificarFeatureHabilitada(ZAPBOT_KEY);
}
function verificarDisparoHabilitado(): boolean {
  return verificarFeatureHabilitada(DISPARO_KEY);
}
function verificarFunilHabilitado(): boolean {
  return verificarFeatureHabilitada(FUNIL_KEY);
}
function verificarFluxosHabilitado(): boolean {
  return verificarFeatureHabilitada(FLUXOS_KEY);
}

const AUTH_KEY = "zapfacil_auth";

function carregarNomeLogin(): string {
  if (typeof window === "undefined") return "";
  try {
    const item = localStorage.getItem(AUTH_KEY);
    if (!item) return "";
    const cred = JSON.parse(item);
    return cred?.nomeResponsavel || "";
  } catch (e) {
    console.warn("Erro ao ler nome do usuario logado:", e);
    return "";
  }
}

export default function ZapFacilPage() {
  const { theme, setTheme } = useTheme();
  const [autenticado, setAutenticado] = useState<boolean | null>(null);
  const [vendaAtual, setVendaAtual] = useState<Venda | null>(null);
  const [abaAtiva, setAbaAtiva] = useState("lancamento");
  const [zapBotAba, setZapBotAba] = useState("conexao");
  const [zapBotHabilitado, setZapBotHabilitado] = useState(false);
  const [disparoHabilitado, setDisparoHabilitado] = useState(false);
  const [funilHabilitado, setFunilHabilitado] = useState(false);
  const [fluxosHabilitado, setFluxosHabilitado] = useState(false);
  const [nomeLogin, setNomeLogin] = useState("");

  useEffect(() => {
    setAutenticado(verificarSessao());
    if (verificarSessao()) {
      setNomeLogin(carregarNomeLogin());
    }
    // Verificar features habilitadas pelo admin
    setZapBotHabilitado(verificarZapBotHabilitado());
    setDisparoHabilitado(verificarDisparoHabilitado());
    setFunilHabilitado(verificarFunilHabilitado());
    setFluxosHabilitado(verificarFluxosHabilitado());
    // Escutar mudancas no localStorage (admin pode ativar/desativar)
    const interval = setInterval(() => {
      setZapBotHabilitado(verificarZapBotHabilitado());
      setDisparoHabilitado(verificarDisparoHabilitado());
      setFunilHabilitado(verificarFunilHabilitado());
      setFluxosHabilitado(verificarFluxosHabilitado());
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  const handleAutenticado = useCallback(() => {
    setAutenticado(true);
    setNomeLogin(carregarNomeLogin());
  }, []);

  const handleLogout = useCallback(() => {
    destruirSessao();
    setAutenticado(false);
  }, []);

  const handleVendaCriada = useCallback((venda: Venda) => {
    setVendaAtual(venda);
    setAbaAtiva("lancamento");
  }, []);

  const handleReemitir = useCallback((venda: Venda) => {
    setVendaAtual(venda);
    setAbaAtiva("lancamento");
    setTimeout(() => {
      document
        .getElementById("cupom-section")
        ?.scrollIntoView({ behavior: "smooth" });
    }, 100);
  }, []);

  // Aguardando verificação de sessão
  if (autenticado === null) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-white to-emerald-50/30 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950">
        <div className="animate-pulse flex flex-col items-center gap-3">
          <div className="w-16 h-16 rounded-2xl bg-emerald-100 dark:bg-emerald-900/30" />
          <div className="h-4 w-32 bg-gray-200 dark:bg-gray-800 rounded" />
        </div>
      </div>
    );
  }

  // Tela de login
  if (!autenticado) {
    return <TelaLogin onAutenticado={handleAutenticado} />;
  }

  // === SISTEMA ERP (autenticado) ===
  return (
    <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-950">
      <InicializadorLogo />
      {/* Header */}
      <header className="bg-white dark:bg-gray-900 shadow-sm border-b border-gray-200 dark:border-gray-800 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto flex justify-between items-center px-4 py-2">
          <div className="flex items-center gap-3">
            <img
              src="/logo-empresa.png"
              alt="Logo"
              className="h-11 w-auto object-contain"
            />
            {nomeLogin && (
              <div className="hidden sm:flex flex-col">
                <span className="text-xs text-gray-400 dark:text-gray-500 leading-tight">Ola,</span>
                <span className="text-sm font-semibold text-gray-700 dark:text-gray-200 leading-tight">{nomeLogin}</span>
              </div>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Badge
              variant="outline"
              className="text-emerald-700 dark:text-emerald-400 text-[10px] border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950 font-semibold"
            >
              PRO
            </Badge>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
                    onClick={() =>
                      setTheme(theme === "dark" ? "light" : "dark")
                    }
                  >
                    {theme === "dark" ? (
                      <Sun className="h-4 w-4" />
                    ) : (
                      <Moon className="h-4 w-4" />
                    )}
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>
                    {theme === "dark"
                      ? "Modo Claro"
                      : "Modo Escuro"}
                  </p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30"
                    onClick={handleLogout}
                  >
                    <LogOut className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Sair do Sistema</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl mx-auto w-full p-4 md:p-6">
        <Tabs
          value={abaAtiva}
          onValueChange={setAbaAtiva}
          className="space-y-4"
        >
          <TabsList className="grid w-full grid-cols-4 sm:grid-cols-12 h-auto p-1 bg-white dark:bg-gray-900 border shadow-sm">
            <TabsTrigger
              value="lancamento"
              className="text-xs py-2 data-[state=active]:bg-emerald-600 data-[state=active]:text-white"
            >
              <FileText className="h-3.5 w-3.5 mr-1.5" />
              <span className="hidden sm:inline">Lancar</span>
              <span className="sm:hidden">Lanc.</span>
            </TabsTrigger>
            <TabsTrigger
              value="cadastros"
              className="text-xs py-2 data-[state=active]:bg-emerald-600 data-[state=active]:text-white"
            >
              <Building2 className="h-3.5 w-3.5 mr-1.5" />
              <span className="hidden sm:inline">Cadastros</span>
              <span className="sm:hidden">Cad.</span>
            </TabsTrigger>
            <TabsTrigger
              value="agenda"
              className="text-xs py-2 data-[state=active]:bg-emerald-600 data-[state=active]:text-white"
            >
              <CalendarDays className="h-3.5 w-3.5 mr-1.5" />
              <span className="hidden sm:inline">Agenda</span>
              <span className="sm:hidden">Ag.</span>
            </TabsTrigger>
            <TabsTrigger
              value="financeiro"
              className="text-xs py-2 data-[state=active]:bg-emerald-600 data-[state=active]:text-white"
            >
              <Receipt className="h-3.5 w-3.5 mr-1.5" />
              <span className="hidden sm:inline">Financeiro</span>
              <span className="sm:hidden">Fin.</span>
            </TabsTrigger>
            <TabsTrigger
              value="equipe"
              className="text-xs py-2 data-[state=active]:bg-emerald-600 data-[state=active]:text-white hidden sm:inline-flex"
            >
              <Users className="h-3.5 w-3.5 mr-1.5" />
              Equipe
            </TabsTrigger>
            <TabsTrigger
              value="dashboard"
              className="text-xs py-2 data-[state=active]:bg-emerald-600 data-[state=active]:text-white hidden sm:inline-flex"
            >
              <LayoutDashboard className="h-3.5 w-3.5 mr-1.5" />
              Dashboard
            </TabsTrigger>
            <TabsTrigger
              value="historico"
              className="text-xs py-2 data-[state=active]:bg-emerald-600 data-[state=active]:text-white hidden sm:inline-flex"
            >
              <BarChart3 className="h-3.5 w-3.5 mr-1.5" />
              Relatorios
            </TabsTrigger>

            <TabsTrigger
              value="zapbot"
              className="text-xs py-2 data-[state=active]:bg-emerald-600 data-[state=active]:text-white"
              style={{ display: zapBotHabilitado ? "" : "none" }}
            >
              <Bot className="h-3.5 w-3.5 mr-1.5" />
              <span className="hidden sm:inline">ZapBot</span>
              <span className="sm:hidden">Bot</span>
            </TabsTrigger>

            <TabsTrigger
              value="disparo"
              className="text-xs py-2 data-[state=active]:bg-emerald-600 data-[state=active]:text-white"
              style={{ display: disparoHabilitado ? "" : "none" }}
            >
              <Send className="h-3.5 w-3.5 mr-1.5" />
              <span className="hidden sm:inline">Disparo</span>
              <span className="sm:hidden">Disp.</span>
            </TabsTrigger>

            <TabsTrigger
              value="funil"
              className="text-xs py-2 data-[state=active]:bg-emerald-600 data-[state=active]:text-white"
              style={{ display: funilHabilitado ? "" : "none" }}
            >
              <TrendingUp className="h-3.5 w-3.5 mr-1.5" />
              <span className="hidden sm:inline">Funil</span>
              <span className="sm:hidden">Fun.</span>
            </TabsTrigger>

            <TabsTrigger
              value="fluxos"
              className="text-xs py-2 data-[state=active]:bg-emerald-600 data-[state=active]:text-white"
              style={{ display: fluxosHabilitado ? "" : "none" }}
            >
              <GitBranch className="h-3.5 w-3.5 mr-1.5" />
              <span className="hidden sm:inline">Fluxos</span>
              <span className="sm:hidden">Flx.</span>
            </TabsTrigger>

          </TabsList>

          {/* Tab Lancamento */}
          <TabsContent value="lancamento" className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <LancamentoForm onVendaCriada={handleVendaCriada} />
              <div id="cupom-section">
                <AcoesCupom vendaAtual={vendaAtual} />
              </div>
            </div>
          </TabsContent>

          {/* Tab Cadastros */}
          <TabsContent value="cadastros" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="lg:col-span-1">
                <EmpresaPanel />
              </div>
              <CatalogoServicos />
              <CRMClientes />
            </div>
          </TabsContent>

          {/* Tab Agenda */}
          <TabsContent value="agenda">
            <PainelAgendamento />
          </TabsContent>

          {/* Tab Financeiro (Despesas) */}
          <TabsContent value="financeiro">
            <PainelDespesas />
          </TabsContent>

          {/* Tab Equipe */}
          <TabsContent value="equipe">
            <div className="max-w-2xl mx-auto">
              <PainelColaboradores />
            </div>
          </TabsContent>

          {/* Tab Dashboard */}
          <TabsContent value="dashboard">
            <DashboardGrafico />
          </TabsContent>

          {/* Tab Relatorios */}
          <TabsContent value="historico">
            <Historico onReemitir={handleReemitir} />
          </TabsContent>

          {/* Tab ZapBot */}
          <TabsContent value="zapbot" className="space-y-4" style={{ display: zapBotHabilitado ? "" : "none" }}>
            {/* Sub-tabs do ZapBot */}
            <div className="flex flex-wrap gap-2 bg-white dark:bg-gray-900 border rounded-xl p-2 shadow-sm">
              {[
                { id: "conexao", label: "Conexao", icon: <QrCode className="h-3.5 w-3.5" /> },
                { id: "chatbot", label: "Chatbot", icon: <Bot className="h-3.5 w-3.5" /> },
                { id: "mensagens", label: "Mensagens", icon: <MessageSquare className="h-3.5 w-3.5" /> },
                { id: "dashbot", label: "Dashboard", icon: <LayoutDashboard className="h-3.5 w-3.5" /> },
              ].map((sub) => (
                <button
                  key={sub.id}
                  onClick={() => setZapBotAba(sub.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    zapBotAba === sub.id
                      ? "bg-emerald-600 text-white"
                      : "text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
                  }`}
                >
                  {sub.icon}
                  {sub.label}
                </button>
              ))}
            </div>

            {zapBotAba === "conexao" && <ZapBotConexao />}
            {zapBotAba === "chatbot" && <ZapBotChatbot />}
            {zapBotAba === "mensagens" && <ZapBotMensagens />}
            {zapBotAba === "dashbot" && <ZapBotDashboard />}
          </TabsContent>

          {/* Tab Disparo em Massa */}
          <TabsContent value="disparo" className="space-y-4" style={{ display: disparoHabilitado ? "" : "none" }}>
            <ZapBotDisparo />
          </TabsContent>

          {/* Tab Funil de Leads */}
          <TabsContent value="funil" className="space-y-4" style={{ display: funilHabilitado ? "" : "none" }}>
            <FunilLeads />
          </TabsContent>

          {/* Tab Fluxos de Automacao */}
          <TabsContent value="fluxos" className="space-y-4" style={{ display: fluxosHabilitado ? "" : "none" }}>
            <ZapBotFluxos />
          </TabsContent>

        </Tabs>
      </main>

      {/* Footer */}
      <footer className="bg-gray-800 dark:bg-gray-900 text-center py-3 text-[10px] text-gray-400 px-4 border-t border-gray-700 mt-auto">
        <p>&copy; 2026 ZapFacil Mobile Ecosystem. Todos os direitos reservados.</p>
      </footer>
    </div>
  );
}