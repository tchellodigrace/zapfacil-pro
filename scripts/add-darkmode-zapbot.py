#!/usr/bin/env python3
"""Add dark mode classes to ZapBot components."""

import re

def add_dark_to_file(filepath, replacements):
    with open(filepath, 'r') as f:
        content = f.read()
    
    for old, new in replacements:
        content = content.replace(old, new)
    
    with open(filepath, 'w') as f:
        f.write(content)
    print(f"Updated {filepath}")

# === conexao.tsx ===
add_dark_to_file('/home/z/my-project/src/components/zapbot/conexao.tsx', [
    ('text-gray-900">Conexao WhatsApp"', 'text-gray-900 dark:text-white">Conexao WhatsApp"'),
    ('text-gray-500 text-sm mt-1"\n          Configure a Evolution API', 'text-gray-500 dark:text-gray-400 text-sm mt-1"\n          Configure a Evolution API'),
    ('text-gray-500 text-sm mt-1">\n          Status da conexao', 'text-gray-500 dark:text-gray-400 text-sm mt-1">\n          Status da conexao'),
    ('font-bold text-lg text-gray-900">\n                  WhatsApp Conectado!', 'font-bold text-lg text-gray-900 dark:text-white">\n                  WhatsApp Conectado!'),
    ('text-sm text-gray-500 mt-1">\n                  Instancia', 'text-sm text-gray-500 dark:text-gray-400 mt-1">\n                  Instancia'),
    ('text-sm text-gray-500">\n                  API', 'text-sm text-gray-500 dark:text-gray-400">\n                  API'),
    ('text-gray-600 font-medium">\n                  Abra o WhatsApp', 'text-gray-600 dark:text-gray-300 font-medium">\n                  Abra o WhatsApp'),
    ('text-xs text-gray-400 mt-1">\n                  Va em Aparelhos', 'text-xs text-gray-400 dark:text-gray-500 mt-1">\n                  Va em Aparelhos'),
    ('font-semibold text-gray-700">\n                  Nenhuma conexao', 'font-semibold text-gray-700 dark:text-gray-200">\n                  Nenhuma conexao'),
    ('text-sm text-gray-400 mt-1 mb-6"', 'text-sm text-gray-400 dark:text-gray-500 mt-1 mb-6"'),
    ('text-sm text-gray-500">\n            Gerando QR Code', 'text-sm text-gray-500 dark:text-gray-400">\n            Gerando QR Code'),
    ('font-semibold text-sm text-gray-900">\n                Instale a Evolution API', 'font-semibold text-sm text-gray-900 dark:text-white">\n                Instale a Evolution API'),
    ('font-semibold text-sm text-gray-900">\n                Configure e conecte', 'font-semibold text-sm text-gray-900 dark:text-white">\n                Configure e conecte'),
    ('font-semibold text-sm text-gray-900">\n                Ative o chatbot', 'font-semibold text-sm text-gray-900 dark:text-white">\n                Ative o chatbot'),
    ('font-bold text-gray-900">\n                  Pronto para comecar?', 'font-bold text-gray-900 dark:text-white">\n                  Pronto para comecar?'),
    ('text-sm text-gray-600 mt-1">\n                  Configure a conexao', 'text-sm text-gray-600 dark:text-gray-300 mt-1">\n                  Configure a conexao'),
])

# === dashboard.tsx ===
add_dark_to_file('/home/z/my-project/src/components/zapbot/dashboard.tsx', [
    ('text-2xl font-bold text-gray-900">Dashboard"', 'text-2xl font-bold text-gray-900 dark:text-white">Dashboard"'),
    ('text-gray-500 text-sm mt-1 capitalize', 'text-gray-500 dark:text-gray-400 text-sm mt-1 capitalize'),
    ('<p className="text-sm text-gray-500">Enviadas</p>', '<p className="text-sm text-gray-500 dark:text-gray-400">Enviadas</p>'),
    ('<p className="text-2xl font-bold text-gray-900">{totalEnviadas}</p>', '<p className="text-2xl font-bold text-gray-900 dark:text-white">{totalEnviadas}</p>'),
    ('<p className="text-sm text-gray-500">Recebidas</p>', '<p className="text-sm text-gray-500 dark:text-gray-400">Recebidas</p>'),
    ('<p className="text-2xl font-bold text-gray-900">{totalRecebidas}</p>', '<p className="text-2xl font-bold text-gray-900 dark:text-white">{totalRecebidas}</p>'),
    ('<p className="text-sm text-gray-500">Automaticas</p>', '<p className="text-sm text-gray-500 dark:text-gray-400">Automaticas</p>'),
    ('<p className="text-2xl font-bold text-gray-900">{totalAutomaticas}</p>', '<p className="text-2xl font-bold text-gray-900 dark:text-white">{totalAutomaticas}</p>'),
    ('<p className="text-sm text-gray-500">Taxa Resposta</p>', '<p className="text-sm text-gray-500 dark:text-gray-400">Taxa Resposta</p>'),
    ('<p className="text-2xl font-bold text-gray-900">{taxaResposta}%</p>', '<p className="text-2xl font-bold text-gray-900 dark:text-white">{taxaResposta}%</p>'),
    ('<span className="text-sm font-medium">{configEvolution.instanceName}</span>', '<span className="text-sm font-medium dark:text-gray-200">{configEvolution.instanceName}</span>'),
    ('<span className="text-sm font-mono text-xs">{configEvolution.apiUrl}</span>', '<span className="text-sm font-mono text-xs dark:text-gray-300">{configEvolution.apiUrl}</span>'),
    ('text-sm text-gray-400 text-center py-4">\n                Nenhum menu configurado', 'text-sm text-gray-400 dark:text-gray-500 text-center py-4">\n                Nenhum menu configurado'),
    ('className="space-y-2 max-h-48 overflow-y-auto"', 'className="space-y-2 max-h-48 overflow-y-auto"'),
    ('font-medium flex-1 truncate">\n                      {item.titulo}', 'font-medium flex-1 truncate dark:text-gray-200">\n                      {item.titulo}'),
    ('<p className="text-sm text-gray-400">\n                Nenhuma mensagem registrada', '<p className="text-sm text-gray-400 dark:text-gray-500">\n                Nenhuma mensagem registrada'),
    ('<p className="text-xs text-gray-300 mt-1">', '<p className="text-xs text-gray-300 dark:text-gray-600 mt-1">'),
    ('className="flex items-start gap-3 p-3 rounded-lg bg-gray-50"\n                >', 'className="flex items-start gap-3 p-3 rounded-lg bg-gray-50 dark:bg-gray-800/50"\n                >'),
    ('<span className="text-sm font-medium truncate">\n                        {msg.nome}', '<span className="text-sm font-medium truncate dark:text-gray-200">\n                        {msg.nome}'),
    ('<p className="text-xs text-gray-500 truncate mt-0.5">', '<p className="text-xs text-gray-500 dark:text-gray-400 truncate mt-0.5">'),
])

# === mensagens-log.tsx ===
add_dark_to_file('/home/z/my-project/src/components/zapbot/mensagens-log.tsx', [
    ('text-2xl font-bold text-gray-900">Mensagens"', 'text-2xl font-bold text-gray-900 dark:text-white">Mensagens"'),
    ('text-gray-500 text-sm mt-1">\n            Log de todas as mensagens', 'text-gray-500 dark:text-gray-400 text-sm mt-1">\n            Log de todas as mensagens'),
    ('className="flex items-start gap-3 p-3 hover:bg-gray-50 transition-colors', 'className="flex items-start gap-3 p-3 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors'),
    ('msg.tipo === "recebida" ? "" : "bg-gray-50/50"', 'msg.tipo === "recebida" ? "" : "bg-gray-50/50 dark:bg-gray-800/30"'),
    ('<span className="text-sm font-medium">\n                        {msg.nome}', '<span className="text-sm font-medium dark:text-gray-200">\n                        {msg.nome}'),
    ('<p className="text-sm text-gray-600 mt-0.5', '<p className="text-sm text-gray-600 dark:text-gray-300 mt-0.5'),
    ('Nenhuma mensagem registrada.', 'Nenhuma mensagem registrada.'),
    ('Nenhuma mensagem encontrada com esse filtro.', 'Nenhuma mensagem encontrada com esse filtro.'),
])

# === chatbot-config.tsx ===
add_dark_to_file('/home/z/my-project/src/components/zapbot/chatbot-config.tsx', [
    ('text-2xl font-bold text-gray-900">Chatbot de Menu"', 'text-2xl font-bold text-gray-900 dark:text-white">Chatbot de Menu"'),
    ('text-gray-500 text-sm mt-1">\n            Configure as respostas', 'text-gray-500 dark:text-gray-400 text-sm mt-1">\n            Configure as respostas'),
    ('text-sm font-medium">\n              {chatbotAtivo', 'text-sm font-medium dark:text-gray-200">\n              {chatbotAtivo'),
    ('border border-gray-200 rounded-xl overflow-hidden"', 'border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden"'),
    ('className="flex items-center gap-3 p-3 bg-gray-50"', 'className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-800/50"'),
    ('<span className="text-sm font-medium truncate">\n                          {item.titulo}', '<span className="text-sm font-medium truncate dark:text-gray-200">\n                          {item.titulo}'),
    ('<p className="text-xs text-gray-400 truncate mt-0.5">', '<p className="text-xs text-gray-400 dark:text-gray-500 truncate mt-0.5">'),
    ('className="border-t border-gray-200 bg-white"', 'className="border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900"'),
    ('className="flex items-center gap-3 p-2.5 pl-12 border-b border-gray-100 last:border-b-0"', 'className="flex items-center gap-3 p-2.5 pl-12 border-b border-gray-100 dark:border-gray-800 last:border-b-0"'),
    ('<span className="text-sm flex-1 truncate">{sub.titulo}</span>', '<span className="text-sm flex-1 truncate dark:text-gray-200">{sub.titulo}</span>'),
    ('text-sm text-gray-400">\n                Nenhum item no menu', 'text-sm text-gray-400 dark:text-gray-500">\n                Nenhum item no menu'),
    ('text-[11px] text-gray-400">\n          Use *texto* para negrito', 'text-[11px] text-gray-400 dark:text-gray-500">\n          Use *texto* para negrito'),
])

print("\nAll ZapBot components updated with dark mode!")
