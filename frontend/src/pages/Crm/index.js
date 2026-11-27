import React, {
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState
} from "react";
import { toast } from "react-toastify";
import { makeStyles } from "@material-ui/core/styles";
import {
  Avatar,
  Box,
  Button,
  Chip,
  CircularProgress,
  FormControl,
  FormControlLabel,
  IconButton,
  InputAdornment,
  MenuItem,
  Paper,
  Select,
  Switch,
  TextField,
  Tooltip,
  Typography
} from "@material-ui/core";
import SearchIcon from "@material-ui/icons/Search";
import SettingsIcon from "@material-ui/icons/Settings";
import AddIcon from "@material-ui/icons/Add";

import Container from "@material-ui/core/Container";
import whatsBackground from "../../assets/wa-background.png";
import whatsBackgroundDark from "../../assets/wa-background-dark.png";
import MainHeader from "../../components/MainHeader";
import MainHeaderButtonsWrapper from "../../components/MainHeaderButtonsWrapper";
import Title from "../../components/Title";
import api from "../../services/api";
import toastError from "../../errors/toastError";
import { i18n } from "../../translate/i18n";
import { AuthContext } from "../../context/Auth/AuthContext";
import { SocketContext } from "../../context/Socket/SocketContext";
import DealModal from "../../components/Crm/DealModal";
import PipelineSettingsModal from "../../components/Crm/PipelineSettingsModal";
import LostReasonDialog from "../../components/Crm/LostReasonDialog";
import {
  daysSince,
  formatCurrency,
  safeStorage,
  sourceLabel
} from "../../components/Crm/utils";
import { getInitials } from "../../helpers/getInitials";
import { generateColor } from "../../helpers/colorGenerator";

const STORAGE_KEY = "crm:pipelineId";

const useStyles = makeStyles(theme => ({
  // Igual ao MainContainer, mas usando a largura toda (o quadro precisa).
  page: {
    flex: 1,
    padding: theme.spacing(2),
    height: `calc(100% - 48px)`,
    backgroundImage:
      theme.mode === "light"
        ? `url(${whatsBackground})`
        : `url(${whatsBackgroundDark})`,
    backgroundPosition: "center",
    backgroundSize: "cover",
    backgroundRepeat: "no-repeat"
  },
  pageContent: {
    height: "100%",
    overflowY: "hidden",
    display: "flex",
    flexDirection: "column"
  },
  board: {
    flex: 1,
    display: "flex",
    gap: 12,
    overflowX: "auto",
    overflowY: "hidden",
    padding: "4px 2px 12px",
    ...theme.scrollbarStyles
  },
  column: {
    minWidth: 280,
    width: 280,
    display: "flex",
    flexDirection: "column",
    background: theme.palette.type === "dark" ? "#1e1e1e" : "#F4F6F8",
    borderRadius: 6,
    maxHeight: "100%"
  },
  columnOver: {
    outline: `2px dashed ${theme.palette.primary.main}`
  },
  columnHeader: {
    padding: "8px 10px",
    borderTopLeftRadius: 6,
    borderTopRightRadius: 6
  },
  columnBody: {
    flex: 1,
    overflowY: "auto",
    padding: 8,
    ...theme.scrollbarStyles
  },
  card: {
    padding: 10,
    marginBottom: 8,
    cursor: "grab",
    borderLeft: "4px solid transparent",
    "&:hover": { boxShadow: theme.shadows[3] }
  },
  cardDragging: { opacity: 0.4 },
  dropLine: {
    height: 3,
    background: theme.palette.primary.main,
    borderRadius: 2,
    margin: "0 0 8px"
  },
  filters: {
    display: "flex",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 8
  }
}));

const Crm = () => {
  const classes = useStyles();
  const { user } = useContext(AuthContext);
  const socketManager = useContext(SocketContext);
  const isAdmin = user?.profile === "admin";

  const [pipelines, setPipelines] = useState([]);
  const [pipelineId, setPipelineId] = useState(null);
  const [board, setBoard] = useState(null);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [onlyMine, setOnlyMine] = useState(false);
  const [closedDays, setClosedDays] = useState(30);
  const [dealModal, setDealModal] = useState({
    open: false,
    dealId: null,
    stageId: null
  });
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [drag, setDrag] = useState(null); // { dealId, fromStageId }
  const [over, setOver] = useState(null); // { stageId, index }
  const [pendingLost, setPendingLost] = useState(null); // { dealId, stageId, index }
  const reloadTimer = useRef(null);

  const loadPipelines = useCallback(async () => {
    try {
      const { data } = await api.get("/crm/pipelines");
      const list = Array.isArray(data) ? data : [];
      setPipelines(list);
      setPipelineId(prev => {
        if (prev && list.some(p => p.id === prev)) return prev;
        const stored = Number(safeStorage.get(STORAGE_KEY));
        if (stored && list.some(p => p.id === stored)) return stored;
        return list[0]?.id || null;
      });
    } catch (err) {
      toastError(err);
    }
  }, []);

  const loadBoard = useCallback(async () => {
    if (!pipelineId) return;
    setLoading(true);
    try {
      const { data } = await api.get(`/crm/pipelines/${pipelineId}/board`, {
        params: {
          search: search || undefined,
          userId: onlyMine ? user.id : undefined,
          closedDays
        }
      });
      setBoard(data);
    } catch (err) {
      toastError(err);
    }
    setLoading(false);
  }, [pipelineId, search, onlyMine, closedDays, user]);

  useEffect(() => {
    loadPipelines();
  }, [loadPipelines]);

  useEffect(() => {
    if (pipelineId) safeStorage.set(STORAGE_KEY, String(pipelineId));
  }, [pipelineId]);

  // Busca com pequeno atraso para não consultar a cada tecla.
  useEffect(() => {
    const t = setTimeout(loadBoard, search ? 400 : 0);
    return () => clearTimeout(t);
  }, [loadBoard, search]);

  // Tempo real: qualquer mudança de negócio recarrega o quadro (agrupado).
  useEffect(() => {
    if (!user?.companyId) return undefined;
    const socket = socketManager.GetSocket(user.companyId);
    const onDeal = () => {
      clearTimeout(reloadTimer.current);
      reloadTimer.current = setTimeout(loadBoard, 500);
    };
    socket.on("crmDeal", onDeal);
    return () => {
      clearTimeout(reloadTimer.current);
      socket.disconnect();
    };
  }, [user, socketManager, loadBoard]);

  const pipeline = pipelines.find(p => p.id === pipelineId);

  const doMove = async (dealId, stageId, index, lostReason) => {
    // Atualização otimista: tira o card da etapa de origem e põe no destino.
    setBoard(prev => {
      if (!prev) return prev;
      let moved = null;
      const stages = prev.stages.map(s => {
        const found = s.deals.find(d => d.id === dealId);
        if (found) moved = found;
        return { ...s, deals: s.deals.filter(d => d.id !== dealId) };
      });
      if (!moved) return prev;
      return {
        ...prev,
        stages: stages.map(s => {
          if (s.id !== stageId) return s;
          const deals = [...s.deals];
          deals.splice(Math.min(index, deals.length), 0, { ...moved, stageId });
          return { ...s, deals };
        })
      };
    });
    try {
      await api.put(`/crm/deals/${dealId}/move`, {
        stageId,
        index,
        lostReason
      });
    } catch (err) {
      toastError(err);
    }
    loadBoard();
  };

  const handleDrop = (stage, index) => {
    if (!drag) return;
    const { dealId, fromStageId } = drag;
    setDrag(null);
    setOver(null);
    if (stage.kind === "lost" && fromStageId !== stage.id) {
      setPendingLost({ dealId, stageId: stage.id, index });
      return;
    }
    doMove(dealId, stage.id, index, null);
  };

  // Índice de inserção a partir da posição do mouse sobre os cards da coluna.
  const indexFromPoint = (container, y, stage) => {
    if (!container) return stage.deals.length;
    const cards = Array.from(container.querySelectorAll("[data-deal-card]"));
    let index = cards.length;
    for (let i = 0; i < cards.length; i += 1) {
      const rect = cards[i].getBoundingClientRect();
      if (y < rect.top + rect.height / 2) {
        index = i;
        break;
      }
    }
    // Arrastando dentro da mesma etapa: desconta o próprio card.
    if (drag && drag.fromStageId === stage.id) {
      const from = stage.deals.findIndex(d => d.id === drag.dealId);
      if (from >= 0 && from < index) index -= 1;
    }
    return index;
  };

  const renderCard = (deal, stage) => {
    const days = daysSince(deal.stageEnteredAt || deal.createdAt);
    const fields = (pipeline?.customFields || [])
      .filter(f => deal.customFields && deal.customFields[f.key] !== undefined)
      .slice(0, 2);
    return (
      <Paper
        key={deal.id}
        data-deal-card
        draggable
        onDragStart={e => {
          e.dataTransfer.effectAllowed = "move";
          try {
            e.dataTransfer.setData("text/plain", String(deal.id));
          } catch (err) {
            // alguns navegadores exigem setData; ignoramos falhas
          }
          setDrag({ dealId: deal.id, fromStageId: stage.id });
        }}
        onDragEnd={() => {
          setDrag(null);
          setOver(null);
        }}
        onClick={() =>
          setDealModal({ open: true, dealId: deal.id, stageId: null })
        }
        className={`${classes.card} ${drag?.dealId === deal.id ? classes.cardDragging : ""}`}
        style={{ borderLeftColor: stage.color }}
      >
        <Typography
          variant="body2"
          style={{ fontWeight: 600 }}
          noWrap
          title={deal.title}
        >
          {deal.title}
        </Typography>
        <Typography
          variant="caption"
          color="textSecondary"
          display="block"
          noWrap
        >
          {deal.contact?.name} · {deal.contact?.number}
        </Typography>
        {fields.map(f => (
          <Typography key={f.key} variant="caption" display="block" noWrap>
            {f.label}: {String(deal.customFields[f.key])}
          </Typography>
        ))}
        <Box
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginTop: 6
          }}
        >
          <Typography variant="body2" style={{ fontWeight: 600 }}>
            {Number(deal.value) ? formatCurrency(deal.value) : ""}
          </Typography>
          <Box style={{ display: "flex", alignItems: "center", gap: 6 }}>
            {deal.status === "open" && (
              <Tooltip title={i18n.t("crm.board.daysInStage", { days })}>
                <Typography
                  variant="caption"
                  style={{
                    color:
                      days >= 7 ? "#C62828" : days >= 3 ? "#EF6C00" : undefined
                  }}
                >
                  {days}d
                </Typography>
              </Tooltip>
            )}
            {deal.user ? (
              <Tooltip title={deal.user.name}>
                <Avatar
                  style={{
                    width: 22,
                    height: 22,
                    fontSize: 10,
                    background: generateColor(String(deal.user.id)),
                    color: "#fff"
                  }}
                >
                  {getInitials(deal.user.name)}
                </Avatar>
              </Tooltip>
            ) : null}
          </Box>
        </Box>
        {deal.status === "lost" && deal.lostReason && (
          <Typography
            variant="caption"
            style={{ color: "#C62828" }}
            display="block"
            noWrap
          >
            {deal.lostReason}
          </Typography>
        )}
        {deal.source && deal.source !== "manual" && (
          <Chip
            size="small"
            label={sourceLabel(deal.source)}
            style={{ height: 18, fontSize: 10, marginTop: 4 }}
          />
        )}
      </Paper>
    );
  };

  return (
    <Container maxWidth={false} className={classes.page}>
      <div className={classes.pageContent}>
        <MainHeader>
          <Title>{i18n.t("crm.title")}</Title>
          <MainHeaderButtonsWrapper>
            <Box className={classes.filters}>
              <FormControl
                variant="outlined"
                size="small"
                style={{ minWidth: 180 }}
              >
                <Select
                  value={pipelineId || ""}
                  onChange={e => setPipelineId(e.target.value)}
                >
                  {pipelines.map(p => (
                    <MenuItem key={p.id} value={p.id}>
                      {p.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <TextField
                size="small"
                variant="outlined"
                placeholder={i18n.t("crm.board.search")}
                value={search}
                onChange={e => setSearch(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon fontSize="small" />
                    </InputAdornment>
                  )
                }}
              />
              <FormControl variant="outlined" size="small">
                <Select
                  value={closedDays}
                  onChange={e => setClosedDays(e.target.value)}
                >
                  {[7, 30, 90, 365].map(d => (
                    <MenuItem key={d} value={d}>
                      {i18n.t("crm.board.closedDays", { days: d })}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <FormControlLabel
                control={
                  <Switch
                    color="primary"
                    checked={onlyMine}
                    onChange={e => setOnlyMine(e.target.checked)}
                  />
                }
                label={i18n.t("crm.board.onlyMine")}
              />
              <Button
                variant="contained"
                color="primary"
                startIcon={<AddIcon />}
                onClick={() =>
                  setDealModal({ open: true, dealId: null, stageId: null })
                }
                disabled={!pipelineId}
              >
                {i18n.t("crm.board.newDeal")}
              </Button>
              {isAdmin && (
                <Tooltip title={i18n.t("crm.board.settings")}>
                  <IconButton onClick={() => setSettingsOpen(true)}>
                    <SettingsIcon />
                  </IconButton>
                </Tooltip>
              )}
            </Box>
          </MainHeaderButtonsWrapper>
        </MainHeader>

        {!board && loading && (
          <Box style={{ textAlign: "center", padding: 32 }}>
            <CircularProgress />
          </Box>
        )}

        {board && (
          <Box className={classes.board}>
            {board.stages.map(stage => (
              <div
                key={stage.id}
                className={`${classes.column} ${over?.stageId === stage.id ? classes.columnOver : ""}`}
                onDragOver={e => {
                  if (!drag) return;
                  e.preventDefault();
                  const body =
                    e.currentTarget.querySelector("[data-column-body]");
                  const index = indexFromPoint(body, e.clientY, stage);
                  if (
                    !over ||
                    over.stageId !== stage.id ||
                    over.index !== index
                  ) {
                    setOver({ stageId: stage.id, index });
                  }
                }}
                onDragLeave={e => {
                  if (!e.currentTarget.contains(e.relatedTarget)) setOver(null);
                }}
                onDrop={e => {
                  e.preventDefault();
                  handleDrop(
                    stage,
                    over?.stageId === stage.id ? over.index : stage.deals.length
                  );
                }}
              >
                <div
                  className={classes.columnHeader}
                  style={{ borderTop: `4px solid ${stage.color}` }}
                >
                  <Box
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center"
                    }}
                  >
                    <Typography variant="subtitle2" noWrap title={stage.name}>
                      {stage.name}
                    </Typography>
                    <Chip size="small" label={stage.count} />
                  </Box>
                  <Typography variant="caption" color="textSecondary">
                    {formatCurrency(stage.total)}
                    {stage.kind !== "open"
                      ? ` · ${i18n.t("crm.board.lastDays", { days: board.closedDays })}`
                      : ""}
                  </Typography>
                </div>
                <div className={classes.columnBody} data-column-body>
                  {stage.deals.map((deal, i) => (
                    <React.Fragment key={deal.id}>
                      {over?.stageId === stage.id &&
                        over.index === i &&
                        drag?.dealId !== deal.id && (
                          <div className={classes.dropLine} />
                        )}
                      {renderCard(deal, stage)}
                    </React.Fragment>
                  ))}
                  {over?.stageId === stage.id &&
                    over.index >= stage.deals.length && (
                      <div className={classes.dropLine} />
                    )}
                  {stage.deals.length === 0 && (
                    <Typography
                      variant="caption"
                      color="textSecondary"
                      display="block"
                      style={{ textAlign: "center", padding: 12 }}
                    >
                      {i18n.t("crm.board.emptyStage")}
                    </Typography>
                  )}
                  {stage.count > stage.deals.length && (
                    <Typography
                      variant="caption"
                      color="textSecondary"
                      display="block"
                      style={{ textAlign: "center" }}
                    >
                      {i18n.t("crm.board.more", {
                        count: stage.count - stage.deals.length
                      })}
                    </Typography>
                  )}
                </div>
              </div>
            ))}
          </Box>
        )}

        <DealModal
          open={dealModal.open}
          dealId={dealModal.dealId}
          initialValues={{ pipelineId, stageId: dealModal.stageId }}
          onClose={() =>
            setDealModal({ open: false, dealId: null, stageId: null })
          }
          onSaved={loadBoard}
        />
        {isAdmin && (
          <PipelineSettingsModal
            open={settingsOpen}
            onClose={() => setSettingsOpen(false)}
            onChanged={() => {
              loadPipelines();
              loadBoard();
            }}
          />
        )}
        <LostReasonDialog
          open={!!pendingLost}
          reasons={pipeline?.lostReasons}
          onCancel={() => {
            setPendingLost(null);
            toast.info(i18n.t("crm.lost.cancelled"));
          }}
          onConfirm={reason => {
            const p = pendingLost;
            setPendingLost(null);
            doMove(p.dealId, p.stageId, p.index, reason);
          }}
        />
      </div>
    </Container>
  );
};

export default Crm;
