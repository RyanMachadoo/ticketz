import AIAgent from "../../models/AIAgent";
import Whatsapp from "../../models/Whatsapp";
import Contact from "../../models/Contact";
import { logger } from "../../utils/logger";
import { firstName, prettyPhone, sendTeamNotice } from "../TeamNotifyServices/TeamNotifyService";
import { assignTicketTo, getOwner } from "../WalletServices/WalletService";

/**
 * Rodízio de vendedores + handoff do lead via WhatsApp do PRÓPRIO vendedor.
 *
 * Ao transferir, escolhe o vendedor e avisa no WhatsApp dele:
 *  1) cliente da CARTEIRA de alguém -> o dono (e a conversa fica no nome
 *     dele no sistema) — 16/12/2026;
 *  2) senão: preferência do cliente ou rodízio (pool da conexão/agente).
 * O aviso sai SEMPRE pelo número oficial com o template aviso_vendedor_lead
 * (a conexão QR Code estava sendo banida).
 *
 * Tudo best-effort: falha de envio NUNCA quebra a transferência.
 */

export interface SellerConfig {
  nome: string;
  numero: string; // só dígitos (com DDI/DDD), ex.: 5516999998888
  aliases?: string[];
  ativo?: boolean;
}

const stripAccents = (s: string): string =>
  (s || "").normalize("NFD").replace(/[̀-ͯ]/g, "");
const norm = (s: string): string =>
  stripAccents(String(s || "")).toLowerCase().trim();
const onlyDigits = (s: string): string => String(s || "").replace(/\D/g, "");

/** Normaliza uma lista crua de vendedores para ativos e com número válido. */
function normalizeSellers(list: any[]): SellerConfig[] {
  return (Array.isArray(list) ? list : [])
    .map((s: any) => ({
      nome: String(s?.nome || "").trim(),
      numero: onlyDigits(s?.numero),
      aliases: Array.isArray(s?.aliases) ? s.aliases : [],
      ativo: s?.ativo === undefined ? true : !!s.ativo
    }))
    .filter(s => s.ativo && s.numero && s.nome);
}

/** Vendedores ativos de um "holder" (conexão ou agente) que tenha .sellers. */
export function activeSellersOf(
  holder: { sellers?: any[] } | null
): SellerConfig[] {
  return normalizeSellers(holder?.sellers || []);
}

/** Compat: vendedores ativos de um agente. */
function activeSellers(agent: AIAgent): SellerConfig[] {
  return activeSellersOf(agent);
}

/**
 * Descobre um agente com rodízio de vendedores configurado para a empresa —
 * usado quando o handoff NÃO parte de uma fila de IA (ex.: lead de campanha que
 * tocou num botão e não tem agente vinculado). Preferência: um agente ativo com
 * vendedores; senão qualquer agente ativo da empresa.
 */
export async function resolveSellerAgent(
  companyId: number
): Promise<AIAgent | null> {
  try {
    const agents = await AIAgent.findAll({
      where: { companyId, isActive: true },
      order: [["id", "ASC"]]
    });
    const withSellers = agents.find(a => activeSellers(a).length > 0);
    return withSellers || agents[0] || null;
  } catch (err: any) {
    logger.error(
      `[Agente IA][rodízio] falha ao resolver agente de vendedores: ${err?.message}`
    );
    return null;
  }
}

/** Casa o nome de preferência do cliente com um vendedor (nome ou alias). */
function matchPreference(
  sellers: SellerConfig[],
  preference: string
): SellerConfig | null {
  const p = norm(preference);
  if (!p) return null;
  return (
    sellers.find(s => {
      const names = [s.nome, ...(s.aliases || [])].map(norm);
      return names.some(n => n && (n === p || n.includes(p) || p.includes(n)));
    }) || null
  );
}

export interface HandoffResult {
  sellerName: string;
  viaPreference: boolean;
  viaOwner?: boolean;
  noticeSent?: boolean;
}

export async function handoffToSeller(params: {
  agent?: AIAgent | null;
  companyId: number;
  contactName: string;
  contactNumber: string;
  motivo?: string;
  preference?: string;
  whatsappId?: number; // conexão do ticket (fonte preferida do roteamento)
  contactId?: number | null; // para achar o dono na carteira
  ticketId?: number | null; // conversa a atribuir ao dono
  origin?: string; // texto da origem no aviso (ex.: "IA (Xistinho)")
}): Promise<HandoffResult | null> {
  const {
    agent = null,
    companyId,
    contactName,
    contactNumber,
    motivo,
    preference,
    whatsappId,
    contactId,
    ticketId,
    origin
  } = params;
  try {
    // 1) Dono da carteira primeiro (decisão do Ryan, 16/12/2026).
    let contact: Contact | null = null;
    if (contactId) contact = await Contact.findOne({ where: { id: contactId, companyId } });
    if (!contact && onlyDigits(contactNumber)) {
      contact = await Contact.findOne({ where: { companyId, number: onlyDigits(contactNumber), isGroup: false } });
    }
    const owner = await getOwner(contact);
    if (owner) {
      await assignTicketTo(ticketId, owner.id);
      const notice = await sendTeamNotice(
        companyId,
        "seller_lead",
        owner.whatsappNumber,
        [firstName(owner.name), contactName || "-", prettyPhone(contactNumber), "Cliente da sua carteira", motivo || "-"],
        { whatsappId }
      );
      logger.info(
        `[rodízio] cliente da carteira de ${owner.name}: lead direto para o dono${
          notice.ok ? "" : ` (aviso NÃO enviado: ${notice.error})`
        }.`
      );
      return { sellerName: owner.name, viaPreference: false, viaOwner: true, noticeSent: notice.ok };
    }

    // 2) Pool do rodízio: a CONEXÃO do ticket primeiro; o agente é fallback.
    const ticketConn = whatsappId ? await Whatsapp.findByPk(whatsappId) : null;

    let poolHolder: any = null; // tem .sellers e .sellerRotationIndex
    let sellers: SellerConfig[] = [];
    if (ticketConn && activeSellersOf(ticketConn).length) {
      poolHolder = ticketConn;
      sellers = activeSellersOf(ticketConn);
    } else if (agent && activeSellersOf(agent).length) {
      poolHolder = agent;
      sellers = activeSellersOf(agent);
    }

    if (!sellers.length) {
      logger.warn(
        `[rodízio] sem vendedores ATIVOS/válidos na conexão ${
          ticketConn?.id || whatsappId || "?"
        } nem no agente ${agent?.id || "-"}. Configure o pool na conexão (nome + número com DDI/DDD).`
      );
      return null;
    }

    let seller: SellerConfig | null = null;
    let viaPreference = false;
    if (preference) {
      seller = matchPreference(sellers, preference);
      if (seller) viaPreference = true;
    }
    if (!seller) {
      const idx = (Number(poolHolder.sellerRotationIndex) || 0) % sellers.length;
      seller = sellers[idx];
      try {
        await poolHolder.update({ sellerRotationIndex: idx + 1 });
      } catch (e) {
        // não crítico
      }
    }

    const notice = await sendTeamNotice(
      companyId,
      "seller_lead",
      seller.numero,
      [
        firstName(seller.nome),
        contactName || "-",
        prettyPhone(contactNumber),
        viaPreference ? `${origin || "Rodízio"} (o cliente pediu você)` : origin || "Rodízio",
        motivo || "-"
      ],
      { whatsappId: Number(ticketConn?.notifyWhatsappId) || null }
    );
    if (!notice.ok) return null;

    logger.info(
      `[rodízio] lead enviado ao vendedor ${seller.nome} (${viaPreference ? "preferência" : "rodízio"}) pelo número oficial.`
    );
    return { sellerName: seller.nome, viaPreference, noticeSent: true };
  } catch (err: any) {
    logger.error(`[rodízio] falha ao avisar vendedor: ${err?.message}`);
    return null;
  }
}
