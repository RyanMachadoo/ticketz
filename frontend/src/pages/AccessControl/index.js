import React, { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import { makeStyles } from "@material-ui/core/styles";
import {
  Button,
  Chip,
  CircularProgress,
  IconButton,
  Paper,
  Tab,
  Tabs,
  Tooltip,
  Typography
} from "@material-ui/core";
import AddIcon from "@material-ui/icons/Add";
import DeleteOutlineIcon from "@material-ui/icons/DeleteOutline";
import EditIcon from "@material-ui/icons/Edit";

import MainContainer from "../../components/MainContainer";
import MainHeader from "../../components/MainHeader";
import MainHeaderButtonsWrapper from "../../components/MainHeaderButtonsWrapper";
import Title from "../../components/Title";
import ConfirmationModal from "../../components/ConfirmationModal";
import api from "../../services/api";
import toastError from "../../errors/toastError";
import { i18n } from "../../translate/i18n";
import RoleDialog from "./RoleDialog";
import SectorDialog from "./SectorDialog";

/**
 * Perfis e setores (22/12/2026, validado com o Ryan). Perfil = de quem a
 * pessoa vê os dados + o que ela pode fazer. Setor = filas, funis, conexões e
 * pessoas que um gerente acompanha.
 */
const t = (k, o) =>
  i18n.t(`access.${k}`, { ...o, interpolation: { escapeValue: false } });
const LINKS = ["userIds", "queueIds", "pipelineIds", "whatsappIds"];

const useStyles = makeStyles(theme => ({
  paper: {
    flex: 1,
    padding: theme.spacing(2),
    overflowY: "auto",
    ...theme.scrollbarStyles
  },
  hint: { maxWidth: 760, marginBottom: theme.spacing(2) },
  row: {
    display: "flex",
    alignItems: "flex-start",
    gap: theme.spacing(1),
    padding: theme.spacing(1.5, 0),
    borderBottom: `1px solid ${theme.palette.divider}`,
    "&:last-child": { borderBottom: 0 }
  },
  rowMain: { flex: 1, minWidth: 0 },
  name: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    gap: theme.spacing(0.5, 1),
    fontWeight: 600
  },
  meta: { marginTop: 2 },
  link: { marginTop: 4, overflowWrap: "anywhere" },
  empty: { padding: theme.spacing(5, 2), textAlign: "center" }
}));

const AccessControl = () => {
  const classes = useStyles();
  const [tab, setTab] = useState("roles");
  const [groups, setGroups] = useState([]);
  const [roles, setRoles] = useState(null);
  const [sectors, setSectors] = useState([]);
  const [lists, setLists] = useState({
    userIds: [],
    queueIds: [],
    pipelineIds: [],
    whatsappIds: []
  });
  const [role, setRole] = useState(null);
  const [sector, setSector] = useState(null);
  const [confirm, setConfirm] = useState(null); // { type, row }

  const load = useCallback(async () => {
    try {
      const [r, s] = await Promise.all([
        api.get("/access/roles"),
        api.get("/access/sectors")
      ]);
      setRoles(r.data);
      setSectors(s.data);
    } catch (err) {
      toastError(err);
      setRoles(prev => prev || []);
    }
  }, []);

  useEffect(() => {
    load();
    Promise.all([
      api.get("/access/catalog"),
      api.get("/users/list"),
      api.get("/queue"),
      api.get("/crm/pipelines"),
      api.get("/whatsapp", { params: { session: 0 } })
    ])
      .then(([catalog, users, queues, pipelines, whatsapps]) => {
        setGroups(catalog.data.groups);
        setLists({
          userIds: users.data,
          queueIds: queues.data,
          pipelineIds: pipelines.data,
          whatsappIds: whatsapps.data
        });
      })
      .catch(toastError);
  }, [load]);

  // Na escolha de pessoas, mostra o perfil de cada uma.
  const options = useMemo(
    () => ({
      ...lists,
      userIds: lists.userIds.map(u => ({
        ...u,
        detail: roles?.find(r => r.id === u.roleId)?.name
      }))
    }),
    [lists, roles]
  );

  const names = (k, ids) =>
    lists[k]
      .filter(o => ids.includes(o.id))
      .map(o => o.name)
      .join(", ");

  const remove = async () => {
    const { type, row } = confirm;
    setConfirm(null);
    try {
      await api.delete(`/access/${type}/${row.id}`);
      toast.success(t(`${type}.deleted`));
      load();
    } catch (err) {
      toastError(err);
    }
  };

  const actions = (type, row, edit) => (
    <div style={{ whiteSpace: "nowrap" }}>
      <Tooltip title={t("editAction")}>
        <IconButton
          size="small"
          onClick={edit}
          aria-label={`${t("editAction")} ${row.name}`}
          data-testid={`edit-${type}-${row.key || row.id}`}
        >
          <EditIcon />
        </IconButton>
      </Tooltip>
      {!row.key && (
        <Tooltip title={t("deleteAction")}>
          <IconButton
            size="small"
            onClick={() => setConfirm({ type, row })}
            aria-label={`${t("deleteAction")} ${row.name}`}
            data-testid={`delete-${type}-${row.id}`}
          >
            <DeleteOutlineIcon />
          </IconButton>
        </Tooltip>
      )}
    </div>
  );

  const roleRow = r => (
    <div
      key={r.id}
      className={classes.row}
      data-testid={`role-${r.key || r.id}`}
    >
      <div className={classes.rowMain}>
        <Typography component="div" className={classes.name}>
          {r.name}
          <Chip size="small" label={t(`scopes.${r.scope}.short`)} />
        </Typography>
        <Typography
          variant="body2"
          color="textSecondary"
          className={classes.meta}
        >
          {t("roles.users", { n: r.users })}
        </Typography>
        <Typography variant="body2" className={classes.link}>
          {r.key === "admin"
            ? t("roles.adminAll")
            : r.permissions.length
              ? r.permissions
                  .map(p => t(`permissions.${p.replace(".", "_")}`))
                  .join(" · ")
              : t("roles.noPermissions")}
        </Typography>
      </div>
      {r.key !== "admin" && actions("roles", r, () => setRole(r))}
    </div>
  );

  const sectorRow = s => (
    <div key={s.id} className={classes.row} data-testid={`sector-${s.id}`}>
      <div className={classes.rowMain}>
        <Typography component="div" className={classes.name}>
          {s.name}
        </Typography>
        {LINKS.map(k => (
          <Typography key={k} variant="body2" className={classes.link}>
            <b style={{ fontWeight: 600 }}>{t(`sectors.links.${k}`)}:</b>{" "}
            {names(k, s[k]) || "—"}
          </Typography>
        ))}
      </div>
      {actions("sectors", s, () => setSector(s))}
    </div>
  );

  return (
    <MainContainer>
      <ConfirmationModal
        title={confirm ? t("confirmDelete", { name: confirm.row.name }) : ""}
        open={!!confirm}
        onClose={() => setConfirm(null)}
        onConfirm={remove}
      >
        {confirm ? t(`${confirm.type}.deleteHint`) : ""}
      </ConfirmationModal>
      <RoleDialog
        role={role}
        groups={groups}
        onClose={() => setRole(null)}
        onSaved={() => {
          setRole(null);
          load();
        }}
      />
      <SectorDialog
        sector={sector}
        options={options}
        onClose={() => setSector(null)}
        onSaved={() => {
          setSector(null);
          load();
        }}
      />

      <MainHeader>
        <Title>{t("title")}</Title>
        <MainHeaderButtonsWrapper>
          <Button
            variant="contained"
            color="primary"
            startIcon={<AddIcon />}
            onClick={() => (tab === "roles" ? setRole({}) : setSector({}))}
            data-testid="access-new"
          >
            {t(tab === "roles" ? "roles.new" : "sectors.new")}
          </Button>
        </MainHeaderButtonsWrapper>
      </MainHeader>
      <Tabs
        value={tab}
        onChange={(_e, v) => setTab(v)}
        indicatorColor="primary"
        textColor="primary"
      >
        <Tab value="roles" label={t("roles.tab")} data-testid="tab-roles" />
        <Tab
          value="sectors"
          label={t("sectors.tab")}
          data-testid="tab-sectors"
        />
      </Tabs>
      <Paper variant="outlined" className={classes.paper}>
        <Typography
          variant="body2"
          color="textSecondary"
          className={classes.hint}
        >
          {t(`${tab}.hint`)}
        </Typography>
        {roles === null && <CircularProgress size={24} />}
        {roles && tab === "roles" && roles.map(roleRow)}
        {roles && tab === "sectors" && sectors.map(sectorRow)}
        {roles && tab === "sectors" && !sectors.length && (
          <Typography color="textSecondary" className={classes.empty}>
            {t("sectors.empty")}
          </Typography>
        )}
      </Paper>
    </MainContainer>
  );
};

export default AccessControl;
