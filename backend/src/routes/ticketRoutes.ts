import express from "express";
import multer from "multer";
import uploadConfig from "../config/upload";
import isAuth from "../middleware/isAuth";

import * as TicketController from "../controllers/TicketController";
import * as MetaWindowController from "../controllers/MetaWindowController";
import isCompliant from "../middleware/isCompliant";

const ticketRoutes = express.Router();
const upload = multer(uploadConfig);

// Número oficial: janela de 24h da Meta e template pela conversa (22/12/2026)
ticketRoutes.get(
  "/tickets/:ticketId/meta-window",
  isAuth,
  isCompliant,
  MetaWindowController.show
);
ticketRoutes.get(
  "/tickets/:ticketId/templates",
  isAuth,
  isCompliant,
  MetaWindowController.templates
);
ticketRoutes.post(
  "/tickets/:ticketId/template",
  isAuth,
  isCompliant,
  upload.single("media"),
  MetaWindowController.send
);

ticketRoutes.get("/tickets", isAuth, isCompliant, TicketController.index);

ticketRoutes.get(
  "/tickets/:ticketId",
  isAuth,
  isCompliant,
  TicketController.show
);

ticketRoutes.get(
  "/tickets/u/:uuid",
  isAuth,
  isCompliant,
  TicketController.showFromUUID
);

ticketRoutes.post("/tickets", isAuth, isCompliant, TicketController.store);

ticketRoutes.put(
  "/tickets/:ticketId",
  isAuth,
  isCompliant,
  TicketController.update
);

ticketRoutes.delete(
  "/tickets/:ticketId",
  isAuth,
  isCompliant,
  TicketController.remove
);

export default ticketRoutes;
