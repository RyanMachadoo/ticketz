import React, {
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState
} from "react";
import { toast } from "react-toastify";
import { makeStyles } from "@material-ui/core/styles";
import {
  Box,
  Button,
  Chip,
  IconButton,
  MenuItem,
  Paper,
  Select,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Tooltip,
  Typography
} from "@material-ui/core";
import {
  DeleteOutline,
  Edit,
  PlayArrow,
  Pause,
  BarChart,
  Settings
} from "@material-ui/icons";

import MainContainer from "../../components/MainContainer";
import MainHeader from "../../components/MainHeader";
import MainHeaderButtonsWrapper from "../../components/MainHeaderButtonsWrapper";
import Title from "../../components/Title";
import TableRowSkeleton from "../../components/TableRowSkeleton";
import ConfirmationModal from "../../components/ConfirmationModal";
import ContentModal from "../../components/Contents/ContentModal";
import ContentSettingsDialog from "../../components/Contents/ContentSettingsDialog";
import ContentDeliveriesDialog from "../../components/Contents/ContentDeliveriesDialog";
import api from "../../services/api";
import toastError from "../../errors/toastError";
import { i18n } from "../../translate/i18n";
import { AuthContext } from "../../context/Auth/AuthContext";
import { can } from "../../helpers/access";

const useStyles = makeStyles(theme => ({
  mainPaper: {
    flex: 1,
    padding: theme.spacing(2),
    overflowY: "auto",
    ...theme.scrollbarStyles
  }
}));

// React já escapa o texto; sem escape do i18next (datas com "/" viravam &#x2F;)
const t = (k, o) =>
  i18n.t(`contents.${k}`, { ...o, interpolation: { escapeValue: false } });
const fmt = v =>
  v
    ? new Date(v).toLocaleString("pt-BR", {
        dateStyle: "short",
        timeStyle: "short",
        timeZone: "America/Sao_Paulo"
      })
    : "–";
const STATUS_COLORS = {
  draft: "#757575",
  active: "#2E7D32",
  paused: "#EF6C00",
  finished: "#455A64"
};
const safe = p => p.then(r => r.data).catch(() => []);

export const scheduleText = s => {
  if (!s || !s.mode) return "–";
  const date = s.date ? s.date.split("-").reverse().join("/") : "";
  if (s.mode === "once") return t("scheduleOnce", { date, time: s.time });
  const end = s.endDate
    ? ` ${t("until", { date: s.endDate.split("-").reverse().join("/") })}`
    : "";
  if (s.mode === "weekly") {
    const days = (s.weekdays || [])
      .map(d => i18n.t(`flows.days.${d}`).slice(0, 3))
      .join(", ");
    return `${t("scheduleWeekly", { days, time: s.time })}${end}`;
  }
  return `${t("scheduleMonthly", { day: s.dayOfMonth, time: s.time })}${end}`;
};

export const audienceText = (a, lists) => {
  if (!a) return "–";
  const parts = [];
  if (a.all) parts.push(t("audienceAll"));
  const tagName = id =>
    (lists.tags || []).find(x => x.id === id)?.name || `#${id}`;
  if (a.tagIds?.length)
    parts.push(`${t("audienceTags")}: ${a.tagIds.map(tagName).join(", ")}`);
  if (a.deal) {
    const p = (lists.pipelines || []).find(x => x.id === a.deal.pipelineId);
    parts.push(`${t("audienceDeal")}: ${p?.name || `#${a.deal.pipelineId}`}`);
  }
  if (a.record) parts.push(`${t("audienceRecord")}: ${a.record.kind}`);
  if (a.excludeTagIds?.length)
    parts.push(
      `${t("audienceExcept")} ${a.excludeTagIds.map(tagName).join(", ")}`
    );
  return parts.join(" · ") || "–";
};

/**
 * Conteúdos recorrentes (CRM fase 5): campanhas agendadas por categoria, com
 * opt-out por categoria, limite de frequência e números de entrega/leitura.
 */
const Contents = () => {
  const classes = useStyles();
  const { user } = useContext(AuthContext);
  const isAdmin = can(user, "contents.manage");
  const [contents, setContents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lists, setLists] = useState({});
  const [filter, setFilter] = useState("all");
  const [modal, setModal] = useState(null); // {id?}
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [details, setDetails] = useState(null);
  const [confirm, setConfirm] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/contents");
      setContents(data);
    } catch (err) {
      toastError(err);
    }
    setLoading(false);
  }, []);

  const loadLists = useCallback(async () => {
    const [categories, pipelines, tags, whatsapps, sources] = await Promise.all(
      [
        safe(api.get("/content-categories")),
        safe(api.get("/crm/pipelines")),
        safe(api.get("/tags/list")),
        safe(api.get("/whatsapp", { params: { session: 0 } })),
        isAdmin ? safe(api.get("/crm/sources")) : []
      ]
    );
    setLists({
      categories: Array.isArray(categories) ? categories : [],
      pipelines: Array.isArray(pipelines) ? pipelines : [],
      tags: Array.isArray(tags) ? tags : [],
      whatsapps: Array.isArray(whatsapps) ? whatsapps : [],
      sources: Array.isArray(sources) ? sources : []
    });
  }, [isAdmin]);

  useEffect(() => {
    load();
    loadLists();
  }, [load, loadLists]);

  // atualiza os números enquanto há envios na fila
  useEffect(() => {
    const busy = contents.some(c => c.status === "active" || c.stats?.queued);
    if (!busy) return undefined;
    const timer = setInterval(load, 30000);
    return () => clearInterval(timer);
  }, [contents, load]);

  const shown = useMemo(
    () =>
      contents.filter(
        c =>
          filter === "all" ||
          String(c.categoryId) === filter ||
          c.status === filter
      ),
    [contents, filter]
  );

  const setStatus = async (c, status) => {
    try {
      await api.post(`/contents/${c.id}/status`, { status });
      toast.success(
        status === "active" ? t("toasts.activated") : t("toasts.paused")
      );
      load();
    } catch (err) {
      toastError(err);
    }
  };

  const remove = async () => {
    const c = confirm;
    setConfirm(null);
    try {
      await api.delete(`/contents/${c.id}`);
      toast.success(t("toasts.deleted"));
      load();
    } catch (err) {
      toastError(err);
    }
  };

  return (
    <MainContainer>
      <ConfirmationModal
        title={confirm?.name || ""}
        open={!!confirm}
        onClose={() => setConfirm(null)}
        onConfirm={remove}
      >
        {t("confirmDelete")}
      </ConfirmationModal>
      <ContentModal
        open={!!modal}
        contentId={modal?.id}
        lists={lists}
        onClose={() => setModal(null)}
        onSaved={() => {
          setModal(null);
          load();
        }}
      />
      <ContentSettingsDialog
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        onSaved={() => {
          setSettingsOpen(false);
          loadLists();
          load();
        }}
      />
      <ContentDeliveriesDialog
        content={details}
        onClose={() => setDetails(null)}
      />

      <MainHeader>
        <Title>{t("title")}</Title>
        <MainHeaderButtonsWrapper>
          <Select
            value={filter}
            onChange={e => setFilter(e.target.value)}
            variant="outlined"
            margin="dense"
            style={{ minWidth: 200 }}
          >
            <MenuItem value="all">{t("filterAll")}</MenuItem>
            {["active", "draft", "paused", "finished"].map(s => (
              <MenuItem key={s} value={s}>
                {t(`status.${s}`)}
              </MenuItem>
            ))}
            {(lists.categories || []).map(c => (
              <MenuItem key={c.id} value={String(c.id)}>
                {c.name}
              </MenuItem>
            ))}
          </Select>
          {isAdmin && (
            <>
              <Button
                variant="outlined"
                color="primary"
                startIcon={<Settings />}
                onClick={() => setSettingsOpen(true)}
              >
                {t("buttons.settings")}
              </Button>
              <Button
                variant="contained"
                color="primary"
                onClick={() => setModal({})}
                data-testid="new-content"
              >
                {t("buttons.new")}
              </Button>
            </>
          )}
        </MainHeaderButtonsWrapper>
      </MainHeader>
      <Paper className={classes.mainPaper} variant="outlined">
        <Typography
          variant="body2"
          color="textSecondary"
          style={{ marginBottom: 8 }}
        >
          {t("intro")}
        </Typography>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>{t("columns.name")}</TableCell>
              <TableCell>{t("columns.channel")}</TableCell>
              <TableCell>{t("columns.audience")}</TableCell>
              <TableCell>{t("columns.schedule")}</TableCell>
              <TableCell>{t("columns.nextRun")}</TableCell>
              <TableCell align="center">{t("columns.status")}</TableCell>
              <TableCell align="right">{t("columns.results")}</TableCell>
              <TableCell align="right">{t("columns.actions")}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {shown.map(c => {
              const s = c.stats || {};
              return (
                <TableRow key={c.id} data-testid={`content-row-${c.id}`}>
                  <TableCell>
                    <Typography variant="body2" style={{ fontWeight: 500 }}>
                      {c.name}
                    </Typography>
                    <Typography variant="caption" color="textSecondary">
                      {c.category?.name}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">
                      {t(`channel.${c.channel}`)}
                    </Typography>
                    <Typography variant="caption" color="textSecondary">
                      {c.whatsapp?.name || "–"}
                      {c.channel === "official" && c.templateName
                        ? ` · ${c.templateName}`
                        : ""}
                    </Typography>
                  </TableCell>
                  <TableCell style={{ maxWidth: 240 }}>
                    <Typography variant="caption">
                      {audienceText(c.audience, lists)}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="caption">
                      {scheduleText(c.schedule)}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="caption">
                      {c.status === "active" ? fmt(c.nextRunAt) : "–"}
                    </Typography>
                  </TableCell>
                  <TableCell align="center">
                    <Chip
                      size="small"
                      label={t(`status.${c.status}`)}
                      style={{
                        background: STATUS_COLORS[c.status],
                        color: "#fff"
                      }}
                    />
                  </TableCell>
                  <TableCell align="right">
                    <Tooltip title={t("resultsTooltip", { ...s })}>
                      <Box
                        style={{ cursor: "pointer" }}
                        onClick={() => setDetails(c)}
                      >
                        <Typography variant="body2">
                          {t("resultsLine", {
                            sent: s.sent || 0,
                            read: s.read || 0
                          })}
                        </Typography>
                        <Typography variant="caption" color="textSecondary">
                          {s.queued ? `${t("queued", { n: s.queued })} · ` : ""}
                          {t("optOutsLine", { n: s.optOuts || 0 })}
                        </Typography>
                      </Box>
                    </Tooltip>
                  </TableCell>
                  <TableCell align="right" style={{ whiteSpace: "nowrap" }}>
                    <Tooltip title={t("buttons.details")}>
                      <IconButton size="small" onClick={() => setDetails(c)}>
                        <BarChart fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    {isAdmin && (
                      <>
                        {(c.status === "draft" || c.status === "paused") && (
                          <Tooltip title={t("buttons.activate")}>
                            <IconButton
                              size="small"
                              onClick={() => setStatus(c, "active")}
                              data-testid={`activate-${c.id}`}
                            >
                              <PlayArrow
                                fontSize="small"
                                style={{ color: "#2E7D32" }}
                              />
                            </IconButton>
                          </Tooltip>
                        )}
                        {c.status === "active" && (
                          <Tooltip title={t("buttons.pause")}>
                            <IconButton
                              size="small"
                              onClick={() => setStatus(c, "paused")}
                              data-testid={`pause-${c.id}`}
                            >
                              <Pause
                                fontSize="small"
                                style={{ color: "#EF6C00" }}
                              />
                            </IconButton>
                          </Tooltip>
                        )}
                        {c.status !== "finished" && (
                          <Tooltip title={t("buttons.edit")}>
                            <IconButton
                              size="small"
                              onClick={() => setModal({ id: c.id })}
                            >
                              <Edit fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        )}
                        {c.status !== "active" && (
                          <Tooltip title={t("buttons.delete")}>
                            <IconButton
                              size="small"
                              onClick={() => setConfirm(c)}
                            >
                              <DeleteOutline fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        )}
                      </>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
            {loading && <TableRowSkeleton columns={8} />}
            {!loading && !shown.length && (
              <TableRow>
                <TableCell colSpan={8}>
                  <Typography variant="body2" color="textSecondary">
                    {t("empty")}
                  </Typography>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Paper>
    </MainContainer>
  );
};

export default Contents;
