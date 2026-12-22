import React, { useState, useEffect } from "react";

import { Avatar, CardHeader, useMediaQuery } from "@material-ui/core";
import { makeStyles, useTheme } from "@material-ui/core/styles";
import { Lightbox } from "react-modal-image";

import { i18n } from "../../translate/i18n";
import { formatWhatsappContactName } from "../../helpers/formatWhatsappDisplay";
import { getInitials } from "../../helpers/getInitials";
import { generateColor } from "../../helpers/colorGenerator";

const useStyles = makeStyles(theme => ({
  content: { minWidth: 0 },
  avatar: { [theme.breakpoints.down("xs")]: { marginRight: 10 } }
}));

const TicketInfo = ({ contact, ticket, onClick }) => {
  const classes = useStyles();
  const { user } = ticket;
  const [userName, setUserName] = useState("");
  const [avatarOpen, setAvatarOpen] = useState(false);

  const contactName = contact ? formatWhatsappContactName(contact, ticket) : "";
  // No celular o nome ocupa a linha inteira (corta com "…" só se não couber) e
  // o número da conversa desce para a linha de baixo.
  const theme = useTheme();
  const phone = useMediaQuery(theme.breakpoints.down("xs"), { noSsr: true });

  useEffect(() => {
    if (user && contact) {
      setUserName(`${i18n.t("messagesList.header.assignedTo")} ${user.name}`);
    }
  }, [contact, user]);

  return (
    <>
      {avatarOpen && (
        <Lightbox
          medium={contact.profileHiresPictureUrl || contact.profilePicUrl}
          large={contact.profileHiresPictureUrl || contact.profilePicUrl}
          onClose={() => setAvatarOpen(false)}
        />
      )}
      <CardHeader
        onClick={onClick}
        style={{
          cursor: "pointer",
          ...(phone ? { flex: 1, minWidth: 0, padding: "8px 4px" } : {})
        }}
        classes={{ content: classes.content, avatar: classes.avatar }}
        titleTypographyProps={{ noWrap: true }}
        subheaderTypographyProps={{ noWrap: true }}
        avatar={
          <Avatar
            style={{
              backgroundColor: generateColor(contact?.number),
              color: "white",
              fontWeight: "bold"
            }}
            src={contact.profilePicUrl}
            alt="contact_image"
            onClick={e => {
              e.stopPropagation();
              setAvatarOpen(true);
            }}
          >
            {getInitials(contactName)}
          </Avatar>
        }
        title={phone ? contactName : `${contactName} #${ticket.id}`}
        subheader={
          phone
            ? [`#${ticket.id}`, ticket.user?.name].filter(Boolean).join(" · ")
            : ticket.user && `${userName}`
        }
      />
    </>
  );
};

export default TicketInfo;
