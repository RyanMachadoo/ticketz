import express, { Router } from "express";
import cors from "cors";
import multer from "multer";
import * as Hub from "../controllers/IntegrationHubController";

/**
 * Recebimento público dos formulários (sites e landing pages). Fica FORA do
 * CORS geral do sistema: qualquer site pode chamar; quem decide é a lista de
 * sites permitidos de cada formulário. Aceita JSON, <form> comum e
 * multipart (só campos, sem arquivos).
 */
const publicFormRoutes = Router();

publicFormRoutes.use(cors({ origin: true, methods: ["POST", "OPTIONS"] }));
publicFormRoutes.use(express.json({ limit: "100kb" }));
publicFormRoutes.use(express.urlencoded({ extended: true, limit: "100kb" }));

publicFormRoutes.post(
  "/:publicKey",
  multer({ limits: { fields: 80 } }).none(),
  Hub.publicSubmit
);

export default publicFormRoutes;
