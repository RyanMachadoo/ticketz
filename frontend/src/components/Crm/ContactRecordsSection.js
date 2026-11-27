import React, {
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState
} from "react";
import {
  Box,
  Button,
  Chip,
  Collapse,
  IconButton,
  Link,
  Paper,
  TextField,
  Tooltip,
  Typography
} from "@material-ui/core";
import EditIcon from "@material-ui/icons/Edit";
import ExpandMoreIcon from "@material-ui/icons/ExpandMore";
import ExpandLessIcon from "@material-ui/icons/ExpandLess";
import OpenInNewIcon from "@material-ui/icons/OpenInNew";
import { toast } from "react-toastify";
import api from "../../services/api";
import toastError from "../../errors/toastError";
import { i18n } from "../../translate/i18n";
import { AuthContext } from "../../context/Auth/AuthContext";
import { SocketContext } from "../../context/Socket/SocketContext";
import { formatCurrency } from "./utils";

const KIND_ORDER = ["veiculo", "venda", "os", "cota", "locacao"];
const t = (k, o) => i18n.t(`crmRecords.${k}`, o);

export const kindLabel = kind => {
  const key = `crmRecords.kinds.${kind}`;
  const label = i18n.t(key);
  return label === key ? kind : label;
};

export const formatDocument = d => {
  const s = String(d || "");
  if (s.length === 11)
    return s.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");
  if (s.length === 14)
    return s.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, "$1.$2.$3/$4-$5");
  return s;
};

const fmtDate = v => (v ? new Date(v).toLocaleDateString("pt-BR") : null);

const RecordItem = ({ r }) => {
  const [open, setOpen] = useState(false);
  const hasMore = (r.fields || []).length > 0;
  return (
    <Box
      style={{
        borderLeft: "3px solid #5E35B1",
        padding: "4px 8px",
        margin: "6px 0"
      }}
    >
      <Box style={{ display: "flex", alignItems: "center", gap: 4 }}>
        <Typography
          variant="body2"
          style={{ fontWeight: 500, flex: 1 }}
          noWrap
          title={r.title}
        >
          {r.title}
        </Typography>
        {r.url && (
          <Tooltip title={t("openInSystem")}>
            <IconButton
              size="small"
              component="a"
              href={r.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              <OpenInNewIcon style={{ fontSize: 16 }} />
            </IconButton>
          </Tooltip>
        )}
        {hasMore && (
          <IconButton
            size="small"
            onClick={() => setOpen(!open)}
            aria-label={t("details")}
          >
            {open ? (
              <ExpandLessIcon style={{ fontSize: 18 }} />
            ) : (
              <ExpandMoreIcon style={{ fontSize: 18 }} />
            )}
          </IconButton>
        )}
      </Box>
      <Typography variant="caption" color="textSecondary" display="block">
        {[
          r.subtitle,
          fmtDate(r.occurredAt),
          r.amount !== null && r.amount !== undefined
            ? formatCurrency(r.amount)
            : null,
          r.source?.name
        ]
          .filter(Boolean)
          .join(" · ")}
      </Typography>
      {r.status && (
        <Chip
          size="small"
          label={r.status}
          style={{ height: 18, fontSize: 11, marginTop: 2 }}
        />
      )}
      <Collapse in={open}>
        <Box mt={0.5}>
          {(r.fields || []).map(f => (
            <Typography key={f.label} variant="caption" display="block">
              <b>{f.label}:</b> {f.value}
            </Typography>
          ))}
        </Box>
      </Collapse>
    </Box>
  );
};

/**
 * Visão 360 (fase 4): registros dos sistemas (Bravos, Newcon, Locadora...)
 * no painel do contato + CPF/CNPJ que casa o cliente entre os sistemas.
 */
const ContactRecordsSection = ({ contact }) => {
  const { user } = useContext(AuthContext);
  const socketManager = useContext(SocketContext);
  const [data, setData] = useState(null);
  const [editing, setEditing] = useState(false);
  const [doc, setDoc] = useState("");
  const [showAll, setShowAll] = useState({});

  const load = useCallback(async () => {
    if (!contact?.id) return;
    try {
      const { data: res } = await api.get(
        `/crm/contacts/${contact.id}/records`
      );
      setData(res);
    } catch (err) {
      toastError(err);
    }
  }, [contact]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!user?.companyId || !contact?.id) return undefined;
    const socket = socketManager.GetSocket(user.companyId);
    const onChange = payload => {
      if ((payload?.contactIds || []).includes(contact.id)) load();
    };
    socket.on("contactRecords", onChange);
    return () => socket.off("contactRecords", onChange);
  }, [user, socketManager, contact, load]);

  const groups = useMemo(() => {
    const map = {};
    (data?.records || []).forEach(r => {
      map[r.kind] = map[r.kind] || [];
      map[r.kind].push(r);
    });
    const kinds = Object.keys(map).sort((a, b) => {
      const ia = KIND_ORDER.indexOf(a);
      const ib = KIND_ORDER.indexOf(b);
      return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib) || a.localeCompare(b);
    });
    return kinds.map(k => ({ kind: k, items: map[k] }));
  }, [data]);

  const saveDoc = async () => {
    try {
      const { data: res } = await api.put(
        `/crm/contacts/${contact.id}/document`,
        { document: doc }
      );
      setEditing(false);
      toast.success(
        res.linked ? t("docSavedLinked", { count: res.linked }) : t("docSaved")
      );
      load();
    } catch (err) {
      toastError(err);
    }
  };

  if (!contact?.id) return null;

  return (
    <Paper
      square
      variant="outlined"
      style={{ marginTop: 8, padding: 8 }}
      data-testid="contact-records"
    >
      <Typography variant="subtitle1">{t("title")}</Typography>
      <Box style={{ display: "flex", alignItems: "center", gap: 4 }}>
        {editing ? (
          <>
            <TextField
              size="small"
              autoFocus
              placeholder="000.000.000-00"
              value={doc}
              onChange={e => setDoc(e.target.value)}
              onKeyDown={e => e.key === "Enter" && saveDoc()}
              inputProps={{ "data-testid": "document-input" }}
            />
            <Button size="small" color="primary" onClick={saveDoc}>
              {t("save")}
            </Button>
            <Button size="small" onClick={() => setEditing(false)}>
              {t("cancel")}
            </Button>
          </>
        ) : (
          <>
            <Typography
              variant="body2"
              color={data?.document ? "textPrimary" : "textSecondary"}
            >
              {t("document")}:{" "}
              {data?.document ? formatDocument(data.document) : t("noDocument")}
            </Typography>
            <IconButton
              size="small"
              onClick={() => {
                setDoc(data?.document ? formatDocument(data.document) : "");
                setEditing(true);
              }}
              aria-label={t("editDocument")}
            >
              <EditIcon style={{ fontSize: 16 }} />
            </IconButton>
          </>
        )}
      </Box>
      {data && !data.records.length && (
        <Typography
          variant="body2"
          color="textSecondary"
          style={{ marginTop: 4 }}
        >
          {t("empty")}
        </Typography>
      )}
      {groups.map(g => {
        const all = !!showAll[g.kind];
        const items = all ? g.items : g.items.slice(0, 3);
        return (
          <Box key={g.kind} mt={1}>
            <Typography variant="overline" style={{ lineHeight: 1.4 }}>
              {kindLabel(g.kind)} ({g.items.length})
            </Typography>
            {items.map(r => (
              <RecordItem key={r.id} r={r} />
            ))}
            {g.items.length > 3 && (
              <Link
                component="button"
                variant="caption"
                onClick={() => setShowAll({ ...showAll, [g.kind]: !all })}
              >
                {all ? t("showLess") : t("showAll", { count: g.items.length })}
              </Link>
            )}
          </Box>
        );
      })}
    </Paper>
  );
};

export default ContactRecordsSection;
