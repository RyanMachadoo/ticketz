import { Router } from "express";
import isAuth from "../middleware/isAuth";
import isCompliant from "../middleware/isCompliant";
import * as C from "../controllers/AccessController";

/** Perfis de acesso e setores (22/12/2026). */
const accessRoutes = Router();

accessRoutes.get("/access/catalog", isAuth, isCompliant, C.catalog);
accessRoutes.get("/access/roles", isAuth, isCompliant, C.roles);
accessRoutes.post("/access/roles", isAuth, isCompliant, C.storeRole);
accessRoutes.put("/access/roles/:roleId", isAuth, isCompliant, C.storeRole);
accessRoutes.delete("/access/roles/:roleId", isAuth, isCompliant, C.removeRole);
accessRoutes.get("/access/sectors", isAuth, isCompliant, C.sectors);
accessRoutes.post("/access/sectors", isAuth, isCompliant, C.storeSector);
accessRoutes.put("/access/sectors/:sectorId", isAuth, isCompliant, C.storeSector);
accessRoutes.delete(
  "/access/sectors/:sectorId",
  isAuth,
  isCompliant,
  C.removeSector
);

export default accessRoutes;
