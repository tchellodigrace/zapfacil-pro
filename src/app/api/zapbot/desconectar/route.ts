import { criarRotaPost } from "@/lib/api";

interface CorpoDesconectar {
  apiUrl: string;
  instanceName: string;
  apiKey: string;
}

// Em producao:
// const res = await fetch(`${apiUrl}/instance/logout/${instanceName}`, {
//   method: "DELETE",
//   headers: { apikey: apiKey },
// });
export const POST = criarRotaPost<CorpoDesconectar, unknown>(
  "Erro ao desconectar",
  () => ({
    disconnected: true,
    message: "Desconectado com sucesso",
  })
);
