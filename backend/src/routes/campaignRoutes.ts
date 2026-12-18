import express from "express";
import isAuth from "../middleware/isAuth";

import * as CampaignController from "../controllers/CampaignController";
import { setRouting } from "../services/CampaignService/CampaignReplyRouting";
import {
  removeCardMedia,
  saveCardMedia
} from "../services/CampaignService/CampaignCarousel";
import multer from "multer";
import uploadConfig from "../config/upload";

const upload = multer(uploadConfig);

const routes = express.Router();

routes.get("/campaigns/list", isAuth, CampaignController.findList);

routes.get("/campaigns", isAuth, CampaignController.index);

routes.get("/campaigns/:id", isAuth, CampaignController.show);

routes.get("/campaigns/:id/shippings", isAuth, CampaignController.shippings);

routes.post("/campaigns", isAuth, CampaignController.store);

routes.put("/campaigns/:id", isAuth, CampaignController.update);

// Etiqueta e fila da resposta, em qualquer situação da campanha (18/12/2026)
routes.put("/campaigns/:id/routing", isAuth, async (req, res) =>
  res.json(
    await setRouting(Number(req.user.companyId), Number(req.params.id), req.body || {})
  )
);

routes.delete("/campaigns/:id", isAuth, CampaignController.remove);

routes.post("/campaigns/:id/cancel", isAuth, CampaignController.cancel);

routes.post("/campaigns/:id/restart", isAuth, CampaignController.restart);

routes.post("/campaigns/:id/start", isAuth, CampaignController.startNow);

routes.post(
  "/campaigns/:id/media-upload",
  isAuth,
  upload.array("file"),
  CampaignController.mediaUpload
);

routes.delete(
  "/campaigns/:id/media-upload",
  isAuth,
  CampaignController.deleteMedia
);

// Carrossel: anexo de cada cartão do template (18/12/2026)
routes.post(
  "/campaigns/:id/card-media/:index",
  isAuth,
  upload.array("file"),
  async (req, res) =>
    res.json({
      templateCards: await saveCardMedia(
        Number(req.user.companyId),
        Number(req.params.id),
        Number(req.params.index),
        ((req.files as Express.Multer.File[]) || [])[0]
      )
    })
);

routes.delete("/campaigns/:id/card-media/:index", isAuth, async (req, res) =>
  res.json({
    templateCards: await removeCardMedia(
      Number(req.user.companyId),
      Number(req.params.id),
      Number(req.params.index)
    )
  })
);

export default routes;
