import { criarRotaPost } from "@/lib/api";

interface CorpoConectar {
  apiUrl: string;
  instanceName: string;
  apiKey: string;
}

// Em producao, isso conectaria a Evolution API real:
// const res = await fetch(`${apiUrl}/instance/connect/${instanceName}`, {
//   method: "POST",
//   headers: { apikey: apiKey },
// });
export const POST = criarRotaPost<CorpoConectar, unknown>(
  "Erro ao conectar",
  // Modo demonstracao: retorna sucesso
  ({ instanceName }) => ({
    connected: true,
    instance: instanceName,
    message: "Conectado com sucesso (modo demonstracao)",
  })
);
