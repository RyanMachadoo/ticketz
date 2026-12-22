import Queue from "../models/Queue";
import Company from "../models/Company";
import User from "../models/User";
import Setting from "../models/Setting";
import {
  getAccess,
  publicAccess
} from "../services/AccessServices/AccessService";

interface SerializedUser {
  id: number;
  name: string;
  email: string;
  profile: string;
  companyId: number;
  company: Company | null;
  super: boolean;
  queues: Queue[];
  whatsappNumber: string | null;
  isSeller: boolean;
  isReception: boolean;
  isSupport: boolean;
  access: any;
}

export const SerializeUser = async (user: User): Promise<SerializedUser> => {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    profile: user.profile,
    companyId: user.companyId,
    company: user.company,
    super: user.super,
    queues: user.queues,
    whatsappNumber: user.whatsappNumber || null,
    isSeller: !!user.isSeller,
    isReception: !!user.isReception,
    isSupport: !!user.isSupport,
    access: publicAccess(await getAccess(user.id))
  };
};
