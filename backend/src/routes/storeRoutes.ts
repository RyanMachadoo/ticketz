import { Router } from "express";
import isAuth from "../middleware/isAuth";
import * as StoreController from "../controllers/StoreController";

/** Carteira de clientes e visitas na loja (recepção). */
const storeRoutes = Router();

storeRoutes.get("/wallet", isAuth, StoreController.walletIndex);
storeRoutes.get("/wallet/summary", isAuth, StoreController.walletSummary);
storeRoutes.post("/wallet/transfer", isAuth, StoreController.walletTransfer);
storeRoutes.get(
  "/wallet/contacts/:contactId/owner",
  isAuth,
  StoreController.contactOwner
);
storeRoutes.put(
  "/wallet/contacts/:contactId/owner",
  isAuth,
  StoreController.setContactOwner
);

storeRoutes.get("/visits", isAuth, StoreController.visitIndex);
storeRoutes.post("/visits", isAuth, StoreController.visitStore);
storeRoutes.get("/visits/lookup", isAuth, StoreController.visitLookup);
storeRoutes.get("/visits/sellers", isAuth, StoreController.sellers);
storeRoutes.put(
  "/visits/sellers/:userId/presence",
  isAuth,
  StoreController.presence
);
storeRoutes.put("/visits/:visitId/close", isAuth, StoreController.visitClose);

export default storeRoutes;
