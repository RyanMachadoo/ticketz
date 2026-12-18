import { Router } from "express";
import isAuth from "../middleware/isAuth";
import * as C from "../controllers/AppointmentController";

/** Agendamentos (18/12/2026). */
const appointmentRoutes = Router();

appointmentRoutes.get("/appointments", isAuth, C.list);
appointmentRoutes.get("/appointments/availability", isAuth, C.availability);
appointmentRoutes.get("/appointments/settings", isAuth, C.settings);
appointmentRoutes.get("/appointments/contact/:contactId", isAuth, C.contact);
appointmentRoutes.post("/appointments", isAuth, C.store);
appointmentRoutes.put("/appointments/types/:id", isAuth, C.updateType);
appointmentRoutes.post("/appointments/types/service/test", isAuth, C.testApi);
appointmentRoutes.post("/appointments/resources", isAuth, C.saveResource);
appointmentRoutes.put("/appointments/resources/:id", isAuth, C.saveResource);
appointmentRoutes.delete(
  "/appointments/resources/:id",
  isAuth,
  C.deleteResource
);
appointmentRoutes.put("/appointments/:id", isAuth, C.update);
appointmentRoutes.post("/appointments/:id/status", isAuth, C.setStatus);
appointmentRoutes.post("/appointments/:id/cancel", isAuth, C.cancel);

export default appointmentRoutes;
