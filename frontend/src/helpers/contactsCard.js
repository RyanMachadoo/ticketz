/**
 * Cartões de contato (vCard) recebidos pelo WhatsApp ficam guardados no corpo
 * da mensagem como JSON: {"contactsCard":[{displayName, vcard}, ...]}.
 * Mensagens antigas usam outra chave terminada em "vCard"; o padrão abaixo
 * reconhece as duas, então o histórico continua aparecendo igual.
 */
const CARD_PREFIX = /^\{"(contactsCard|[A-Za-z]+vCard)":/;

export const isContactsCard = body =>
  typeof body === "string" && CARD_PREFIX.test(body);

export const parseContactsCard = body => {
  try {
    const data = JSON.parse(body);
    const key = Object.keys(data || {})[0];
    return Array.isArray(data?.[key]) ? data[key] : null;
  } catch (e) {
    return null;
  }
};
