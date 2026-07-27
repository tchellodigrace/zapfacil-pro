import { criarRotaPost } from "@/lib/api";

interface CorpoEnviar {
  apiUrl: string;
  instanceName: string;
  apiKey: string;
  numero: string;
  mensagem: string;
}

// Em producao:
// const res = await fetch(
//   `${apiUrl}/message/sendText/${instanceName}`,
//   {
//     method: "POST",
//     headers: {
//       apikey: apiKey,
//       "Content-Type": "application/json",
//     },
//     body: JSON.stringify({
//       number: numero,
//       text: mensagem,
//     }),
//   }
// );
export const POST = criarRotaPost<CorpoEnviar, unknown>(
  "Erro ao enviar",
  ({ numero }) => ({
    sent: true,
    number: numero,
    message: "Mensagem enviada (modo demonstracao)",
  })
);
