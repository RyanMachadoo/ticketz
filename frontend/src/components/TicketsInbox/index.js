import React, {
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState
} from "react";
import { useHistory } from "react-router-dom";
import clsx from "clsx";

import { makeStyles, alpha, useTheme } from "@material-ui/core/styles";
import useMediaQuery from "@material-ui/core/useMediaQuery";
import Drawer from "@material-ui/core/Drawer";
import Paper from "@material-ui/core/Paper";
import InputBase from "@material-ui/core/InputBase";
import IconButton from "@material-ui/core/IconButton";
import Tooltip from "@material-ui/core/Tooltip";
import Chip from "@material-ui/core/Chip";
import Popover from "@material-ui/core/Popover";
import TextField from "@material-ui/core/TextField";
import Dialog from "@material-ui/core/Dialog";
import DialogTitle from "@material-ui/core/DialogTitle";
import DialogContent from "@material-ui/core/DialogContent";
import DialogActions from "@material-ui/core/DialogActions";
import Button from "@material-ui/core/Button";
import Autocomplete from "@material-ui/lab/Autocomplete";
import ToggleButton from "@material-ui/lab/ToggleButton";
import ToggleButtonGroup from "@material-ui/lab/ToggleButtonGroup";

import SearchIcon from "@material-ui/icons/Search";
import CloseIcon from "@material-ui/icons/Close";
import FolderOpenIcon from "@material-ui/icons/FolderOpen";
import MenuOpenIcon from "@material-ui/icons/MenuOpen";
import ViewAgendaIcon from "@material-ui/icons/ViewAgenda";
import ViewHeadlineIcon from "@material-ui/icons/ViewHeadline";
import BookmarkBorderIcon from "@material-ui/icons/BookmarkBorder";
import BookmarkIcon from "@material-ui/icons/Bookmark";
import AddCommentIcon from "@material-ui/icons/AddComment";
import PersonOutlineIcon from "@material-ui/icons/PersonOutline";
import HourglassEmptyIcon from "@material-ui/icons/HourglassEmpty";
import InboxIcon from "@material-ui/icons/Inbox";
import CheckCircleOutlineIcon from "@material-ui/icons/CheckCircleOutline";
import GroupIcon from "@material-ui/icons/Group";
import WhatsAppIcon from "@material-ui/icons/WhatsApp";
import ExpandMoreIcon from "@material-ui/icons/ExpandMore";
import ChevronRightIcon from "@material-ui/icons/ChevronRight";
import LocalOfferIcon from "@material-ui/icons/LocalOffer";
import SortIcon from "@material-ui/icons/Sort";

import NewTicketModal from "../NewTicketModal";
import TicketsFolderList from "./TicketsFolderList";
import { i18n } from "../../translate/i18n";
import { AuthContext } from "../../context/Auth/AuthContext";
import { seesTeam } from "../../helpers/access";
import { SocketContext } from "../../context/Socket/SocketContext";
import api from "../../services/api";
import toastError from "../../errors/toastError";
import { toast } from "react-toastify";

/**
 * Tela de conversas organizada em pastas (17/12/2026, validado com o Ryan):
 * coluna de pastas à esquerda (Minhas, Aguardando, Todas, Conexões, Filas,
 * Atendentes, Fechadas), barra de filtros (busca, etiquetas, só não lidas,
 * ordenar por maior espera), lista compacta e visões salvas na conta.
 */

const LS = {
  folder: "inboxFolder",
  compact: "inboxCompact",
  foldersOpen: "inboxFoldersOpen",
  sections: "inboxSections"
};

const readLS = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
};
const writeLS = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // sem armazenamento: segue só na memória
  }
};

const FOLDER_WIDTH = 224;

const useStyles = makeStyles(theme => ({
  root: {
    display: "flex",
    height: "100%",
    overflow: "hidden",
    maxWidth: "100%",
    transition: "width 200ms"
  },
  folders: {
    flex: `0 0 ${FOLDER_WIDTH}px`,
    width: FOLDER_WIDTH,
    borderRight: `1px solid ${theme.palette.divider}`,
    overflowY: "auto",
    padding: theme.spacing(1, 0.75),
    backgroundColor: alpha(theme.palette.text.primary, 0.015),
    ...theme.scrollbarStyles
  },
  // Celular: as pastas abrem num menu lateral, com alvos maiores para o dedo.
  foldersDrawer: {
    width: "min(300px, 86vw)",
    "& $folders": { flex: 1, width: "100%", borderRight: 0 },
    "& $folder": { padding: "11px 10px", fontSize: 15 }
  },
  section: {
    display: "flex",
    alignItems: "center",
    gap: 2,
    width: "100%",
    border: 0,
    background: "none",
    cursor: "pointer",
    padding: theme.spacing(1.5, 1, 0.5),
    color: theme.palette.text.secondary,
    fontSize: 11,
    fontWeight: 700,
    letterSpacing: 0.6,
    textTransform: "uppercase",
    "& svg": { fontSize: 16 }
  },
  folder: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    width: "100%",
    border: 0,
    background: "none",
    cursor: "pointer",
    textAlign: "left",
    padding: "6px 8px",
    borderRadius: 8,
    color: theme.palette.text.primary,
    fontSize: 13.5,
    transition: "background-color 120ms",
    "&:hover": { backgroundColor: theme.palette.action.hover },
    "& > svg": { fontSize: 18, color: theme.palette.text.secondary }
  },
  folderActive: {
    backgroundColor: alpha(theme.palette.primary.main, 0.12),
    color: theme.palette.primary.main,
    fontWeight: 600,
    "& > svg": { color: theme.palette.primary.main },
    "&:hover": { backgroundColor: alpha(theme.palette.primary.main, 0.16) }
  },
  folderLabel: {
    flex: 1,
    minWidth: 0,
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap"
  },
  folderDim: { opacity: 0.55 },
  dot: {
    width: 10,
    height: 10,
    borderRadius: "50%",
    flex: "none",
    margin: "0 4px"
  },
  counter: {
    fontSize: 12,
    color: theme.palette.text.secondary,
    whiteSpace: "nowrap",
    "& b": { color: theme.palette.success.main, fontWeight: 700 }
  },
  viewDelete: {
    padding: 2,
    marginRight: -4,
    opacity: 0,
    "$folder:hover &": { opacity: 1 },
    "@media (hover: none)": { opacity: 0.7 },
    "& svg": { fontSize: 14 }
  },
  emptyViews: {
    fontSize: 12,
    color: theme.palette.text.secondary,
    padding: "2px 10px 6px"
  },
  main: {
    flex: 1,
    minWidth: 0,
    display: "flex",
    flexDirection: "column",
    overflow: "hidden"
  },
  header: {
    display: "flex",
    alignItems: "center",
    gap: 4,
    padding: theme.spacing(1, 1, 0.5, 1)
  },
  title: {
    flex: 1,
    minWidth: 0,
    fontWeight: 650,
    fontSize: 15,
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
    "& small": {
      fontWeight: 400,
      fontSize: 12,
      color: theme.palette.text.secondary,
      marginLeft: 6
    }
  },
  searchBox: {
    display: "flex",
    alignItems: "center",
    margin: theme.spacing(0.5, 1.25),
    padding: "2px 8px",
    borderRadius: 10,
    backgroundColor: theme.palette.action.hover,
    border: `1px solid ${theme.palette.divider}`,
    "&:focus-within": {
      borderColor: theme.palette.primary.main,
      boxShadow: `0 0 0 3px ${theme.palette.primarySoft}`
    },
    "& > svg": { color: theme.palette.text.secondary, fontSize: 20 }
  },
  searchInput: { flex: 1, marginLeft: 6, fontSize: 14 },
  filters: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 6,
    padding: theme.spacing(0.5, 1.25, 1),
    borderBottom: `1px solid ${theme.palette.divider}`
  },
  segment: {
    "& .MuiToggleButton-root": {
      padding: "2px 10px",
      fontSize: 12,
      textTransform: "none",
      lineHeight: 1.6
    }
  },
  tagsPopover: { padding: theme.spacing(1.5), width: 320 },
  clear: {
    fontSize: 12,
    textTransform: "none",
    padding: "0 6px",
    minWidth: 0
  }
}));

const Counter = ({ c, classes }) => {
  if (!c || !c.total) return null;
  return (
    <span className={classes.counter} data-testid="folder-count">
      {c.total}
      {c.unread > 0 && (
        <>
          {" · "}
          <b>{c.unread}</b>
        </>
      )}
    </span>
  );
};

const sameFolder = (a, b) =>
  a && b && a.type === b.type && String(a.id ?? "") === String(b.id ?? "");

const TicketsInbox = () => {
  const classes = useStyles();
  const history = useHistory();
  const { user } = useContext(AuthContext);
  const socketManager = useContext(SocketContext);

  const [meta, setMeta] = useState(null);
  const [folder, setFolder] = useState(() =>
    readLS(LS.folder, { type: "mine", id: null })
  );
  const [statusSeg, setStatusSeg] = useState("all");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [tags, setTags] = useState([]);
  const [tagOptions, setTagOptions] = useState([]);
  const [tagsAnchor, setTagsAnchor] = useState(null);
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [sortMode, setSortMode] = useState("recent");
  const [compact, setCompact] = useState(() => readLS(LS.compact, false));
  const [foldersOpen, setFoldersOpen] = useState(() =>
    readLS(LS.foldersOpen, true)
  );
  const [sections, setSections] = useState(() => readLS(LS.sections, {}));
  const [views, setViews] = useState([]);
  const [saveOpen, setSaveOpen] = useState(false);
  const [viewName, setViewName] = useState("");
  const [newTicketOpen, setNewTicketOpen] = useState(false);
  const [listCount, setListCount] = useState(0);

  // Celular/tablet: a lista ocupa a tela e as pastas viram menu.
  const theme = useTheme();
  const single = useMediaQuery(theme.breakpoints.down("sm"), { noSsr: true });
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Gerente e admin acompanham o setor/empresa; os demais, só o que é deles.
  const isLeader = seesTeam(user);

  // ---------------- dados das pastas ----------------
  const loadFolders = useCallback(async () => {
    try {
      const { data } = await api.get("/ticket-folders");
      setMeta(data);
    } catch (err) {
      toastError(err);
    }
  }, []);

  useEffect(() => {
    loadFolders();
    const it = setInterval(loadFolders, 60000);
    return () => clearInterval(it);
  }, [loadFolders]);

  // Recalcula os contadores quando chegam mensagens/mudanças (agrupado).
  useEffect(() => {
    const companyId = localStorage.getItem("companyId");
    const socket = socketManager.GetSocket(companyId);
    let timer = null;
    const schedule = () => {
      clearTimeout(timer);
      timer = setTimeout(loadFolders, 1500);
    };
    socket.on(`company-${companyId}-ticket`, schedule);
    socket.on(`company-${companyId}-appMessage`, schedule);
    return () => {
      clearTimeout(timer);
      socket.disconnect();
    };
  }, [socketManager, loadFolders]);

  useEffect(() => {
    api
      .get("/tags/list")
      .then(({ data }) => setTagOptions(Array.isArray(data) ? data : []))
      .catch(() => setTagOptions([]));
    api
      .get("/ticket-views")
      .then(({ data }) => setViews(Array.isArray(data) ? data : []))
      .catch(toastError);
  }, []);

  // Pasta salva que não existe mais (conexão/fila apagada) volta para "Minhas".
  useEffect(() => {
    if (!meta) return;
    const exists =
      (folder.type === "connection" &&
        meta.connections.some(c => c.id === folder.id)) ||
      (folder.type === "queue" &&
        (folder.id === "none" || meta.queues.some(q => q.id === folder.id))) ||
      (folder.type === "user" &&
        isLeader &&
        meta.users.some(u => u.id === folder.id)) ||
      (folder.type === "groups" && meta.groupsEnabled) ||
      ["mine", "pending", "all", "closed"].includes(folder.type);
    if (!exists) setFolder({ type: "mine", id: null });
  }, [meta, folder, isLeader]);

  useEffect(() => writeLS(LS.folder, folder), [folder]);
  useEffect(() => writeLS(LS.compact, compact), [compact]);
  useEffect(() => writeLS(LS.foldersOpen, foldersOpen), [foldersOpen]);
  useEffect(() => writeLS(LS.sections, sections), [sections]);

  // busca com atraso (digitação)
  const searchTimer = useRef(null);
  const onSearchChange = e => {
    const value = e.target.value;
    setSearchInput(value);
    clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(() => setSearch(value.trim()), 500);
  };
  const clearSearch = () => {
    clearTimeout(searchTimer.current);
    setSearchInput("");
    setSearch("");
  };

  const selectFolder = f => {
    setFolder(f);
    setStatusSeg("all");
    clearSearch();
    setDrawerOpen(false);
  };

  // ---------------- filtro da lista ----------------
  const hasStatusSeg = ["connection", "queue", "user"].includes(folder.type);

  const filter = useMemo(() => {
    const base = {
      queueIds: isLeader ? [] : meta?.myQueueIds || user.queues.map(q => q.id),
      allQueues: isLeader,
      splitGroups: !!meta?.splitGroups,
      tags,
      unreadOnly
    };
    const seg =
      statusSeg === "open" || statusSeg === "pending"
        ? { status: statusSeg }
        : { notClosed: true };
    switch (folder.type) {
      case "pending":
        return { ...base, status: "pending" };
      case "all":
        return { ...base, notClosed: true };
      case "closed":
        return { ...base, status: "closed" };
      case "groups":
        return { ...base, groups: true, notClosed: true };
      case "connection":
        return { ...base, ...seg, whatsappIds: [folder.id] };
      case "queue":
        return folder.id === "none"
          ? { ...base, ...seg, noQueue: true }
          : { ...base, ...seg, filterQueueIds: [folder.id] };
      case "user":
        return { ...base, ...seg, userIds: [folder.id] };
      case "mine":
      default:
        return { ...base, status: "open", userIds: [user.id] };
    }
  }, [folder, statusSeg, tags, unreadOnly, isLeader, meta, user]);

  // ---------------- textos ----------------
  const folderTitle = () => {
    if (search) return i18n.t("inbox.searchResults");
    const t = folder.type;
    if (t === "connection") {
      const c = meta?.connections.find(x => x.id === folder.id);
      return `${i18n.t("inbox.folderTitle.connection")} · ${c?.name || ""}`;
    }
    if (t === "queue") {
      const q =
        folder.id === "none"
          ? { name: i18n.t("inbox.folders.noQueue") }
          : meta?.queues.find(x => x.id === folder.id);
      return `${i18n.t("inbox.folderTitle.queue")} · ${q?.name || ""}`;
    }
    if (t === "user") {
      const u = meta?.users.find(x => x.id === folder.id);
      return `${i18n.t("inbox.folderTitle.user")} · ${u?.name || ""}`;
    }
    return i18n.t(`inbox.folders.${t}`);
  };

  // ---------------- visões salvas ----------------
  const currentView = () => ({
    folder: { type: folder.type, id: folder.id ?? null },
    status: hasStatusSeg ? statusSeg : "all",
    tags,
    unreadOnly,
    sort: sortMode
  });

  const isActiveView = v =>
    !search &&
    sameFolder(v.folder, folder) &&
    (hasStatusSeg ? v.status === statusSeg : true) &&
    JSON.stringify([...(v.tags || [])].sort()) ===
      JSON.stringify([...tags].sort()) &&
    !!v.unreadOnly === unreadOnly &&
    (v.sort || "recent") === sortMode;

  const applyView = v => {
    clearSearch();
    setDrawerOpen(false);
    setFolder({ type: v.folder.type, id: v.folder.id ?? null });
    setStatusSeg(v.status || "all");
    setTags(v.tags || []);
    setUnreadOnly(!!v.unreadOnly);
    setSortMode(v.sort || "recent");
  };

  const persistViews = async next => {
    try {
      const { data } = await api.put("/ticket-views", { views: next });
      setViews(data);
      return true;
    } catch (err) {
      toastError(err);
      return false;
    }
  };

  const saveView = async () => {
    const name = viewName.trim();
    if (!name) return;
    const ok = await persistViews([
      ...views,
      { id: `v${Date.now()}`, name, ...currentView() }
    ]);
    if (ok) {
      toast.success(i18n.t("inbox.viewSaved"));
      setSaveOpen(false);
      setViewName("");
    }
  };

  const deleteView = (e, v) => {
    e.stopPropagation();
    persistViews(views.filter(x => x.id !== v.id));
  };

  const toggleSection = key =>
    setSections(prev => ({ ...prev, [key]: !prev[key] }));

  const filtersActive = tags.length > 0 || unreadOnly || sortMode !== "recent";
  const clearFilters = () => {
    setTags([]);
    setUnreadOnly(false);
    setSortMode("recent");
  };

  const onAccepted = () => {
    if (folder.type === "pending") selectFolder({ type: "mine", id: null });
  };

  // ---------------- render ----------------
  const counts = meta?.counts;

  const folderButton = ({ f, icon, color, label, count, testid, dim }) => {
    const active = !search && sameFolder(f, folder);
    return (
      <button
        key={testid}
        type="button"
        className={clsx(classes.folder, {
          [classes.folderActive]: active,
          [classes.folderDim]: dim && !active
        })}
        onClick={() => selectFolder(f)}
        data-testid={testid}
        data-active={active ? "true" : "false"}
      >
        {color ? (
          <span className={classes.dot} style={{ backgroundColor: color }} />
        ) : (
          icon
        )}
        <span className={classes.folderLabel} title={label}>
          {label}
        </span>
        <Counter c={count} classes={classes} />
      </button>
    );
  };

  const section = (id, label, children) => (
    <React.Fragment key={`section-${id}`}>
      <button
        type="button"
        className={classes.section}
        onClick={() => toggleSection(id)}
        data-testid={`inbox-section-${id}`}
      >
        {sections[id] ? <ChevronRightIcon /> : <ExpandMoreIcon />}
        {label}
      </button>
      {!sections[id] && children}
    </React.Fragment>
  );

  const queueNone = counts?.byQueue?.none;

  const toggleLabel = i18n.t(
    single || !foldersOpen ? "inbox.showFolders" : "inbox.hideFolders"
  );

  const foldersNav = (
    <nav className={classes.folders} data-testid="inbox-folders">
      {folderButton({
        f: { type: "mine", id: null },
        icon: <PersonOutlineIcon />,
        label: i18n.t("inbox.folders.mine"),
        count: counts?.mine,
        testid: "folder-mine"
      })}
      {folderButton({
        f: { type: "pending", id: null },
        icon: <HourglassEmptyIcon />,
        label: i18n.t("inbox.folders.pending"),
        count: counts?.pending,
        testid: "folder-pending"
      })}
      {folderButton({
        f: { type: "all", id: null },
        icon: <InboxIcon />,
        label: i18n.t("inbox.folders.all"),
        count: counts?.all,
        testid: "folder-all"
      })}
      {meta?.groupsEnabled &&
        folderButton({
          f: { type: "groups", id: null },
          icon: <GroupIcon />,
          label: i18n.t("inbox.folders.groups"),
          count: counts?.groups,
          testid: "folder-groups"
        })}
      {folderButton({
        f: { type: "closed", id: null },
        icon: <CheckCircleOutlineIcon />,
        label: i18n.t("inbox.folders.closed"),
        testid: "folder-closed"
      })}

      {section(
        "views",
        i18n.t("inbox.folders.views"),
        <>
          {views.length === 0 && (
            <div className={classes.emptyViews}>{i18n.t("inbox.noViews")}</div>
          )}
          {views.map(v => {
            const active = isActiveView(v);
            return (
              <div
                key={v.id}
                role="button"
                tabIndex={0}
                className={clsx(classes.folder, {
                  [classes.folderActive]: active
                })}
                onClick={() => applyView(v)}
                data-testid={`view-${v.id}`}
                data-active={active ? "true" : "false"}
              >
                <BookmarkIcon />
                <span className={classes.folderLabel} title={v.name}>
                  {v.name}
                </span>
                <Tooltip title={i18n.t("inbox.deleteView")}>
                  <IconButton
                    size="small"
                    className={classes.viewDelete}
                    onClick={e => deleteView(e, v)}
                    data-testid={`view-delete-${v.id}`}
                  >
                    <CloseIcon />
                  </IconButton>
                </Tooltip>
              </div>
            );
          })}
        </>
      )}

      {meta?.connections?.length > 0 &&
        section(
          "connections",
          i18n.t("inbox.folders.connections"),
          meta.connections.map(c =>
            folderButton({
              f: { type: "connection", id: c.id },
              icon: <WhatsAppIcon />,
              label: c.name,
              count: counts?.byConnection?.[c.id],
              dim: !counts?.byConnection?.[c.id],
              testid: `folder-connection-${c.id}`
            })
          )
        )}

      {(meta?.queues?.length > 0 || queueNone?.total > 0) &&
        section("queues", i18n.t("inbox.folders.queues"), [
          ...meta.queues.map(q =>
            folderButton({
              f: { type: "queue", id: q.id },
              color: q.color || "#7C7C7C",
              label: q.name,
              count: counts?.byQueue?.[q.id],
              dim: !counts?.byQueue?.[q.id],
              testid: `folder-queue-${q.id}`
            })
          ),
          (isLeader || queueNone?.total > 0) &&
            folderButton({
              f: { type: "queue", id: "none" },
              color: "#BDBDBD",
              label: i18n.t("inbox.folders.noQueue"),
              count: queueNone,
              dim: !queueNone,
              testid: "folder-queue-none"
            })
        ])}

      {isLeader &&
        meta?.users?.length > 0 &&
        section(
          "users",
          i18n.t("inbox.folders.users"),
          meta.users.map(u =>
            folderButton({
              f: { type: "user", id: u.id },
              icon: <PersonOutlineIcon />,
              label: u.name,
              count: counts?.byUser?.[u.id],
              dim: !counts?.byUser?.[u.id],
              testid: `folder-user-${u.id}`
            })
          )
        )}
    </nav>
  );

  return (
    <Paper
      elevation={0}
      variant="outlined"
      className={classes.root}
      style={{ width: single ? "100%" : foldersOpen ? 760 : 520 }}
      data-testid="tickets-inbox"
    >
      <NewTicketModal
        modalOpen={newTicketOpen}
        onClose={ticket => {
          setNewTicketOpen(false);
          if (ticket?.uuid) history.push(`/tickets/${ticket.uuid}`);
        }}
      />

      {single ? (
        <Drawer
          open={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          classes={{ paper: classes.foldersDrawer }}
        >
          {foldersNav}
        </Drawer>
      ) : (
        foldersOpen && foldersNav
      )}

      <div className={classes.main}>
        <div className={classes.header}>
          <Tooltip title={toggleLabel}>
            <IconButton
              size="small"
              aria-label={toggleLabel}
              onClick={() =>
                single ? setDrawerOpen(true) : setFoldersOpen(v => !v)
              }
              data-testid="inbox-toggle-folders"
            >
              {single ? (
                <FolderOpenIcon />
              ) : (
                <MenuOpenIcon
                  style={{ transform: foldersOpen ? "none" : "scaleX(-1)" }}
                />
              )}
            </IconButton>
          </Tooltip>
          <span
            className={classes.title}
            onClick={single ? () => setDrawerOpen(true) : undefined}
            data-testid="inbox-title"
          >
            {folderTitle()}
            <small data-testid="inbox-count">
              {i18n.t("inbox.count", { count: listCount })}
            </small>
          </span>
          <Tooltip
            title={
              compact ? i18n.t("inbox.comfortable") : i18n.t("inbox.compact")
            }
          >
            <IconButton
              size="small"
              onClick={() => setCompact(v => !v)}
              data-testid="inbox-compact"
              color={compact ? "primary" : "default"}
            >
              {compact ? <ViewHeadlineIcon /> : <ViewAgendaIcon />}
            </IconButton>
          </Tooltip>
          <Tooltip title={i18n.t("inbox.saveView")}>
            <span>
              <IconButton
                size="small"
                onClick={() => setSaveOpen(true)}
                disabled={!!search}
                data-testid="inbox-save-view"
              >
                <BookmarkBorderIcon />
              </IconButton>
            </span>
          </Tooltip>
          <Tooltip title={i18n.t("inbox.newTicket")}>
            <IconButton
              size="small"
              color="primary"
              onClick={() => setNewTicketOpen(true)}
              data-testid="inbox-new-ticket"
            >
              <AddCommentIcon />
            </IconButton>
          </Tooltip>
        </div>

        <div className={classes.searchBox}>
          <SearchIcon />
          <InputBase
            className={classes.searchInput}
            placeholder={i18n.t("inbox.search")}
            value={searchInput}
            onChange={onSearchChange}
            inputProps={{ "data-testid": "inbox-search" }}
          />
          {searchInput && (
            <IconButton size="small" onClick={clearSearch}>
              <CloseIcon fontSize="small" />
            </IconButton>
          )}
        </div>

        <div className={classes.filters}>
          {hasStatusSeg && !search && (
            <ToggleButtonGroup
              size="small"
              exclusive
              value={statusSeg}
              onChange={(e, v) => v && setStatusSeg(v)}
              className={classes.segment}
              data-testid="inbox-status"
            >
              <ToggleButton value="all" data-testid="status-all">
                {i18n.t("inbox.status.all")}
              </ToggleButton>
              <ToggleButton value="open" data-testid="status-open">
                {i18n.t("inbox.status.open")}
              </ToggleButton>
              <ToggleButton value="pending" data-testid="status-pending">
                {i18n.t("inbox.status.pending")}
              </ToggleButton>
            </ToggleButtonGroup>
          )}
          <Chip
            size="small"
            clickable
            label={i18n.t("inbox.unreadOnly")}
            color={unreadOnly ? "primary" : "default"}
            variant={unreadOnly ? "default" : "outlined"}
            onClick={() => setUnreadOnly(v => !v)}
            data-testid="inbox-unread"
          />
          <Chip
            size="small"
            clickable
            icon={<SortIcon />}
            label={i18n.t(`inbox.sort.${sortMode}`)}
            color={sortMode === "wait" ? "primary" : "default"}
            variant={sortMode === "wait" ? "default" : "outlined"}
            onClick={() => setSortMode(v => (v === "wait" ? "recent" : "wait"))}
            data-testid="inbox-sort"
          />
          <Chip
            size="small"
            clickable
            icon={<LocalOfferIcon />}
            label={
              tags.length
                ? `${i18n.t("inbox.tags")} (${tags.length})`
                : i18n.t("inbox.tags")
            }
            color={tags.length ? "primary" : "default"}
            variant={tags.length ? "default" : "outlined"}
            onClick={e => setTagsAnchor(e.currentTarget)}
            data-testid="inbox-tags"
          />
          {filtersActive && (
            <Button
              size="small"
              className={classes.clear}
              onClick={clearFilters}
              data-testid="inbox-clear"
            >
              {i18n.t("inbox.clearFilters")}
            </Button>
          )}
          <Popover
            open={!!tagsAnchor}
            anchorEl={tagsAnchor}
            onClose={() => setTagsAnchor(null)}
            anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
          >
            <div className={classes.tagsPopover}>
              <Autocomplete
                multiple
                size="small"
                options={tagOptions}
                value={tagOptions.filter(t => tags.includes(t.id))}
                onChange={(e, v) => setTags(v.map(t => t.id))}
                getOptionLabel={o => o.name}
                renderTags={(value, getTagProps) =>
                  value.map((option, index) => (
                    <Chip
                      size="small"
                      label={option.name}
                      style={{
                        backgroundColor: option.color || "#eee",
                        color: "#fff"
                      }}
                      {...getTagProps({ index })}
                    />
                  ))
                }
                renderInput={params => (
                  <TextField
                    {...params}
                    autoFocus
                    variant="outlined"
                    placeholder={i18n.t("inbox.tags")}
                  />
                )}
              />
            </div>
          </Popover>
        </div>

        {meta ? (
          <TicketsFolderList
            filter={filter}
            search={search}
            sortMode={sortMode}
            compact={compact}
            waitThresholds={meta.waitThresholds}
            groupActionButtons={!meta.groupsEnabled}
            onAccepted={onAccepted}
            onCountChange={setListCount}
          />
        ) : (
          <div style={{ flex: 1 }} />
        )}
      </div>

      <Dialog
        open={saveOpen}
        onClose={() => setSaveOpen(false)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle>{i18n.t("inbox.saveView")}</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            fullWidth
            variant="outlined"
            size="small"
            label={i18n.t("inbox.viewName")}
            value={viewName}
            inputProps={{ maxLength: 40, "data-testid": "view-name" }}
            onChange={e => setViewName(e.target.value)}
            onKeyDown={e => {
              if (e.key === "Enter") saveView();
            }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSaveOpen(false)}>
            {i18n.t("inbox.cancel")}
          </Button>
          <Button
            color="primary"
            variant="contained"
            disabled={!viewName.trim()}
            onClick={saveView}
            data-testid="view-save"
          >
            {i18n.t("inbox.save")}
          </Button>
        </DialogActions>
      </Dialog>
    </Paper>
  );
};

export default TicketsInbox;
