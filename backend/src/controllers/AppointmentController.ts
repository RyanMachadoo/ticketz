import { Request, Response } from "express";
import AppError from "../errors/AppError";
import isAllowed from "../helpers/isAllowed";
import * as A from "../services/AppointmentServices/AppointmentService";

/** Agendamentos (18/12/2026). Configuração: só admin. Agenda: todos. */

const cid = (req: Request) => Number(req.user.companyId);
const uid = (req: Request) => Number(req.user.id);
const admin = (req: Request) => {
  if (!isAllowed(req))
    throw new AppError("ERR_NO_PERMISSION", 403);
};

export const list = async (req: Request, res: Response): Promise<Response> =>
  res.json(await A.list(cid(req), req.query as any, req.access));

export const availability = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const type = await A.resolveType(
    cid(req),
    req.query.typeId || req.query.type
  );
  if (!type) throw new AppError("ERR_APPOINTMENT_TYPE_NOT_FOUND", 404);
  const slots = await A.availability(type, String(req.query.date || ""), {
    resourceId: req.query.resourceId ? Number(req.query.resourceId) : null,
    excludeId: req.query.excludeId ? Number(req.query.excludeId) : null
  });
  return res.json(
    slots.map(s => ({
      start: s.start,
      end: s.end,
      time: A.localTime(s.start),
      staff: (s.staffIds || []).length,
      carIds: s.carIds || [],
      consultants: (s.consultants || []).map(c => ({ id: c.id, name: c.name }))
    }))
  );
};

export const store = async (req: Request, res: Response): Promise<Response> => {
  const b = req.body || {};
  return res.json(
    await A.book(cid(req), {
      type: b.typeId || b.type,
      contactId: Number(b.contactId),
      start: b.start,
      resourceId: b.resourceId ? Number(b.resourceId) : null,
      staffUserId: b.staffUserId ? Number(b.staffUserId) : null,
      consultantId: b.consultantId || null,
      vehicle: b.vehicle,
      notes: b.notes,
      ticketId: b.ticketId ? Number(b.ticketId) : null,
      dealId: b.dealId ? Number(b.dealId) : null,
      createdBy: uid(req)
    })
  );
};

export const update = async (req: Request, res: Response): Promise<Response> =>
  res.json(
    await A.reschedule(cid(req), Number(req.params.id), req.body || {}, {
      userId: uid(req)
    })
  );

export const setStatus = async (
  req: Request,
  res: Response
): Promise<Response> =>
  res.json(
    await A.setStatus(
      cid(req),
      Number(req.params.id),
      String((req.body || {}).status || "")
    )
  );

export const cancel = async (req: Request, res: Response): Promise<Response> =>
  res.json(
    await A.cancel(
      cid(req),
      Number(req.params.id),
      String((req.body || {}).reason || ""),
      { userId: uid(req) }
    )
  );

export const contact = async (req: Request, res: Response): Promise<Response> =>
  res.json(await A.contactAppointments(cid(req), Number(req.params.contactId)));

export const settings = async (
  req: Request,
  res: Response
): Promise<Response> => res.json(await A.settings(cid(req)));

export const updateType = async (
  req: Request,
  res: Response
): Promise<Response> => {
  admin(req);
  return res.json(
    await A.updateType(cid(req), Number(req.params.id), req.body || {})
  );
};

export const testApi = async (
  req: Request,
  res: Response
): Promise<Response> => {
  admin(req);
  return res.json(await A.testServiceApi(cid(req)));
};

export const saveResource = async (
  req: Request,
  res: Response
): Promise<Response> => {
  admin(req);
  return res.json(
    await A.saveResource(
      cid(req),
      req.params.id ? Number(req.params.id) : null,
      req.body || {}
    )
  );
};

export const deleteResource = async (
  req: Request,
  res: Response
): Promise<Response> => {
  admin(req);
  await A.deleteResource(cid(req), Number(req.params.id));
  return res.json({ ok: true });
};
