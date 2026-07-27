import { criarRotaPost } from "@/lib/api";

interface CorpoQrCode {
  apiUrl: string;
  instanceName: string;
  apiKey: string;
}

// Em producao:
// const res = await fetch(
//   `${apiUrl}/instance/fetchQR/${instanceName}`,
//   {
//     headers: { apikey: apiKey },
//   }
// );
// const data = await res.json();
export const POST = criarRotaPost<CorpoQrCode, unknown>(
  "Erro ao gerar QR",
  ({ instanceName }) => ({
    qrCode: null,
    message: "Em producao, o QR Code viria da Evolution API",
    instance: instanceName,
  })
);
