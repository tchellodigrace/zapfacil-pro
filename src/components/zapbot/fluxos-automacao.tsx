"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import {
  GitBranch,
  Plus,
  Trash2,
  Play,
  Pause,
  Settings,
  MessageSquare,
  Zap,
  ArrowRight,
  X,
  Eye,
  Edit3,
  Save,
  Clock,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { toast } from "sonner";

// =============================================
// Tipos
// =============================================

type CondicaoTrigger = "palavra_chave" | "horario" | "etapa_funil" | "nova_mensagem" | "sempre";
type CondicaoOperador = "contem" | "igual" | "comeca_com" | "termina_com";
type AcaoTipo = "responder_mensagem" | "mover_funil" | "adicionar_tag" | "enviar_notificacao" | "pausar_bot";

interface Condicao {
  id: string;
  tipo: CondicaoTrigger;
  operador?: CondicaoOperador;
  valor: string;
}

interface Acao {
  id: string;
  tipo: AcaoTipo;
  valor: string;
}

interface Fluxo {
  id: string;
  nome: string;
  descricao: string;
  ativo: boolean;
  condicoes: Condicao[];
  acoes: Acao[];
  execucoes: number;
  criadoEm: string;
  atualizadoEm: string;
}

function gerarId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

const TRIGGER_LABELS: Record<CondicaoTrigger, string> = {
  palavra_chave: "Palavra-chave",
  horario: "Horario",
  etapa_funil: "Etapa do funil",
  nova_mensagem: "Nova mensagem",
  sempre: "Sempre",
};

const OPERADOR_LABELS: Record<CondicaoOperador, string> = {
  contem: "Contem",
  igual: "Igual a",
  comeca_com: "Comeca com",
  termina_com: "Termina com",
};

const ACAO_LABELS: Record<AcaoTipo, string> = {
  responder_mensagem: "Responder mensagem",
  mover_funil: "Mover no funil",
  adicionar_tag: "Adicionar tag",
  enviar_notificacao: "Enviar notificacao",
  pausar_bot: "Pausar bot",
};

// =============================================
// Componente
// =============================================

export function ZapBotFluxos() {
  const [fluxos, setFluxos] = useState<Fluxo[]>([
    {
      id: gerarId(),
      nome: "Agendamento automatico",
      descricao: "Quando o cliente pede agendamento, responde com instrucoes",
      ativo: true,
      condicoes: [
        { id: gerarId(), tipo: "palavra_chave", operador: "contem", valor: "agendar" },
      ],
      acoes: [
        { id: gerarId(), tipo: "responder_mensagem", valor: "Otimo! Para agendar, envie:\n\n*Nome:*\n*Servico:*\n*Data preferida:*\n*Horario:*\n\nRetornaremos em breve!" },
        { id: gerarId(), tipo: "mover_funil", valor: "interessado" },
      ],
      execucoes: 47,
      criadoEm: "2026-07-15",
      atualizadoEm: "2026-07-25",
    },
    {
      id: gerarId(),
      nome: "Fora do horario",
      descricao: "Responde automaticamente fora do horario de funcionamento",
      ativo: true,
      condicoes: [
        { id: gerarId(), tipo: "horario", valor: "18:01-07:59" },
      ],
      acoes: [
        { id: gerarId(), tipo: "responder_mensagem", valor: "Ola! No momento estamos fora do horario de atendimento.\n\nRetornaremos assim que possivel.\nHorario: Seg-Sex 08:00-18:00" },
      ],
      execucoes: 132,
      criadoEm: "2026-07-10",
      atualizadoEm: "2026-07-20",
    },
    {
      id: gerarId(),
      nome: "Captura lead quente",
      descricao: "Se cliente manda preco ou valor, marca como lead quente",
      ativo: false,
      condicoes: [
        { id: gerarId(), tipo: "palavra_chave", operador: "contem", valor: "preco" },
      ],
      acoes: [
        { id: gerarId(), tipo: "adicionar_tag", valor: "Quente" },
        { id: gerarId(), tipo: "enviar_notificacao", valor: "Lead quente detectado! Contato enviou mensagem sobre preco." },
        { id: gerarId(), tipo: "responder_mensagem", valor: "Que bom que voce tem interesse! Vou te passar nossos planos:\n\nStart: R$97/mes\nPro: R$197/mes\nElite: R$397/mes\n\nQualquer duvida, estou aqui!" },
      ],
      execucoes: 23,
      criadoEm: "2026-07-18",
      atualizadoEm: "2026-07-24",
    },
  ]);

  const [fluxoEditando, setFluxoEditando] = useState<Fluxo | null>(null);
  const [showNovoFluxo, setShowNovoFluxo] = useState(false);
  const [novoNome, setNovoNome] = useState("");
  const [novoDescricao, setNovoDescricao] = useState("");

  // Edicao inline
  const [editCondicoes, setEditCondicoes] = useState<Condicao[]>([]);
  const [editAcoes, setEditAcoes] = useState<Acao[]>([]);

  const criarFluxo = () => {
    if (!novoNome.trim()) {
      toast.error("Nome do fluxo e obrigatorio");
      return;
    }
    const novo: Fluxo = {
      id: gerarId(),
      nome: novoNome.trim(),
      descricao: novoDescricao.trim(),
      ativo: true,
      condicoes: [
        { id: gerarId(), tipo: "palavra_chave", operador: "contem", valor: "" },
      ],
      acoes: [
        { id: gerarId(), tipo: "responder_mensagem", valor: "" },
      ],
      execucoes: 0,
      criadoEm: new Date().toISOString().split("T")[0],
      atualizadoEm: new Date().toISOString().split("T")[0],
    };
    setFluxos([novo, ...fluxos]);
    setNovoNome("");
    setNovoDescricao("");
    setShowNovoFluxo(false);
    toast.success("Fluxo criado!");
  };

  const abrirEdicao = (fluxo: Fluxo) => {
    setFluxoEditando(fluxo);
    setEditCondicoes(JSON.parse(JSON.stringify(fluxo.condicoes)));
    setEditAcoes(JSON.parse(JSON.stringify(fluxo.acoes)));
  };

  const salvarEdicao = () => {
    if (!fluxoEditando) return;
    // Validar
    for (const cond of editCondicoes) {
      if (cond.tipo === "palavra_chave" && !cond.valor.trim()) {
        toast.error("Preencha o valor da condicao de palavra-chave");
        return;
      }
    }
    for (const acao of editAcoes) {
      if (!acao.valor.trim()) {
        toast.error("Preencha o valor de todas as acoes");
        return;
      }
    }

    setFluxos(
      fluxos.map((f) =>
        f.id === fluxoEditando.id
          ? {
              ...f,
              condicoes: editCondicoes,
              acoes: editAcoes,
              atualizadoEm: new Date().toISOString().split("T")[0],
            }
          : f
      )
    );
    setFluxoEditando(null);
    toast.success("Fluxo atualizado!");
  };

  const toggleFluxo = (id: string) => {
    setFluxos(
      fluxos.map((f) => (f.id === id ? { ...f, ativo: !f.ativo } : f))
    );
  };

  const deletarFluxo = (id: string) => {
    setFluxos(fluxos.filter((f) => f.id !== id));
    toast.success("Fluxo removido");
  };

  // Helpers para edicao
  const addCondicao = () => {
    setEditCondicoes([
      ...editCondicoes,
      { id: gerarId(), tipo: "palavra_chave", operador: "contem", valor: "" },
    ]);
  };

  const removeCondicao = (id: string) => {
    if (editCondicoes.length <= 1) {
      toast.error("O fluxo precisa de pelo menos uma condicao");
      return;
    }
    setEditCondicoes(editCondicoes.filter((c) => c.id !== id));
  };

  const updateCondicao = (id: string, updates: Partial<Condicao>) => {
    setEditCondicoes(editCondicoes.map((c) => (c.id === id ? { ...c, ...updates } : c)));
  };

  const addAcao = () => {
    setEditAcoes([...editAcoes, { id: gerarId(), tipo: "responder_mensagem", valor: "" }]);
  };

  const removeAcao = (id: string) => {
    if (editAcoes.length <= 1) {
      toast.error("O fluxo precisa de pelo menos uma acao");
      return;
    }
    setEditAcoes(editAcoes.filter((a) => a.id !== id));
  };

  const updateAcao = (id: string, updates: Partial<Acao>) => {
    setEditAcoes(editAcoes.map((a) => (a.id === id ? { ...a, ...updates } : a)));
  };

  const totalExecucoes = fluxos.reduce((acc, f) => acc + f.execucoes, 0);
  const fluxosAtivos = fluxos.filter((f) => f.ativo).length;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <GitBranch className="h-4 w-4 text-emerald-600" />
            Fluxos de Automacao
          </h3>
          <p className="text-[11px] text-gray-500 dark:text-gray-400">
            Crie regras automaticas: se X acontecer, faca Y
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="text-[10px]">
            {fluxosAtivos} ativos
          </Badge>
          <Badge variant="outline" className="text-[10px] text-purple-600 border-purple-300 dark:border-purple-700">
            {totalExecucoes} execucoes
          </Badge>
          <Button
            size="sm"
            className="h-7 text-[10px] bg-emerald-600 hover:bg-emerald-700"
            onClick={() => setShowNovoFluxo(true)}
          >
            <Plus className="h-3 w-3 mr-1" />
            Novo Fluxo
          </Button>
        </div>
      </div>

      {/* Info box */}
      <div className="bg-purple-50 dark:bg-purple-950/20 border border-purple-200 dark:border-purple-800 rounded-lg p-3">
        <p className="text-[11px] text-purple-700 dark:text-purple-300">
          <Zap className="h-3.5 w-3.5 inline mr-1" />
          <strong>Como funciona:</strong> Quando o cliente envia uma mensagem, o sistema verifica cada fluxo ativo.
          Se a condicao for verdadeira, as acoes sao executadas automaticamente. Voce pode combinar multiplas
          condicoes e acoes para criar automacoes poderosas.
        </p>
      </div>

      {/* Lista de Fluxos */}
      <div className="space-y-3">
        {fluxos.map((fluxo) => (
          <Card key={fluxo.id} className={`dark:bg-gray-900 dark:border-gray-800 transition-all ${!fluxo.ativo ? "opacity-60" : ""}`}>
            <CardContent className="p-4">
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <GitBranch className={`h-4 w-4 ${fluxo.ativo ? "text-emerald-500" : "text-gray-400"}`} />
                    <h4 className="text-sm font-semibold text-gray-800 dark:text-gray-200">{fluxo.nome}</h4>
                    <Badge variant={fluxo.ativo ? "default" : "secondary"} className="text-[10px] h-5">
                      {fluxo.ativo ? "Ativo" : "Inativo"}
                    </Badge>
                  </div>
                  {fluxo.descricao && (
                    <p className="text-[11px] text-gray-500 dark:text-gray-400 ml-6">{fluxo.descricao}</p>
                  )}
                </div>
                <div className="flex items-center gap-1.5">
                  <Switch checked={fluxo.ativo} onCheckedChange={() => toggleFluxo(fluxo.id)} />
                  <button onClick={() => abrirEdicao(fluxo)} className="text-gray-400 hover:text-blue-500 ml-1">
                    <Edit3 className="h-4 w-4" />
                  </button>
                  <button onClick={() => deletarFluxo(fluxo.id)} className="text-gray-400 hover:text-red-500 ml-1">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Visual do fluxo: SE -> ENTAO */}
              <div className="flex items-start gap-2 ml-6">
                {/* Condicoes (SE) */}
                <div className="flex-1">
                  <div className="flex items-center gap-1 mb-1.5">
                    <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/30 px-1.5 py-0.5 rounded">
                      SE
                    </span>
                    <span className="text-[10px] text-gray-400">todas as condicoes forem verdadeiras:</span>
                  </div>
                  <div className="space-y-1">
                    {fluxo.condicoes.map((cond) => (
                      <div key={cond.id} className="bg-gray-50 dark:bg-gray-800 rounded px-2 py-1.5 text-[10px]">
                        {cond.tipo === "palavra_chave" && (
                          <span className="text-gray-700 dark:text-gray-300">
                            Mensagem <span className="font-medium text-blue-600">{OPERADOR_LABELS[cond.operador || "contem"]}</span> &quot;{cond.valor || "..."}&quot;
                          </span>
                        )}
                        {cond.tipo === "horario" && (
                          <span className="text-gray-700 dark:text-gray-300">
                            Horario atual: <span className="font-medium text-blue-600">{cond.valor || "..."}</span>
                          </span>
                        )}
                        {cond.tipo === "etapa_funil" && (
                          <span className="text-gray-700 dark:text-gray-300">
                            Lead na etapa: <span className="font-medium text-blue-600">{cond.valor || "..."}</span>
                          </span>
                        )}
                        {cond.tipo === "nova_mensagem" && (
                          <span className="text-gray-700 dark:text-gray-300">Nova mensagem recebida</span>
                        )}
                        {cond.tipo === "sempre" && (
                          <span className="text-gray-700 dark:text-gray-300">Sempre (sem condicao)</span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Seta */}
                <div className="flex flex-col items-center pt-2">
                  <ArrowRight className="h-4 w-4 text-emerald-500" />
                </div>

                {/* Acoes (ENTAO) */}
                <div className="flex-1">
                  <div className="flex items-center gap-1 mb-1.5">
                    <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/30 px-1.5 py-0.5 rounded">
                      ENTAO
                    </span>
                    <span className="text-[10px] text-gray-400">execute:</span>
                  </div>
                  <div className="space-y-1">
                    {fluxo.acoes.map((acao) => (
                      <div key={acao.id} className="bg-gray-50 dark:bg-gray-800 rounded px-2 py-1.5 text-[10px]">
                        <span className="text-gray-700 dark:text-gray-300">
                          <span className="font-medium text-emerald-600">{ACAO_LABELS[acao.tipo]}</span>
                          {acao.tipo === "responder_mensagem" && (
                            <span className="text-gray-500 truncate ml-1">&quot;{acao.valor.substring(0, 50)}...&quot;</span>
                          )}
                          {acao.tipo === "mover_funil" && (
                            <span className="ml-1">para etapa &quot;{acao.valor}&quot;</span>
                          )}
                          {acao.tipo === "adicionar_tag" && (
                            <span className="ml-1">&quot;{acao.valor}&quot;</span>
                          )}
                          {acao.tipo === "enviar_notificacao" && (
                            <span className="ml-1 truncate">: &quot;{acao.valor.substring(0, 40)}...&quot;</span>
                          )}
                          {acao.tipo === "pausar_bot" && (
                            <span className="ml-1">o chatbot</span>
                          )}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Footer stats */}
              <div className="flex items-center justify-between mt-3 pt-2 border-t border-gray-100 dark:border-gray-800">
                <div className="flex items-center gap-3 text-[10px] text-gray-400">
                  <span className="flex items-center gap-1">
                    <Play className="h-3 w-3" />
                    {fluxo.execucoes} execucoes
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    Atualizado: {fluxo.atualizadoEm}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}

        {fluxos.length === 0 && (
          <div className="text-center py-12 text-gray-400">
            <GitBranch className="h-12 w-12 mx-auto mb-3 opacity-20" />
            <p className="text-sm">Nenhum fluxo criado</p>
            <p className="text-[10px]">Crie seu primeiro fluxo de automacao</p>
          </div>
        )}
      </div>

      {/* Modal Novo Fluxo */}
      {showNovoFluxo && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-md dark:bg-gray-900 dark:border-gray-700">
            <CardContent className="p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-gray-900 dark:text-white">Novo Fluxo</h4>
                <button onClick={() => setShowNovoFluxo(false)}>
                  <X className="h-4 w-4 text-gray-400" />
                </button>
              </div>
              <div className="space-y-3">
                <div className="space-y-1.5">
                  <Label className="text-xs">Nome do fluxo *</Label>
                  <Input value={novoNome} onChange={(e) => setNovoNome(e.target.value)} placeholder="Ex: Agendamento automatico" className="text-sm h-9" />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Descricao</Label>
                  <Textarea value={novoDescricao} onChange={(e) => setNovoDescricao(e.target.value)} placeholder="O que este fluxo faz..." className="text-sm min-h-[60px]" />
                </div>
              </div>
              <div className="flex gap-2 justify-end">
                <Button variant="ghost" size="sm" className="text-xs" onClick={() => setShowNovoFluxo(false)}>
                  Cancelar
                </Button>
                <Button size="sm" className="text-xs bg-emerald-600 hover:bg-emerald-700" onClick={criarFluxo}>
                  Criar Fluxo
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Modal Edicao Fluxo */}
      {fluxoEditando && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-lg dark:bg-gray-900 dark:border-gray-700">
            <CardContent className="p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-gray-900 dark:text-white">Editar Fluxo</h4>
                <button onClick={() => setFluxoEditando(null)}>
                  <X className="h-4 w-4 text-gray-400" />
                </button>
              </div>

              {/* Condicoes */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label className="text-xs font-semibold text-blue-600 dark:text-blue-400 flex items-center gap-1">
                    SE (Condicoes)
                  </Label>
                  <Button variant="outline" size="sm" className="h-6 text-[10px] px-2" onClick={addCondicao}>
                    <Plus className="h-3 w-3 mr-0.5" />
                    Condicao
                  </Button>
                </div>

                {editCondicoes.map((cond, idx) => (
                  <div key={cond.id} className="bg-blue-50/50 dark:bg-blue-950/10 border border-blue-200 dark:border-blue-800 rounded-lg p-2.5 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] text-blue-600 dark:text-blue-400 font-medium">Condicao {idx + 1}</span>
                      {editCondicoes.length > 1 && (
                        <button onClick={() => removeCondicao(cond.id)} className="text-gray-400 hover:text-red-500">
                          <Trash2 className="h-3 w-3" />
                        </button>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <select
                        value={cond.tipo}
                        onChange={(e) => updateCondicao(cond.id, { tipo: e.target.value as CondicaoTrigger })}
                        className="text-xs border rounded px-2 py-1 bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-800 dark:text-gray-200"
                      >
                        {Object.entries(TRIGGER_LABELS).map(([k, v]) => (
                          <option key={k} value={k}>{v}</option>
                        ))}
                      </select>
                      {cond.tipo === "palavra_chave" && (
                        <>
                          <select
                            value={cond.operador || "contem"}
                            onChange={(e) => updateCondicao(cond.id, { operador: e.target.value as CondicaoOperador })}
                            className="text-xs border rounded px-2 py-1 bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-800 dark:text-gray-200"
                          >
                            {Object.entries(OPERADOR_LABELS).map(([k, v]) => (
                              <option key={k} value={k}>{v}</option>
                            ))}
                          </select>
                          <Input
                            value={cond.valor}
                            onChange={(e) => updateCondicao(cond.id, { valor: e.target.value })}
                            placeholder="Palavra ou frase"
                            className="text-xs h-8 flex-1"
                          />
                        </>
                      )}
                      {(cond.tipo === "horario" || cond.tipo === "etapa_funil") && (
                        <Input
                          value={cond.valor}
                          onChange={(e) => updateCondicao(cond.id, { valor: e.target.value })}
                          placeholder={cond.tipo === "horario" ? "Ex: 18:01-07:59" : "Ex: interessado"}
                          className="text-xs h-8 flex-1"
                        />
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-center">
                <ArrowRight className="h-5 w-5 text-emerald-500" />
              </div>

              {/* Acoes */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                    ENTAO (Acoes)
                  </Label>
                  <Button variant="outline" size="sm" className="h-6 text-[10px] px-2" onClick={addAcao}>
                    <Plus className="h-3 w-3 mr-0.5" />
                    Acao
                  </Button>
                </div>

                {editAcoes.map((acao, idx) => (
                  <div key={acao.id} className="bg-emerald-50/50 dark:bg-emerald-950/10 border border-emerald-200 dark:border-emerald-800 rounded-lg p-2.5 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium">Acao {idx + 1}</span>
                      {editAcoes.length > 1 && (
                        <button onClick={() => removeAcao(acao.id)} className="text-gray-400 hover:text-red-500">
                          <Trash2 className="h-3 w-3" />
                        </button>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <select
                        value={acao.tipo}
                        onChange={(e) => updateAcao(acao.id, { tipo: e.target.value as AcaoTipo })}
                        className="text-xs border rounded px-2 py-1 bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-800 dark:text-gray-200"
                      >
                        {Object.entries(ACAO_LABELS).map(([k, v]) => (
                          <option key={k} value={k}>{v}</option>
                        ))}
                      </select>
                      {acao.tipo === "responder_mensagem" && (
                        <Textarea
                          value={acao.valor}
                          onChange={(e) => updateAcao(acao.id, { valor: e.target.value })}
                          placeholder="Mensagem automatica..."
                          className="text-xs min-h-[60px] flex-1"
                        />
                      )}
                      {acao.tipo === "mover_funil" && (
                        <select
                          value={acao.valor}
                          onChange={(e) => updateAcao(acao.id, { valor: e.target.value })}
                          className="text-xs border rounded px-2 py-1 bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-800 dark:text-gray-200"
                        >
                          <option value="novo_lead">Novo Lead</option>
                          <option value="tentativa_contato">Tentativa de Contato</option>
                          <option value="contatado">Contatado</option>
                          <option value="interessado">Interessado</option>
                          <option value="negociacao">Negociacao</option>
                          <option value="fechado">Fechado</option>
                        </select>
                      )}
                      {acao.tipo !== "responder_mensagem" && acao.tipo !== "mover_funil" && (
                        <Input
                          value={acao.valor}
                          onChange={(e) => updateAcao(acao.id, { valor: e.target.value })}
                          placeholder="Valor..."
                          className="text-xs h-8 flex-1"
                        />
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex gap-2 justify-end pt-2">
                <Button variant="ghost" size="sm" className="text-xs" onClick={() => setFluxoEditando(null)}>
                  Cancelar
                </Button>
                <Button size="sm" className="text-xs bg-emerald-600 hover:bg-emerald-700" onClick={salvarEdicao}>
                  <Save className="h-3 w-3 mr-1" />
                  Salvar Fluxo
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
