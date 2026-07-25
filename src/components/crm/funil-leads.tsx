"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Plus,
  Trash2,
  User,
  MoveRight,
  X,
  Search,
  Edit3,
  Save,
} from "lucide-react";
import { toast } from "sonner";

// =============================================
// Tipos
// =============================================

type EtapaFunil =
  | "novo_lead"
  | "tentativa_contato"
  | "contatado"
  | "interessado"
  | "negociacao"
  | "fechado"
  | "perdido";

const ETAPAS_CONFIG: { id: EtapaFunil; label: string; color: string; bgColor: string; darkBgColor: string }[] = [
  { id: "novo_lead", label: "Novo Lead", color: "text-gray-600", bgColor: "bg-gray-100", darkBgColor: "dark:bg-gray-800" },
  { id: "tentativa_contato", label: "Tentativa", color: "text-blue-600", bgColor: "bg-blue-50", darkBgColor: "dark:bg-blue-950/30" },
  { id: "contatado", label: "Contatado", color: "text-cyan-600", bgColor: "bg-cyan-50", darkBgColor: "dark:bg-cyan-950/30" },
  { id: "interessado", label: "Interessado", color: "text-amber-600", bgColor: "bg-amber-50", darkBgColor: "dark:bg-amber-950/30" },
  { id: "negociacao", label: "Negociacao", color: "text-purple-600", bgColor: "bg-purple-50", darkBgColor: "dark:bg-purple-950/30" },
  { id: "fechado", label: "Fechado", color: "text-emerald-600", bgColor: "bg-emerald-50", darkBgColor: "dark:bg-emerald-950/30" },
  { id: "perdido", label: "Perdido", color: "text-red-600", bgColor: "bg-red-50", darkBgColor: "dark:bg-red-950/30" },
];

interface Lead {
  id: string;
  nome: string;
  telefone: string;
  email: string;
  empresa: string;
  etapa: EtapaFunil;
  tags: string[];
  nota: string;
  valorEstimado: number;
  criadoEm: string;
  atualizadoEm: string;
}

function gerarId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

const TAGS_PREDEFINIDAS = [
  "Quente",
  "Frio",
  "VIP",
  "Recomendado",
  "WhatsApp",
  "Instagram",
  "Site",
  "Indicacao",
];

// =============================================
// Componente
// =============================================

export function FunilLeads() {
  const [leads, setLeads] = useState<Lead[]>([
    {
      id: gerarId(), nome: "Maria Silva", telefone: "5511999990001", email: "maria@email.com",
      empresa: "Salao da Maria", etapa: "negociacao", tags: ["Quente", "WhatsApp"],
      nota: "Interessada no plano Premium", valorEstimado: 397, criadoEm: "2026-07-20", atualizadoEm: "2026-07-25",
    },
    {
      id: gerarId(), nome: "Joao Santos", telefone: "5511999990002", email: "joao@email.com",
      empresa: "Barbearia JS", etapa: "interessado", tags: ["Indicacao"],
      nota: "Quer ver demonstracao", valorEstimado: 197, criadoEm: "2026-07-22", atualizadoEm: "2026-07-24",
    },
    {
      id: gerarId(), nome: "Ana Oliveira", telefone: "5511999990003", email: "ana@email.com",
      empresa: "Studio Ana", etapa: "novo_lead", tags: ["Instagram"],
      nota: "", valorEstimado: 0, criadoEm: "2026-07-25", atualizadoEm: "2026-07-25",
    },
    {
      id: gerarId(), nome: "Pedro Costa", telefone: "5511999990004", email: "pedro@email.com",
      empresa: "Petshop Pedro", etapa: "contatado", tags: ["Site"],
      nota: "Agendou call para segunda", valorEstimado: 197, criadoEm: "2026-07-18", atualizadoEm: "2026-07-23",
    },
    {
      id: gerarId(), nome: "Lucia Lima", telefone: "5511999990005", email: "",
      empresa: "Lanchonete Lima", etapa: "tentativa_contato", tags: ["Frio"],
      nota: "Nao atendeu 2x", valorEstimado: 97, criadoEm: "2026-07-15", atualizadoEm: "2026-07-21",
    },
    {
      id: gerarId(), nome: "Carlos Souza", telefone: "5511999990006", email: "carlos@email.com",
      empresa: "Academia Souza", etapa: "fechado", tags: ["VIP", "WhatsApp"],
      nota: "Fechou plano Premium! Setup agendado.", valorEstimado: 397, criadoEm: "2026-07-10", atualizadoEm: "2026-07-20",
    },
    {
      id: gerarId(), nome: "Fernanda Rocha", telefone: "5511999990007", email: "fernanda@email.com",
      empresa: "Clinica Bella", etapa: "perdido", tags: ["Frio"],
      nota: "Sem orcamento no momento", valorEstimado: 0, criadoEm: "2026-07-05", atualizadoEm: "2026-07-19",
    },
    {
      id: gerarId(), nome: "Ricardo Mendes", telefone: "5511999990008", email: "",
      empresa: "Loja Mendes", etapa: "novo_lead", tags: ["Recomendado"],
      nota: "Indicado pelo Carlos Souza", valorEstimado: 197, criadoEm: "2026-07-25", atualizadoEm: "2026-07-25",
    },
  ]);

  const [showAddModal, setShowAddModal] = useState(false);
  const [editingLead, setEditingLead] = useState<Lead | null>(null);
  const [viewMode, setViewMode] = useState<"kanban" | "lista">("kanban");
  const [searchTerm, setSearchTerm] = useState("");
  const [filtroTag, setFiltroTag] = useState<string | null>(null);

  const [novoNome, setNovoNome] = useState("");
  const [novoTelefone, setNovoTelefone] = useState("");
  const [novoEmail, setNovoEmail] = useState("");
  const [novoEmpresa, setNovoEmpresa] = useState("");

  const [editNota, setEditNota] = useState("");
  const [editTags, setEditTags] = useState<string[]>([]);
  const [editValor, setEditValor] = useState("");

  const criarLead = () => {
    if (!novoNome.trim() || !novoTelefone.trim()) {
      toast.error("Nome e telefone sao obrigatorios");
      return;
    }
    const telLimpo = novoTelefone.replace(/\D/g, "");
    const lead: Lead = {
      id: gerarId(),
      nome: novoNome.trim(),
      telefone: telLimpo.startsWith("55") ? telLimpo : `55${telLimpo}`,
      email: novoEmail.trim(),
      empresa: novoEmpresa.trim(),
      etapa: "novo_lead",
      tags: [],
      nota: "",
      valorEstimado: 0,
      criadoEm: new Date().toISOString().split("T")[0],
      atualizadoEm: new Date().toISOString().split("T")[0],
    };
    setLeads([lead, ...leads]);
    setNovoNome("");
    setNovoTelefone("");
    setNovoEmail("");
    setNovoEmpresa("");
    setShowAddModal(false);
    toast.success("Lead adicionado ao funil!");
  };

  const moverLead = (leadId: string, novaEtapa: EtapaFunil) => {
    setLeads(
      leads.map((l) =>
        l.id === leadId
          ? { ...l, etapa: novaEtapa, atualizadoEm: new Date().toISOString().split("T")[0] }
          : l
      )
    );
  };

  const abrirEdicao = (lead: Lead) => {
    setEditingLead(lead);
    setEditNota(lead.nota);
    setEditTags([...lead.tags]);
    setEditValor(lead.valorEstimado > 0 ? lead.valorEstimado.toString() : "");
  };

  const salvarEdicao = () => {
    if (!editingLead) return;
    setLeads(
      leads.map((l) =>
        l.id === editingLead.id
          ? {
              ...l,
              nota: editNota,
              tags: editTags,
              valorEstimado: parseFloat(editValor) || 0,
              atualizadoEm: new Date().toISOString().split("T")[0],
            }
          : l
      )
    );
    setEditingLead(null);
    toast.success("Lead atualizado!");
  };

  const toggleTag = (tag: string) => {
    if (editTags.includes(tag)) {
      setEditTags(editTags.filter((t) => t !== tag));
    } else {
      setEditTags([...editTags, tag]);
    }
  };

  const deletarLead = (id: string) => {
    setLeads(leads.filter((l) => l.id !== id));
    toast.success("Lead removido");
  };

  const leadsFiltrados = leads.filter((l) => {
    const matchSearch =
      !searchTerm ||
      l.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
      l.empresa.toLowerCase().includes(searchTerm.toLowerCase()) ||
      l.telefone.includes(searchTerm);
    const matchTag = !filtroTag || l.tags.includes(filtroTag);
    return matchSearch && matchTag;
  });

  const leadsPorEtapa = (etapa: EtapaFunil) => leadsFiltrados.filter((l) => l.etapa === etapa);
  const valorTotalPipeline = leadsFiltrados.reduce((acc, l) => acc + l.valorEstimado, 0);
  const taxaConversao =
    leadsFiltrados.length > 0
      ? ((leadsFiltrados.filter((l) => l.etapa === "fechado").length / leadsFiltrados.length) * 100).toFixed(1)
      : "0";

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <MoveRight className="h-4 w-4 text-emerald-600" />
            Funil de Leads
          </h3>
          <p className="text-[11px] text-gray-500 dark:text-gray-400">
            Gerencie seus leads do primeiro contato ate o fechamento
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <Badge variant="outline" className="text-[10px]">
            {leadsFiltrados.length} leads
          </Badge>
          <Badge variant="outline" className="text-[10px] text-emerald-600 border-emerald-300 dark:border-emerald-700">
            R$ {valorTotalPipeline.toLocaleString("pt-BR")} pipeline
          </Badge>
          <Badge variant="outline" className="text-[10px] text-blue-600 border-blue-300 dark:border-blue-700">
            {taxaConversao}% conversao
          </Badge>

          <div className="flex bg-gray-100 dark:bg-gray-800 rounded-lg p-0.5">
            <button
              onClick={() => setViewMode("kanban")}
              className={`px-2 py-1 text-[10px] rounded-md transition-colors ${
                viewMode === "kanban"
                  ? "bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm"
                  : "text-gray-500"
              }`}
            >
              Kanban
            </button>
            <button
              onClick={() => setViewMode("lista")}
              className={`px-2 py-1 text-[10px] rounded-md transition-colors ${
                viewMode === "lista"
                  ? "bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm"
                  : "text-gray-500"
              }`}
            >
              Lista
            </button>
          </div>

          <Button size="sm" className="h-7 text-[10px] bg-emerald-600 hover:bg-emerald-700" onClick={() => setShowAddModal(true)}>
            <Plus className="h-3 w-3 mr-1" />
            Novo Lead
          </Button>
        </div>
      </div>

      {/* Search e filtros */}
      <div className="flex flex-wrap gap-2 items-center">
        <div className="relative flex-1 min-w-[200px] max-w-[300px]">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-400" />
          <Input
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar lead..."
            className="text-xs h-8 pl-8"
          />
        </div>
        <div className="flex gap-1 flex-wrap">
          <button
            onClick={() => setFiltroTag(null)}
            className={`px-2 py-1 text-[10px] rounded-full border transition-colors ${
              !filtroTag
                ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300"
                : "border-gray-200 dark:border-gray-700 text-gray-500"
            }`}
          >
            Todos
          </button>
          {TAGS_PREDEFINIDAS.map((tag) => (
            <button
              key={tag}
              onClick={() => setFiltroTag(filtroTag === tag ? null : tag)}
              className={`px-2 py-1 text-[10px] rounded-full border transition-colors ${
                filtroTag === tag
                  ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300"
                  : "border-gray-200 dark:border-gray-700 text-gray-500"
              }`}
            >
              {tag}
            </button>
          ))}
        </div>
      </div>

      {/* Kanban View */}
      {viewMode === "kanban" ? (
        <div className="overflow-x-auto pb-4">
          <div className="flex gap-3 min-w-max">
            {ETAPAS_CONFIG.map((etapaConfig) => {
              const etapaLeads = leadsPorEtapa(etapaConfig.id);
              const etapaIdx = ETAPAS_CONFIG.findIndex((e) => e.id === etapaConfig.id);
              return (
                <div key={etapaConfig.id} className="w-52 flex-shrink-0">
                  <div className={`${etapaConfig.bgColor} ${etapaConfig.darkBgColor} rounded-t-lg px-3 py-2 border border-b-0 border-gray-200 dark:border-gray-700`}>
                    <div className="flex items-center justify-between">
                      <span className={`text-[11px] font-semibold ${etapaConfig.color}`}>
                        {etapaConfig.label}
                      </span>
                      <Badge variant="secondary" className="text-[10px] h-5 w-5 flex items-center justify-center p-0">
                        {etapaLeads.length}
                      </Badge>
                    </div>
                  </div>

                  <div className="bg-gray-50 dark:bg-gray-800/50 rounded-b-lg border border-gray-200 dark:border-gray-700 p-2 space-y-2 min-h-[200px]">
                    {etapaLeads.map((lead) => (
                      <Card key={lead.id} className="border dark:border-gray-700 dark:bg-gray-900 cursor-pointer hover:shadow-md transition-shadow">
                        <CardContent className="p-2.5 space-y-1.5">
                          <div className="flex items-start justify-between">
                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-medium text-gray-800 dark:text-gray-200">{lead.nome}</p>
                              <p className="text-[10px] text-gray-500 dark:text-gray-400">{lead.empresa}</p>
                            </div>
                            <div className="flex gap-0.5 ml-1 flex-shrink-0">
                              <button onClick={() => abrirEdicao(lead)} className="text-gray-400 hover:text-blue-500">
                                <Edit3 className="h-3 w-3" />
                              </button>
                              <button onClick={() => deletarLead(lead.id)} className="text-gray-400 hover:text-red-500">
                                <Trash2 className="h-3 w-3" />
                              </button>
                            </div>
                          </div>

                          {lead.tags.length > 0 && (
                            <div className="flex flex-wrap gap-0.5">
                              {lead.tags.map((tag) => (
                                <Badge key={tag} variant="secondary" className="text-[8px] px-1.5 py-0 h-4">
                                  {tag}
                                </Badge>
                              ))}
                            </div>
                          )}

                          {lead.valorEstimado > 0 && (
                            <p className="text-[10px] font-semibold text-emerald-600">
                              R$ {lead.valorEstimado}/mes
                            </p>
                          )}

                          {lead.nota && (
                            <p className="text-[10px] text-gray-400 truncate" title={lead.nota}>
                              {lead.nota}
                            </p>
                          )}

                          <div className="flex gap-1 pt-1 border-t border-gray-100 dark:border-gray-800">
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-5 w-5 p-0 text-[10px] hover:bg-gray-100 dark:hover:bg-gray-800"
                              onClick={() => { if (etapaIdx > 0) moverLead(lead.id, ETAPAS_CONFIG[etapaIdx - 1].id); }}
                              disabled={etapaIdx === 0}
                            >
                              &larr;
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-5 w-5 p-0 text-[10px] hover:bg-gray-100 dark:hover:bg-gray-800"
                              onClick={() => { if (etapaIdx < ETAPAS_CONFIG.length - 1) moverLead(lead.id, ETAPAS_CONFIG[etapaIdx + 1].id); }}
                              disabled={etapaIdx === ETAPAS_CONFIG.length - 1}
                            >
                              &rarr;
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))}

                    {etapaLeads.length === 0 && (
                      <div className="text-center py-6 text-[10px] text-gray-400">Sem leads</div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <Card className="dark:bg-gray-900 dark:border-gray-800">
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-gray-200 dark:border-gray-700">
                    <th className="text-left p-3 font-medium text-gray-500">Nome</th>
                    <th className="text-left p-3 font-medium text-gray-500">Empresa</th>
                    <th className="text-left p-3 font-medium text-gray-500">Telefone</th>
                    <th className="text-left p-3 font-medium text-gray-500">Etapa</th>
                    <th className="text-left p-3 font-medium text-gray-500">Valor</th>
                    <th className="text-left p-3 font-medium text-gray-500">Tags</th>
                    <th className="text-left p-3 font-medium text-gray-500">Acoes</th>
                  </tr>
                </thead>
                <tbody>
                  {leadsFiltrados.map((lead) => {
                    const etapaConfig = ETAPAS_CONFIG.find((e) => e.id === lead.etapa);
                    return (
                      <tr key={lead.id} className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50">
                        <td className="p-3 font-medium text-gray-800 dark:text-gray-200">{lead.nome}</td>
                        <td className="p-3 text-gray-600 dark:text-gray-400">{lead.empresa}</td>
                        <td className="p-3 text-gray-600 dark:text-gray-400">{lead.telefone}</td>
                        <td className="p-3">
                          <Badge variant="secondary" className={`text-[10px] ${etapaConfig?.color}`}>
                            {etapaConfig?.label}
                          </Badge>
                        </td>
                        <td className="p-3">
                          {lead.valorEstimado > 0 ? (
                            <span className="font-semibold text-emerald-600">R$ {lead.valorEstimado}</span>
                          ) : (
                            <span className="text-gray-400">-</span>
                          )}
                        </td>
                        <td className="p-3">
                          <div className="flex gap-0.5 flex-wrap">
                            {lead.tags.map((tag) => (
                              <Badge key={tag} variant="secondary" className="text-[8px] px-1.5 py-0 h-4">{tag}</Badge>
                            ))}
                          </div>
                        </td>
                        <td className="p-3">
                          <div className="flex gap-1">
                            <button onClick={() => abrirEdicao(lead)} className="text-gray-400 hover:text-blue-500"><Edit3 className="h-3.5 w-3.5" /></button>
                            <button onClick={() => deletarLead(lead.id)} className="text-gray-400 hover:text-red-500"><Trash2 className="h-3.5 w-3.5" /></button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Modal Novo Lead */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-md dark:bg-gray-900 dark:border-gray-700">
            <CardContent className="p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-gray-900 dark:text-white">Novo Lead</h4>
                <button onClick={() => setShowAddModal(false)}><X className="h-4 w-4 text-gray-400" /></button>
              </div>
              <div className="space-y-3">
                <div className="space-y-1.5">
                  <Label className="text-xs">Nome *</Label>
                  <Input value={novoNome} onChange={(e) => setNovoNome(e.target.value)} placeholder="Nome completo" className="text-sm h-9" />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Telefone *</Label>
                  <Input value={novoTelefone} onChange={(e) => setNovoTelefone(e.target.value)} placeholder="5511999999999" className="text-sm h-9" />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">E-mail</Label>
                  <Input value={novoEmail} onChange={(e) => setNovoEmail(e.target.value)} placeholder="email@exemplo.com" className="text-sm h-9" />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Empresa</Label>
                  <Input value={novoEmpresa} onChange={(e) => setNovoEmpresa(e.target.value)} placeholder="Nome da empresa" className="text-sm h-9" />
                </div>
              </div>
              <div className="flex gap-2 justify-end">
                <Button variant="ghost" size="sm" className="text-xs" onClick={() => setShowAddModal(false)}>Cancelar</Button>
                <Button size="sm" className="text-xs bg-emerald-600 hover:bg-emerald-700" onClick={criarLead}>Adicionar Lead</Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Modal Edicao Lead */}
      {editingLead && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-md dark:bg-gray-900 dark:border-gray-700">
            <CardContent className="p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-gray-900 dark:text-white">Editar: {editingLead.nome}</h4>
                <button onClick={() => setEditingLead(null)}><X className="h-4 w-4 text-gray-400" /></button>
              </div>
              <div className="space-y-3">
                <div className="space-y-1.5">
                  <Label className="text-xs">Etapa</Label>
                  <div className="flex flex-wrap gap-1">
                    {ETAPAS_CONFIG.map((etapa) => (
                      <button
                        key={etapa.id}
                        onClick={() => setEditingLead({ ...editingLead, etapa: etapa.id })}
                        className={`px-2 py-1 text-[10px] rounded-full border transition-colors ${
                          editingLead.etapa === etapa.id
                            ? `${etapa.bgColor} ${etapa.darkBgColor} ${etapa.color} border-current`
                            : "border-gray-200 dark:border-gray-700 text-gray-400"
                        }`}
                      >
                        {etapa.label}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Valor estimado (R$/mes)</Label>
                  <Input value={editValor} onChange={(e) => setEditValor(e.target.value)} placeholder="197" className="text-sm h-9" type="number" />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Tags</Label>
                  <div className="flex flex-wrap gap-1">
                    {TAGS_PREDEFINIDAS.map((tag) => (
                      <button
                        key={tag}
                        onClick={() => toggleTag(tag)}
                        className={`px-2 py-1 text-[10px] rounded-full border transition-colors ${
                          editTags.includes(tag)
                            ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300"
                            : "border-gray-200 dark:border-gray-700 text-gray-400"
                        }`}
                      >
                        {tag}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Nota interna</Label>
                  <Textarea value={editNota} onChange={(e) => setEditNota(e.target.value)} placeholder="Anotacoes sobre o lead..." className="text-sm min-h-[60px]" />
                </div>
              </div>
              <div className="flex gap-2 justify-end">
                <Button variant="ghost" size="sm" className="text-xs" onClick={() => setEditingLead(null)}>Cancelar</Button>
                <Button size="sm" className="text-xs bg-emerald-600 hover:bg-emerald-700" onClick={salvarEdicao}>
                  <Save className="h-3 w-3 mr-1" />Salvar
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
