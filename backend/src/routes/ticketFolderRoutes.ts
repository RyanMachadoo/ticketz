import { Router } from "express";
import isAuth from "../middleware/isAuth";
import isCompliant from "../middleware/isCompliant";
import * as TicketFoldersController from "../controllers/TicketFoldersController";

/** Tela de conversas: pastas (conexões, filas, atendentes) e visões salvas. */
const ticketFolderRoutes = Router();

ticketFolderRoutes.get(
  "/ticket-folders",
  isAuth,
  isCompliant,
  TicketFoldersController.folders
);
ticketFolderRoutes.get(
  "/ticket-views",
  isAuth,
  TicketFoldersController.listViews
);
ticketFolderRoutes.put(
  "/ticket-views",
  isAuth,
  TicketFoldersController.saveViews
);

export default ticketFolderRoutes;
