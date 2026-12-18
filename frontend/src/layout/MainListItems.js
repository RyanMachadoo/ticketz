import React, { useContext, useEffect, useReducer, useState } from "react";
import { Link as RouterLink, useLocation } from "react-router-dom";

import ListItem from "@material-ui/core/ListItem";
import ListItemIcon from "@material-ui/core/ListItemIcon";
import ListItemText from "@material-ui/core/ListItemText";
import Divider from "@material-ui/core/Divider";
import { Badge, Collapse, List, Tooltip } from "@material-ui/core";
import DashboardOutlinedIcon from "@material-ui/icons/DashboardOutlined";
import WhatsAppIcon from "@material-ui/icons/WhatsApp";
import SyncAltIcon from "@material-ui/icons/SyncAlt";
import SettingsOutlinedIcon from "@material-ui/icons/SettingsOutlined";
import PeopleAltOutlinedIcon from "@material-ui/icons/PeopleAltOutlined";
import ContactPhoneOutlinedIcon from "@material-ui/icons/ContactPhoneOutlined";
import AccountTreeOutlinedIcon from "@material-ui/icons/AccountTreeOutlined";
import FlashOnIcon from "@material-ui/icons/FlashOn";
import CalendarToday from "@material-ui/icons/CalendarToday";
import HelpOutlineIcon from "@material-ui/icons/HelpOutline";
import SettingsInputComponentIcon from "@material-ui/icons/SettingsInputComponent";
import EventIcon from "@material-ui/icons/Event";
import InfoIcon from "@material-ui/icons/Info";
import DarkMode from "../components/DarkMode";

import LocalOfferIcon from "@material-ui/icons/LocalOffer";
import EventAvailableIcon from "@material-ui/icons/EventAvailable";
import ExpandLessIcon from "@material-ui/icons/ExpandLess";
import ExpandMoreIcon from "@material-ui/icons/ExpandMore";
import PeopleIcon from "@material-ui/icons/People";
import ListIcon from "@material-ui/icons/ListAlt";
import LoyaltyRoundedIcon from "@material-ui/icons/LoyaltyRounded";
import AnnouncementIcon from "@material-ui/icons/Announcement";
import ForumIcon from "@material-ui/icons/Forum";
import LocalAtmIcon from "@material-ui/icons/LocalAtm";
import MonetizationOnIcon from "@material-ui/icons/MonetizationOn";
import SmartToyIcon from "@material-ui/icons/Android";
import InsightsIcon from "@material-ui/icons/Timeline";
import AdsClickIcon from "@material-ui/icons/TrendingUp";
import RotateRight from "@material-ui/icons/RotateRight";
import { i18n } from "../translate/i18n";
import ViewColumnIcon from "@material-ui/icons/ViewColumn";
import DeviceHubIcon from "@material-ui/icons/DeviceHub";
import AssessmentIcon from "@material-ui/icons/Assessment";
import DateRangeIcon from "@material-ui/icons/DateRange";
import DoneAllIcon from "@material-ui/icons/DoneAll";
import AccountBalanceWalletOutlinedIcon from "@material-ui/icons/AccountBalanceWalletOutlined";
import StorefrontOutlinedIcon from "@material-ui/icons/StorefrontOutlined";
import AssignmentTurnedInOutlinedIcon from "@material-ui/icons/AssignmentTurnedInOutlined";
import VerifiedUserOutlinedIcon from "@material-ui/icons/VerifiedUserOutlined";
import UpdateIcon from "@material-ui/icons/Update";
import PowerSettingsNewIcon from "@material-ui/icons/PowerSettingsNew";
import EventNoteIcon from "@material-ui/icons/EventNote";
import { WhatsAppsContext } from "../context/WhatsApp/WhatsAppsContext";
import { AuthContext } from "../context/Auth/AuthContext";
import { SocketContext } from "../context/Socket/SocketContext";
import { isArray } from "lodash";
import api from "../services/api";
import toastError from "../errors/toastError";
import { makeStyles } from "@material-ui/core/styles";
import Typography from "@material-ui/core/Typography";
import { loadJSON } from "../helpers/loadJSON";

const gitinfo = loadJSON("/gitinfo.json");

const useStyles = makeStyles(theme => ({
  ListSubheader: {
    height: 26,
    marginTop: "-15px",
    marginBottom: "-10px"
  },
  groupHeader: {
    paddingTop: 2,
    paddingBottom: 2,
    opacity: 0.75,
    "&:hover": { opacity: 1 }
  },
  groupTitle: {
    fontSize: 11,
    fontWeight: 700,
    letterSpacing: "0.08em",
    textTransform: "uppercase"
  }
}));

// Menu recolhido: mostra o nome do item num tooltip ao passar o mouse.
const DrawerCollapsedContext = React.createContext(false);

function ListItemLink(props) {
  const { icon, primary, to, className, also } = props;
  const location = useLocation();
  const collapsed = useContext(DrawerCollapsedContext);
  const selected =
    to === "/"
      ? location.pathname === "/"
      : location.pathname === to ||
        location.pathname.startsWith(`${to}/`) ||
        (also || []).includes(location.pathname);

  const renderLink = React.useMemo(
    () =>
      React.forwardRef((itemProps, ref) => (
        <RouterLink to={to} ref={ref} {...itemProps} />
      )),
    [to]
  );

  const item = (
    <ListItem
      button
      dense
      component={renderLink}
      className={className}
      selected={selected}
    >
      {icon ? <ListItemIcon>{icon}</ListItemIcon> : null}
      <ListItemText primary={primary} />
    </ListItem>
  );

  return (
    <li>
      {collapsed ? (
        <Tooltip title={primary} placement="right">
          {item}
        </Tooltip>
      ) : (
        item
      )}
    </li>
  );
}

const reducer = (state, action) => {
  if (action.type === "LOAD_CHATS") {
    const chats = action.payload;
    const newChats = [];

    if (isArray(chats)) {
      chats.forEach(chat => {
        const chatIndex = state.findIndex(u => u.id === chat.id);
        if (chatIndex !== -1) {
          state[chatIndex] = chat;
        } else {
          newChats.push(chat);
        }
      });
    }

    return [...state, ...newChats];
  }

  if (action.type === "UPDATE_CHATS") {
    const chat = action.payload;
    const chatIndex = state.findIndex(u => u.id === chat.id);

    if (chatIndex !== -1) {
      state[chatIndex] = chat;
      return [...state];
    } else {
      return [chat, ...state];
    }
  }

  if (action.type === "DELETE_CHAT") {
    const chatId = action.payload;

    const chatIndex = state.findIndex(u => u.id === chatId);
    if (chatIndex !== -1) {
      state.splice(chatIndex, 1);
    }
    return [...state];
  }

  if (action.type === "RESET") {
    return [];
  }

  if (action.type === "CHANGE_CHAT") {
    const changedChats = state.map(chat => {
      if (chat.id === action.payload.chat.id) {
        return action.payload.chat;
      }
      return chat;
    });
    return changedChats;
  }
};

const MainListItems = props => {
  const classes = useStyles();
  const { drawerClose, drawerOpen } = props;
  const { whatsApps } = useContext(WhatsAppsContext);
  const { user, handleLogout } = useContext(AuthContext);
  const [connectionWarning, setConnectionWarning] = useState(false);

  const [showCampaigns, setShowCampaigns] = useState(false);
  const [invisible, setInvisible] = useState(true);
  const [pageNumber, setPageNumber] = useState(1);
  const [searchParam] = useState("");
  const [chats, dispatch] = useReducer(reducer, []);
  const [version, setVersion] = useState("v N/A");

  const socketManager = useContext(SocketContext);

  // Contadores: tarefas atrasadas e aprovações da IA pendentes (18/12/2026)
  const [taskOverdue, setTaskOverdue] = useState(0);
  const [approvalsPending, setApprovalsPending] = useState(0);
  // Central da IA (18/12/2026): mostra no menu quando a IA está desligada
  const [aiOff, setAiOff] = useState(false);
  useEffect(() => {
    if (!user?.id) return undefined;
    let timer = null;
    const loadCounts = () => {
      api
        .get("/crm/tasks/counts")
        .then(({ data }) => setTaskOverdue(data?.overdue || 0))
        .catch(() => null);
      api
        .get("/ai-approvals/count")
        .then(({ data }) => setApprovalsPending(data?.pending || 0))
        .catch(() => null);
      api
        .get("/ai-control/state")
        .then(({ data }) => setAiOff(data ? !data.master : false))
        .catch(() => null);
    };
    const schedule = () => {
      clearTimeout(timer);
      timer = setTimeout(loadCounts, 800);
    };
    loadCounts();
    const interval = setInterval(loadCounts, 60000);
    const companyId = localStorage.getItem("companyId");
    const socket = socketManager.GetSocket(companyId);
    socket.on(`company-${companyId}-crmTask`, schedule);
    socket.on(`company-${companyId}-agentApproval`, schedule);
    socket.on(`company-${companyId}-aiControl`, data =>
      setAiOff(data ? !data.master : false)
    );
    return () => {
      clearTimeout(timer);
      clearInterval(interval);
      socket.disconnect();
    };
  }, [user?.id, socketManager]);

  useEffect(() => {
    dispatch({ type: "RESET" });
    setPageNumber(1);
  }, [searchParam]);

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchChats();
    }, 500);
    return () => clearTimeout(delayDebounceFn);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParam, pageNumber]);

  useEffect(() => {
    const companyId = localStorage.getItem("companyId");
    const socket = socketManager.GetSocket(companyId);

    const onCompanyChatMainListItems = data => {
      if (data.action === "new-message") {
        dispatch({ type: "CHANGE_CHAT", payload: data });
      }
      if (data.action === "update") {
        dispatch({ type: "CHANGE_CHAT", payload: data });
      }
    };

    socket.on(`company-${companyId}-chat`, onCompanyChatMainListItems);
    return () => {
      socket.disconnect();
    };
  }, [socketManager]);

  useEffect(() => {
    let unreadsCount = 0;
    if (chats.length > 0) {
      for (let chat of chats) {
        for (let chatUser of chat.users) {
          if (chatUser.userId === user.id) {
            unreadsCount += chatUser.unreads;
          }
        }
      }
    }
    if (unreadsCount > 0) {
      setInvisible(false);
    } else {
      setInvisible(true);
    }
  }, [chats, user.id]);

  useEffect(() => {
    if (localStorage.getItem("cshow")) {
      setShowCampaigns(true);
    }
  }, []);

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      if (whatsApps.length > 0) {
        const offlineWhats = whatsApps.filter(whats => {
          return (
            whats.status === "qrcode" ||
            whats.status === "PAIRING" ||
            whats.status === "DISCONNECTED" ||
            whats.status === "TIMEOUT" ||
            whats.status === "OPENING"
          );
        });
        if (offlineWhats.length > 0) {
          setConnectionWarning(true);
        } else {
          setConnectionWarning(false);
        }
      }
    }, 2000);
    return () => clearTimeout(delayDebounceFn);
  }, [whatsApps]);

  const fetchChats = async () => {
    try {
      const { data } = await api.get("/chats/", {
        params: { searchParam, pageNumber }
      });
      dispatch({ type: "LOAD_CHATS", payload: data.records });
    } catch (err) {
      toastError(err);
    }
  };

  const handleClickLogout = () => {
    //handleCloseMenu();
    handleLogout();
  };

  const isAdmin = user.profile === "admin";
  const canStore = isAdmin || !!user.isReception || !!user.isSeller;
  const L = key => i18n.t(`mainDrawer.listItems.${key}`);
  const chatIcon = (
    <Badge color="secondary" variant="dot" invisible={invisible}>
      <ForumIcon />
    </Badge>
  );
  const connIcon = (
    <Badge badgeContent={connectionWarning ? "!" : 0} color="error">
      <SyncAltIcon />
    </Badge>
  );

  // Menu em grupos recolhíveis (16/12/2026). Mesmas permissões de antes:
  // itens de administração só para admin; Carteira/Visitas para vendedores,
  // recepção e admin.
  const groups = [
    {
      key: "service",
      title: L("groupService"),
      items: [
        { to: "/tickets", label: L("tickets"), icon: <WhatsAppIcon /> },
        {
          to: "/contacts",
          label: L("contacts"),
          icon: <ContactPhoneOutlinedIcon />
        },
        { to: "/chats", label: L("chats"), icon: chatIcon },
        // Tarefas do CRM (18/12/2026); a lista antiga segue em /todolist
        {
          to: "/tasks",
          label: L("tasks"),
          icon: (
            <Badge badgeContent={taskOverdue} color="error" max={99}>
              <AssignmentTurnedInOutlinedIcon />
            </Badge>
          )
        },
        { to: "/schedules", label: L("schedules"), icon: <EventIcon /> },
        {
          to: "/quick-messages",
          label: L("quickMessages"),
          icon: <FlashOnIcon />
        },
        { to: "/tags", label: L("tags"), icon: <LocalOfferIcon /> }
      ]
    },
    {
      key: "sales",
      title: L("groupSales"),
      items: [
        { to: "/crm", label: L("crm"), icon: <ViewColumnIcon /> },
        { to: "/agenda", label: L("agenda"), icon: <EventNoteIcon /> },
        {
          to: "/wallet",
          label: L("wallet"),
          icon: <AccountBalanceWalletOutlinedIcon />,
          show: canStore
        },
        {
          to: "/visits",
          label: L("visits"),
          icon: <StorefrontOutlinedIcon />,
          show: canStore
        },
        { to: "/crm-metrics", label: L("crmMetrics"), icon: <AssessmentIcon /> }
      ]
    },
    {
      key: "automation",
      title: L("groupAutomation"),
      items: [
        {
          to: "/ai-control",
          label: L("aiControl"),
          icon: (
            <Badge
              badgeContent={aiOff ? "OFF" : 0}
              color="error"
              data-testid="menu-ai-off"
            >
              <PowerSettingsNewIcon />
            </Badge>
          ),
          show: isAdmin
        },
        { to: "/flows", label: L("flows"), icon: <DeviceHubIcon /> },
        {
          to: "/ai-approvals",
          label: L("aiApprovals"),
          icon: (
            <Badge badgeContent={approvalsPending} color="error" max={99}>
              <VerifiedUserOutlinedIcon />
            </Badge>
          )
        },
        {
          to: "/followup",
          label: L("followUp"),
          icon: <UpdateIcon />,
          show: isAdmin
        },
        { to: "/contents", label: L("contents"), icon: <DateRangeIcon /> },
        {
          to: "/campaigns",
          label: L("campaigns"),
          icon: <EventAvailableIcon />,
          show: isAdmin && showCampaigns
        },
        {
          to: "/contact-lists",
          label: L("contactLists"),
          icon: <PeopleIcon />,
          show: isAdmin && showCampaigns
        },
        {
          to: "/campaigns-config",
          label: L("campaignsConfig"),
          icon: <ListIcon />,
          show: isAdmin && showCampaigns
        }
      ]
    },
    {
      key: "reports",
      title: L("groupReports"),
      items: [
        {
          to: "/",
          label: "Dashboard",
          icon: <DashboardOutlinedIcon />,
          show: isAdmin
        },
        {
          to: "/delivery-reports",
          label: L("deliveryReports"),
          icon: <DoneAllIcon />,
          show: isAdmin
        },
        {
          to: "/ctwa-report",
          label: L("ctwaReport"),
          icon: <AdsClickIcon />,
          show: isAdmin
        },
        {
          to: "/wa-usage",
          label: L("waUsage"),
          icon: <MonetizationOnIcon />,
          show: isAdmin
        },
        {
          to: "/ai-traces",
          label: L("aiTraces"),
          icon: <InsightsIcon />,
          show: isAdmin
        }
      ]
    },
    {
      key: "admin",
      title: L("administration"),
      items: [
        {
          to: "/connections",
          label: L("connections"),
          icon: connIcon,
          show: isAdmin
        },
        {
          to: "/queues",
          label: L("queues"),
          icon: <AccountTreeOutlinedIcon />,
          show: isAdmin
        },
        {
          to: "/users",
          label: L("users"),
          icon: <PeopleAltOutlinedIcon />,
          show: isAdmin
        },
        {
          to: "/ai-agents",
          label: L("aiAgents"),
          icon: <SmartToyIcon />,
          show: isAdmin
        },
        // Integrações (17/12/2026): uma entrada só; formulários, fontes de
        // dados, webhooks, API de mensagens e tokens ficam em abas.
        {
          to: "/integrations",
          label: L("integrations"),
          icon: <SettingsInputComponentIcon />,
          show: isAdmin,
          also: ["/crm-sources", "/messages-api"]
        },
        {
          to: "/wa-api",
          label: L("waApi"),
          icon: <WhatsAppIcon />,
          show: isAdmin
        },
        {
          to: "/financeiro",
          label: L("financeiro"),
          icon: <LocalAtmIcon />,
          show: isAdmin
        },
        {
          to: "/announcements",
          label: L("annoucements"),
          icon: <AnnouncementIcon />,
          show: isAdmin && !!user.super
        },
        {
          to: "/settings",
          label: L("settings"),
          icon: <SettingsOutlinedIcon />,
          show: isAdmin
        }
      ]
    }
  ]
    .map(g => ({ ...g, items: g.items.filter(i => i.show !== false) }))
    .filter(g => g.items.length);

  const location = useLocation();
  const groupOfPath = groups.find(g =>
    g.items.some(i =>
      i.to === "/"
        ? location.pathname === "/"
        : location.pathname === i.to || location.pathname.startsWith(`${i.to}/`)
    )
  );
  const [openGroups, setOpenGroups] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("menuGroups") || "null");
      if (saved && typeof saved === "object") return saved;
    } catch (e) {
      // sem preferência salva
    }
    return { service: true, sales: true };
  });
  const isOpen = key => !!openGroups[key] || groupOfPath?.key === key;
  const toggleGroup = (key, e) => {
    e.stopPropagation();
    const next = { ...openGroups, [key]: !isOpen(key) };
    setOpenGroups(next);
    try {
      localStorage.setItem("menuGroups", JSON.stringify(next));
    } catch (err) {
      // armazenamento indisponível: só não lembra
    }
  };
  const collapsed = !!props.collapsed;

  return (
    <DrawerCollapsedContext.Provider value={collapsed}>
      <div onClick={drawerClose}>
        {groups.map((g, gi) => (
          <React.Fragment key={g.key}>
            {gi > 0 && <Divider style={{ margin: "6px 0" }} />}
            {!collapsed && drawerOpen && (
              <ListItem
                button
                dense
                className={classes.groupHeader}
                onClick={e => toggleGroup(g.key, e)}
                data-testid={`menu-group-${g.key}`}
              >
                <ListItemText
                  primary={g.title}
                  primaryTypographyProps={{ className: classes.groupTitle }}
                />
                {isOpen(g.key) ? (
                  <ExpandLessIcon fontSize="small" />
                ) : (
                  <ExpandMoreIcon fontSize="small" />
                )}
              </ListItem>
            )}
            <Collapse
              in={collapsed || !drawerOpen || isOpen(g.key)}
              timeout="auto"
            >
              <List component="div" disablePadding>
                {g.items.map(i => (
                  <ListItemLink
                    key={i.to}
                    to={i.to}
                    primary={i.label}
                    icon={i.icon}
                    also={i.also}
                  />
                ))}
              </List>
            </Collapse>
          </React.Fragment>
        ))}
        <Divider style={{ margin: "6px 0" }} />
        <ListItemLink
          to="/helps"
          primary={L("helps")}
          icon={<HelpOutlineIcon />}
        />
        {isAdmin && drawerOpen && !collapsed && (
          <>
            <Divider />
            <Typography
              style={{
                fontSize: "12px",
                padding: "10px",
                textAlign: "right",
                fontWeight: "bold"
              }}
            >
              {`${gitinfo.tagName || gitinfo.branchName + " " + gitinfo.commitHash}`}
              &nbsp;/&nbsp;
              {`${gitinfo.buildTimestamp}`}
            </Typography>
          </>
        )}
      </div>
    </DrawerCollapsedContext.Provider>
  );
};

export default MainListItems;
