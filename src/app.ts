import cors from "cors";
import express from "express";
import router from "./routes";

// Cria e configura a instância da aplicação Express
function createApp() {
  const app = express();

  // Habilita CORS para todas as rotas
  app.use(cors());

  // Middleware para interpretar o corpo das requisições em JSON
  app.use(express.json());

  // Registra o roteador principal sob o prefixo /api
  app.use("/api", router);

  return app;
}

export default createApp;
