import process from "node:process";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

/**
 * O front chama o backend por caminhos relativos (`/api/...`) e o Vite faz o
 * proxy em desenvolvimento.
 *
 * Isso substitui o `fetch("http://localhost:8080/...")` que estava no App.jsx:
 * chamada de origem cruzada que o navegador bloquearia, porque o backend nao
 * publica cabecalhos CORS. Com o proxy, o navegador ve uma unica origem.
 *
 * Em producao o front e servido pelo proprio Spring Boot (veja o README), o que
 * tambem e mesma origem -- nao ha CORS para configurar em nenhum dos dois casos.
 *
 * BACKEND_URL permite apontar para outra maquina:
 *   BACKEND_URL=http://192.168.1.50:8080 npm run dev
 */
const backend = process.env.BACKEND_URL ?? "http://localhost:8080";

export default defineConfig({
  plugins: [react()],
  server: {
    // acessivel pelo tablet na mesma rede, nao so por localhost
    host: true,
    proxy: {
      "/api": {
        target: backend,
        changeOrigin: true,
      },
    },
  },
  build: {
    outDir: "dist",
  },
});
