"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
  Send,
  Users,
  Clock,
  CheckCircle2,
  AlertCircle,
  Upload,
  Plus,
  Trash2,
  Loader2,
  Mail,
  MessageSquare,
  X,
} from "lucide-react";
import { toast } from "sonner";

interface ContatoLista {
  id: string;
  nome: string;
  telefone: string;
  selecionado: boolean;
}

interface Campanha {
  id: string;
  nome: string;
  mensagem: string;
  destinatarios: ContatoLista[];
  status: "rascunho" | "enviando" | "enviada" | "pausada";
  totalEnviados: number;
  totalFalhas: number;
  agendadaPara: string | null;
  criadaEm: string;
}

function gerarId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function ZapBotDisparo() {
  const [campanhas, setCampanhas] = useState<Campanha[]>([
    {
      id: gerarId(),
      nome: "Promocao Black Friday",
      mensagem:
        "Ola {nome}! Aproveite nossa BLACK FRIDAY com ate 50% de desconto em todos os servicos! Oferta valida ate domingo. Agende ja pelo WhatsApp!",
      destinatarios: [
        { id: "1", nome: "Maria Silva", telefone: "5511999990001", selecionado: false },
        { id: "2", nome: "Joao Santos", telefone: "5511999990002", selecionado: false },
        { id: "3", nome: "Ana Oliveira", telefone: "5511999990003", selecionado: false },
        { id: "4", nome: "Pedro Costa", telefone: "5511999990004", selecionado: false },
        { id: "5", nome: "Lucia Lima", telefone: "5511999990005", selecionado: false },
        { id: "6", nome: "Carlos Souza", telefone: "5511999990006", selecionado: false },
        { id: "7", nome: "Fernanda Rocha", telefone: "5511999990007", selecionado: false },
        { id: "8", nome: "Ricardo Mendes", telefone: "5511999990008", selecionado: false },
      ],
      status: "rascunho",
      totalEnviados: 0,
      totalFalhas: 0,
      agendadaPara: null,
      criadaEm: new Date().toISOString(),
    },
  ]);

  const [campanhaAtiva, setCampanhaAtiva] = useState<string | null>(campanhas[0]?.id || null);
  const [novaCampanhaNome, setNovaCampanhaNome] = useState("");
  const [modoAdicionarContato, setModoAdicionarContato] = useState(false);
  const [novoContatoNome, setNovoContatoNome] = useState("");
  const [novoContatoTel, setNovoContatoTel] = useState("");

  const campanhaAtual = campanhas.find((c) => c.id === campanhaAtiva);

  const criarCampanha = () => {
    if (!novaCampanhaNome.trim()) {
      toast.error("Digite o nome da campanha");
      return;
    }
    const nova: Campanha = {
      id: gerarId(),
      nome: novaCampanhaNome.trim(),
      mensagem: "Ola {nome}! Temos novidades para voce. Entre em contato para saber mais!",
      destinatarios: [],
      status: "rascunho",
      totalEnviados: 0,
      totalFalhas: 0,
      agendadaPara: null,
      criadaEm: new Date().toISOString(),
    };
    setCampanhas([nova, ...campanhas]);
    setCampanhaAtiva(nova.id);
    setNovaCampanhaNome("");
    toast.success("Campanha criada!");
  };

  const adicionarContato = () => {
    if (!campanhaAtual) return;
    if (!novoContatoNome.trim() || !novoContatoTel.trim()) {
      toast.error("Preencha nome e telefone");
      return;
    }
    const telLimpo = novoContatoTel.replace(/\D/g, "");
    const contato: ContatoLista = {
      id: gerarId(),
      nome: novoContatoNome.trim(),
      telefone: telLimpo.startsWith("55") ? telLimpo : `55${telLimpo}`,
      selecionado: false,
    };
    setCampanhas(
      campanhas.map((c) =>
        c.id === campanhaAtual.id
          ? { ...c, destinatarios: [...c.destinatarios, contato] }
          : c
      )
    );
    setNovoContatoNome("");
    setNovoContatoTel("");
    setModoAdicionarContato(false);
    toast.success("Contato adicionado!");
  };

  const removerContato = (contatoId: string) => {
    if (!campanhaAtual) return;
    setCampanhas(
      campanhas.map((c) =>
        c.id === campanhaAtual.id
          ? { ...c, destinatarios: c.destinatarios.filter((d) => d.id !== contatoId) }
          : c
      )
    );
  };

  const toggleContato = (contatoId: string) => {
    if (!campanhaAtual) return;
    setCampanhas(
      campanhas.map((c) =>
        c.id === campanhaAtual.id
          ? {
              ...c,
              destinatarios: c.destinatarios.map((d) =>
                d.id === contatoId ? { ...d, selecionado: !d.selecionado } : d
              ),
            }
          : c
      )
    );
  };

  const selecionarTodos = () => {
    if (!campanhaAtual) return;
    const todosSelecionados = campanhaAtual.destinatarios.every((d) => d.selecionado);
    setCampanhas(
      campanhas.map((c) =>
        c.id === campanhaAtual.id
          ? {
              ...c,
              destinatarios: c.destinatarios.map((d) => ({
                ...d,
                selecionado: !todosSelecionados,
              })),
            }
          : c
      )
    );
  };

  const atualizarMensagem = (msg: string) => {
    if (!campanhaAtual) return;
    setCampanhas(
      campanhas.map((c) => (c.id === campanhaAtual.id ? { ...c, mensagem: msg } : c))
    );
  };

  const enviarCampanha = () => {
    if (!campanhaAtual) return;
    const selecionados = campanhaAtual.destinatarios.filter((d) => d.selecionado);
    if (selecionados.length === 0) {
      toast.error("Selecione pelo menos um destinatario");
      return;
    }
    if (!campanhaAtual.mensagem.trim()) {
      toast.error("Escreva a mensagem da campanha");
      return;
    }

    // Simular envio
    setCampanhas(
      campanhas.map((c) =>
        c.id === campanhaAtual.id ? { ...c, status: "enviando" } : c
      )
    );

    setTimeout(() => {
      setCampanhas(
        campanhas.map((c) =>
          c.id === campanhaAtual.id
            ? {
                ...c,
                status: "enviada",
                totalEnviados: selecionados.length,
                totalFalhas: Math.floor(Math.random() * selecionados.length * 0.1),
                destinatarios: c.destinatarios.map((d) =>
                  d.selecionado ? { ...d, selecionado: false } : d
                ),
              }
            : c
        )
      );
      toast.success(`Campanha enviada para ${selecionados.length} contatos!`);
    }, 3000);
  };

  const deletarCampanha = (id: string) => {
    setCampanhas(campanhas.filter((c) => c.id !== id));
    if (campanhaAtiva === id) {
      setCampanhaAtiva(campanhas.find((c) => c.id !== id)?.id || null);
    }
    toast.success("Campanha removida");
  };

  const selecionadosCount = campanhaAtual?.destinatarios.filter((d) => d.selecionado).length || 0;
  const totalContatos = campanhaAtual?.destinatarios.length || 0;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <Send className="h-4 w-4 text-emerald-600" />
            Disparo em Massa
          </h3>
          <p className="text-[11px] text-gray-500 dark:text-gray-400">
            Envie mensagens para sua lista de contatos
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Coluna esquerda: Lista de campanhas */}
        <div className="lg:col-span-1 space-y-3">
          <Card className="border dark:border-gray-800 dark:bg-gray-900">
            <CardContent className="p-3 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-gray-700 dark:text-gray-200">
                  Campanhas ({campanhas.length})
                </span>
                <Badge variant="outline" className="text-[10px]">
                  {campanhas.filter((c) => c.status === "enviada").length} enviadas
                </Badge>
              </div>

              {/* Criar nova */}
              <div className="flex gap-2">
                <Input
                  value={novaCampanhaNome}
                  onChange={(e) => setNovaCampanhaNome(e.target.value)}
                  placeholder="Nome da campanha..."
                  className="text-xs h-8"
                  onKeyDown={(e) => e.key === "Enter" && criarCampanha()}
                />
                <Button size="sm" className="h-8 px-2 text-[10px]" onClick={criarCampanha}>
                  <Plus className="h-3 w-3" />
                </Button>
              </div>

              <Separator className="dark:bg-gray-800" />

              {/* Lista de campanhas */}
              <div className="space-y-2 max-h-[350px] overflow-y-auto">
                {campanhas.map((cam) => (
                  <div
                    key={cam.id}
                    onClick={() => setCampanhaAtiva(cam.id)}
                    className={`p-2.5 rounded-lg cursor-pointer transition-all border ${
                      cam.id === campanhaAtiva
                        ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30"
                        : "border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-gray-800 dark:text-gray-200 truncate">
                          {cam.nome}
                        </p>
                        <p className="text-[10px] text-gray-500 dark:text-gray-400">
                          {cam.destinatarios.length} contatos
                        </p>
                      </div>
                      <div className="flex items-center gap-1 ml-2">
                        {cam.status === "enviada" && (
                          <CheckCircle2 className="h-3 w-3 text-emerald-500" />
                        )}
                        {cam.status === "enviando" && (
                          <Loader2 className="h-3 w-3 text-blue-500 animate-spin" />
                        )}
                        {cam.status === "rascunho" && (
                          <AlertCircle className="h-3 w-3 text-amber-500" />
                        )}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            deletarCampanha(cam.id);
                          }}
                          className="text-gray-400 hover:text-red-500 ml-1"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                    {cam.status === "enviada" && (
                      <div className="mt-1 flex gap-2 text-[10px]">
                        <span className="text-emerald-600">{cam.totalEnviados} enviados</span>
                        {cam.totalFalhas > 0 && (
                          <span className="text-red-500">{cam.totalFalhas} falhas</span>
                        )}
                      </div>
                    )}
                  </div>
                ))}

                {campanhas.length === 0 && (
                  <div className="text-center py-6 text-gray-400">
                    <Mail className="h-8 w-8 mx-auto mb-2 opacity-30" />
                    <p className="text-xs">Nenhuma campanha criada</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Coluna direita: Edição da campanha */}
        <div className="lg:col-span-2 space-y-3">
          {campanhaAtual ? (
            <>
              {/* Stats */}
              <div className="grid grid-cols-4 gap-2">
                <Card className="dark:bg-gray-900 dark:border-gray-800">
                  <CardContent className="p-3 text-center">
                    <Users className="h-4 w-4 text-blue-500 mx-auto mb-1" />
                    <p className="text-lg font-bold text-gray-900 dark:text-white">{totalContatos}</p>
                    <p className="text-[10px] text-gray-500">Total</p>
                  </CardContent>
                </Card>
                <Card className="dark:bg-gray-900 dark:border-gray-800">
                  <CardContent className="p-3 text-center">
                    <CheckCircle2 className="h-4 w-4 text-emerald-500 mx-auto mb-1" />
                    <p className="text-lg font-bold text-gray-900 dark:text-white">{selecionadosCount}</p>
                    <p className="text-[10px] text-gray-500">Selecionados</p>
                  </CardContent>
                </Card>
                <Card className="dark:bg-gray-900 dark:border-gray-800">
                  <CardContent className="p-3 text-center">
                    <Send className="h-4 w-4 text-purple-500 mx-auto mb-1" />
                    <p className="text-lg font-bold text-gray-900 dark:text-white">{campanhaAtual.totalEnviados}</p>
                    <p className="text-[10px] text-gray-500">Enviados</p>
                  </CardContent>
                </Card>
                <Card className="dark:bg-gray-900 dark:border-gray-800">
                  <CardContent className="p-3 text-center">
                    <AlertCircle className="h-4 w-4 text-red-500 mx-auto mb-1" />
                    <p className="text-lg font-bold text-gray-900 dark:text-white">{campanhaAtual.totalFalhas}</p>
                    <p className="text-[10px] text-gray-500">Falhas</p>
                  </CardContent>
                </Card>
              </div>

              {/* Mensagem */}
              <Card className="dark:bg-gray-900 dark:border-gray-800">
                <CardContent className="p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <Label className="text-xs font-semibold text-gray-700 dark:text-gray-200">
                      Mensagem da Campanha
                    </Label>
                    <span className="text-[10px] text-gray-400">
                      Use {"{nome}"} para personalizar
                    </span>
                  </div>
                  <Textarea
                    value={campanhaAtual.mensagem}
                    onChange={(e) => atualizarMensagem(e.target.value)}
                    placeholder="Digite sua mensagem..."
                    className="text-sm min-h-[100px] resize-y"
                  />
                  <div className="text-right">
                    <span className="text-[10px] text-gray-400">
                      {campanhaAtual.mensagem.length} caracteres
                    </span>
                  </div>
                </CardContent>
              </Card>

              {/* Destinatários */}
              <Card className="dark:bg-gray-900 dark:border-gray-800">
                <CardContent className="p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <Label className="text-xs font-semibold text-gray-700 dark:text-gray-200 flex items-center gap-1.5">
                      <Users className="h-3.5 w-3.5" />
                      Destinatarios ({totalContatos})
                    </Label>
                    <div className="flex gap-1.5">
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-7 text-[10px] px-2"
                        onClick={selecionarTodos}
                      >
                        {totalContatos > 0 && selecionadosCount === totalContatos
                          ? "Desmarcar todos"
                          : "Selecionar todos"}
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-7 text-[10px] px-2"
                        onClick={() => setModoAdicionarContato(!modoAdicionarContato)}
                      >
                        <Plus className="h-3 w-3 mr-1" />
                        Adicionar
                      </Button>
                    </div>
                  </div>

                  {/* Form adicionar contato */}
                  {modoAdicionarContato && (
                    <div className="p-2.5 bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-lg space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-medium text-blue-700 dark:text-blue-300">
                          Novo contato
                        </span>
                        <button onClick={() => setModoAdicionarContato(false)}>
                          <X className="h-3 w-3 text-gray-400" />
                        </button>
                      </div>
                      <div className="flex gap-2">
                        <Input
                          value={novoContatoNome}
                          onChange={(e) => setNovoContatoNome(e.target.value)}
                          placeholder="Nome"
                          className="text-xs h-7"
                        />
                        <Input
                          value={novoContatoTel}
                          onChange={(e) => setNovoContatoTel(e.target.value)}
                          placeholder="Telefone"
                          className="text-xs h-7"
                        />
                        <Button size="sm" className="h-7 text-[10px] px-3" onClick={adicionarContato}>
                          OK
                        </Button>
                      </div>
                    </div>
                  )}

                  {/* Lista de contatos */}
                  <div className="space-y-1 max-h-[250px] overflow-y-auto">
                    {campanhaAtual.destinatarios.length === 0 ? (
                      <div className="text-center py-4">
                        <Users className="h-6 w-6 mx-auto mb-1 text-gray-300" />
                        <p className="text-[10px] text-gray-400">Nenhum contato na lista</p>
                      </div>
                    ) : (
                      campanhaAtual.destinatarios.map((contato) => (
                        <div
                          key={contato.id}
                          className="flex items-center gap-2 p-2 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 group"
                        >
                          <Switch
                            checked={contato.selecionado}
                            onCheckedChange={() => toggleContato(contato.id)}
                          />
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-medium text-gray-800 dark:text-gray-200 truncate">
                              {contato.nome}
                            </p>
                            <p className="text-[10px] text-gray-500 dark:text-gray-400">
                              {contato.telefone}
                            </p>
                          </div>
                          <button
                            onClick={() => removerContato(contato.id)}
                            className="text-gray-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Acoes */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Clock className="h-3.5 w-3.5 text-gray-400" />
                  <span className="text-[10px] text-gray-400">
                    {campanhaAtual.status === "enviada"
                      ? "Campanha enviada com sucesso"
                      : campanhaAtual.status === "enviando"
                      ? "Enviando mensagens..."
                      : "Pronta para enviar"}
                  </span>
                </div>
                <Button
                  className="bg-emerald-600 hover:bg-emerald-700 text-xs"
                  size="sm"
                  disabled={campanhaAtual.status === "enviando" || selecionadosCount === 0}
                  onClick={enviarCampanha}
                >
                  {campanhaAtual.status === "enviando" ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />
                      Enviando...
                    </>
                  ) : (
                    <>
                      <Send className="h-3.5 w-3.5 mr-1.5" />
                      Enviar ({selecionadosCount})
                    </>
                  )}
                </Button>
              </div>
            </>
          ) : (
            <div className="flex items-center justify-center h-64">
              <div className="text-center text-gray-400">
                <MessageSquare className="h-12 w-12 mx-auto mb-3 opacity-20" />
                <p className="text-sm">Selecione ou crie uma campanha</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
