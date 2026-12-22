import { Request, Response } from "express";
import AppError from "../errors/AppError";
import isAllowed from "../helpers/isAllowed";
import Contact from "../models/Contact";
import User from "../models/User";
import * as Visits from "../services/StoreVisitServices/StoreVisitService";
import * as Wallet from "../services/WalletServices/WalletService";

/** Carteira de clientes e visitas na loja (16/12/2026). */

const viewerOf = async (req: Request): Promise<User> => {
  const user = await User.findOne({
    where: { id: Number(req.user.id), companyId: req.user.companyId }
  });
  if (!user) throw new AppError("ERR_NO_PERMISSION", 403);
  return user;
};

// ---------------------------------------------------------------- carteira

export const walletIndex = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const viewer = await viewerOf(req);
  return res.json(
    await Wallet.listWallet(req.user.companyId, viewer, req.query as any)
  );
};

export const walletSummary = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const viewer = await viewerOf(req);
  const team = await Wallet.walletTeam(viewer);
  if (team && team.length < 2) throw new AppError("ERR_NO_PERMISSION", 403);
  return res.json(await Wallet.walletSummary(req.user.companyId, team));
};

export const walletTransfer = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const viewer = await viewerOf(req);
  return res.json(
    await Wallet.transferWallet(req.user.companyId, viewer, req.body || {})
  );
};

export const contactOwner = async (
  req: Request,
  res: Response
): Promise<Response> => {
  return res.json(
    await Wallet.contactOwnerInfo(
      req.user.companyId,
      Number(req.params.contactId)
    )
  );
};

export const setContactOwner = async (
  req: Request,
  res: Response
): Promise<Response> => {
  if (!isAllowed(req)) throw new AppError("ERR_NO_PERMISSION", 403);
  const contact = await Contact.findOne({
    where: { id: Number(req.params.contactId), companyId: req.user.companyId }
  });
  if (!contact) throw new AppError("ERR_NO_CONTACT_FOUND", 404);
  const userId = req.body?.userId ? Number(req.body.userId) : null;
  if (
    userId &&
    !(await User.findOne({
      where: { id: userId, companyId: req.user.companyId }
    }))
  ) {
    throw new AppError("ERR_WALLET_USER_NOT_FOUND", 404);
  }
  await Wallet.setOwner(contact, userId);
  return res.json(
    await Wallet.contactOwnerInfo(req.user.companyId, contact.id)
  );
};

// ---------------------------------------------------------------- visitas

export const visitIndex = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const viewer = await viewerOf(req);
  return res.json(
    await Visits.listVisits(req.user.companyId, viewer, req.query as any)
  );
};

export const visitStore = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const viewer = await viewerOf(req);
  return res
    .status(201)
    .json(await Visits.createVisit(req.user.companyId, viewer, req.body || {}));
};

export const visitClose = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const viewer = await viewerOf(req);
  return res.json(
    await Visits.closeVisit(
      req.user.companyId,
      viewer,
      Number(req.params.visitId),
      req.body || {}
    )
  );
};

export const visitLookup = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const viewer = await viewerOf(req);
  return res.json(
    await Visits.lookupClient(req.user.companyId, viewer, req.query as any)
  );
};

export const sellers = async (
  req: Request,
  res: Response
): Promise<Response> => {
  return res.json(await Visits.listSellers(req.user.companyId));
};

export const presence = async (
  req: Request,
  res: Response
): Promise<Response> => {
  const viewer = await viewerOf(req);
  return res.json(
    await Visits.setPresence(
      req.user.companyId,
      viewer,
      Number(req.params.userId),
      !!req.body?.present
    )
  );
};
