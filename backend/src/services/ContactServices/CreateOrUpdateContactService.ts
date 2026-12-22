import { emitContact } from "../../helpers/emitScoped";
import Contact from "../../models/Contact";
import ContactCustomField from "../../models/ContactCustomField";

interface ExtraInfo extends ContactCustomField {
  name: string;
  value: string;
}

interface ContactData {
  name?: string;
  number?: string;
  isGroup?: boolean;
  email?: string;
  profilePicUrl?: string;
  profileHiresPictureUrl?: string;
  companyId?: number;
  extraInfo?: ExtraInfo[];
  channel?: string;
  disableBot?: boolean;
  language?: string;
}

export const updateContact = async (
  contact: Contact,
  contactData: ContactData
) => {
  await contact.update(contactData);

  emitContact(contact.companyId, { action: "update", contact }, contact);
  return contact;
};

const CreateOrUpdateContactService = async ({
  name,
  number,
  profilePicUrl,
  profileHiresPictureUrl,
  isGroup,
  email = "",
  companyId,
  extraInfo = [],
  channel = "whatsapp",
  disableBot = false,
  language
}: ContactData): Promise<Contact> => {
  let contact: Contact | null;

  try {
    contact = await Contact.create({
      name,
      number,
      profilePicUrl,
      profileHiresPictureUrl,
      email,
      isGroup,
      extraInfo,
      companyId,
      channel,
      disableBot,
      language
    });

    await contact.reload({
      include: ["tags", "extraInfo"]
    });

    emitContact(companyId, { action: "create", contact }, contact);
  } catch (createError) {
    if (createError.name === "SequelizeUniqueConstraintError") {
      contact = await Contact.findOne({
        where: {
          number,
          companyId
        },
        include: ["tags", "extraInfo"]
      });

      if (contact) {
        updateContact(contact, { profilePicUrl, profileHiresPictureUrl });
      }
    } else {
      console.error("Error creating contact:", createError);
      throw createError;
    }
  }

  return contact;
};

export default CreateOrUpdateContactService;
