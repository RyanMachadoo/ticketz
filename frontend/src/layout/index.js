import React, { useState, useContext, useEffect } from "react";
import { useHistory, useLocation } from "react-router-dom";
import clsx from "clsx";
import {
  makeStyles,
  Drawer,
  AppBar,
  Toolbar,
  List,
  Typography,
  Divider,
  MenuItem,
  IconButton,
  Menu,
  Badge,
  Tooltip,
  useTheme,
  useMediaQuery,
  Avatar
} from "@material-ui/core";
import { alpha } from "@material-ui/core/styles";

import MenuIcon from "@material-ui/icons/Menu";
import ChevronLeftIcon from "@material-ui/icons/ChevronLeft";
import SettingsEthernetIcon from "@material-ui/icons/SettingsEthernet";
import CachedIcon from "@material-ui/icons/Cached";

import MainListItems from "./MainListItems";
import NotificationsPopOver from "../components/NotificationsPopOver";
import { Backendlogs } from "../components/Backendlogs";
import { PhoneCall } from "../components/PhoneCall";
import NotificationsVolume from "../components/NotificationsVolume";
import UserModal from "../components/UserModal";
import AboutModal from "../components/AboutModal";
import { AuthContext } from "../context/Auth/AuthContext";
import BackdropLoading from "../components/BackdropLoading";
import DarkMode from "../components/DarkMode";
import { i18n } from "../translate/i18n";
import { messages } from "../translate/languages";
import toastError from "../errors/toastError";
import AnnouncementsPopover from "../components/AnnouncementsPopover";

import { SocketContext } from "../context/Socket/SocketContext";
import ChatPopover from "../pages/Chat/ChatPopover";

import { useDate } from "../hooks/useDate";
import useAuth from "../hooks/useAuth.js";

import ColorModeContext from "../layout/themeContext";
import Brightness4Icon from "@material-ui/icons/Brightness4";
import Brightness7Icon from "@material-ui/icons/Brightness7";
import LanguageIcon from "@material-ui/icons/Language";
import { getBackendURL } from "../services/config";
import NestedMenuItem from "material-ui-nested-menu-item";
import GoogleAnalytics from "../components/GoogleAnalytics";
import OnlyForSuperUser from "../components/OnlyForSuperUser";
import NewTicketModal from "../components/NewTicketModal/index.js";

const drawerWidth = 256;
const collapsedWidth = 72;
const DRAWER_STORAGE_KEY = "drawerOpen";

function getStoredDrawerOpen() {
  return localStorage.getItem(DRAWER_STORAGE_KEY) === "true";
}

function persistDrawerOpenState(value) {
  localStorage.setItem(DRAWER_STORAGE_KEY, String(value));
}

const useStyles = makeStyles(theme => {
  const sb = theme.palette.sidebar;
  const impersonated = localStorage.getItem("impersonated") === "true";
  return {
    root: {
      display: "flex",
      height: "var(--vh)",
      backgroundColor: theme.palette.background.default
    },
    avatar: {
      width: 34,
      height: 34,
      fontSize: 13,
      fontWeight: 700,
      backgroundColor: theme.palette.primary.main,
      color: theme.palette.primary.contrastText,
      boxShadow: `0 0 0 2px ${theme.palette.background.paper}, 0 0 0 4px ${alpha(theme.palette.primary.main, 0.25)}`
    },
    userInfoWrapper: {
      display: "flex",
      alignItems: "center",
      marginLeft: theme.spacing(1)
    },
    profileTrigger: {
      display: "flex",
      alignItems: "center",
      gap: 10,
      padding: "4px 6px 4px 12px",
      borderRadius: 12,
      cursor: "pointer",
      maxWidth: 240,
      transition: "background-color 150ms",
      "&:hover": { backgroundColor: theme.palette.action.hover },
      [theme.breakpoints.down("xs")]: { padding: 4 }
    },
    profileAvatarSlot: { display: "flex", alignItems: "center", flexShrink: 0 },
    userInfoPanel: {
      display: "none",
      [theme.breakpoints.up("sm")]: {
        display: "flex",
        flexDirection: "column",
        alignItems: "flex-end",
        minWidth: 0,
        maxWidth: 170
      }
    },
    userInfoName: {
      color: theme.palette.text.primary,
      fontSize: 13,
      lineHeight: "17px",
      fontWeight: 600,
      maxWidth: "100%"
    },
    userInfoCompany: {
      color: theme.palette.text.secondary,
      fontSize: 11.5,
      lineHeight: "15px",
      maxWidth: "100%"
    },
    toolbar: {
      minHeight: 60,
      paddingRight: 16,
      paddingLeft: 12,
      gap: 2,
      color: theme.palette.text.secondary,
      background: impersonated
        ? alpha(theme.palette.warning.main, 0.14)
        : alpha(theme.palette.background.paper, 0.82),
      backdropFilter: "saturate(180%) blur(12px)",
      borderBottom: `1px solid ${theme.palette.divider}`,
      // Ícones da barra (notificações, chat, volume...) seguem a cor do texto.
      "& .MuiSvgIcon-root": {
        color: `${theme.palette.text.secondary} !important`
      },
      "& .MuiIconButton-root:hover .MuiSvgIcon-root": {
        color: `${theme.palette.text.primary} !important`
      },
      "& .MuiIconButton-root": { padding: 9 }
    },
    impersonatedTag: {
      marginLeft: theme.spacing(1),
      padding: "3px 10px",
      borderRadius: 999,
      fontSize: 12,
      fontWeight: 600,
      color: theme.palette.warning.dark,
      backgroundColor: alpha(theme.palette.warning.main, 0.18)
    },
    toolbarIcon: {
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      minHeight: 64,
      padding: "0 16px",
      cursor: "pointer"
    },
    appBar: {
      zIndex: theme.zIndex.drawer + 1,
      backgroundColor: "transparent",
      boxShadow: "none",
      transition: theme.transitions.create(["width", "margin"], {
        duration: theme.transitions.duration.leavingScreen
      }),
      [theme.breakpoints.up("sm")]: {
        marginLeft: collapsedWidth,
        width: `calc(100% - ${collapsedWidth}px)`
      }
    },
    appBarShift: {
      marginLeft: drawerWidth,
      width: `calc(100% - ${drawerWidth}px)`,
      transition: theme.transitions.create(["width", "margin"], {
        duration: theme.transitions.duration.enteringScreen
      }),
      [theme.breakpoints.down("sm")]: {
        display: "none"
      }
    },
    menuButton: {
      marginRight: theme.spacing(1)
    },
    menuButtonHidden: {
      display: "none"
    },
    title: {
      flexGrow: 1,
      fontSize: 14
    },
    wsConnectionAlertButton: {
      marginRight: theme.spacing(1),
      padding: theme.spacing(0.5),
      display: "inline-flex"
    },
    wsConnectionAlertIcon: {
      fontSize: 20
    },
    wsConnectionBadge: {
      "& .MuiBadge-badge": {
        minWidth: 10,
        width: 10,
        height: 10,
        borderRadius: "50%",
        backgroundColor: theme.palette.error.main,
        border: "none",
        animation: "tzPulse 1.8s infinite"
      }
    },
    userMenuInfoContainer: {
      padding: theme.spacing(1.5, 2),
      maxWidth: 320
    },
    userMenuInfoLine: {
      fontSize: 13,
      lineHeight: 1.5,
      color: theme.palette.text.secondary
    },
    // ---- menu lateral (sempre escuro, com destaque na cor da marca) ----
    drawerPaper: {
      position: "relative",
      whiteSpace: "nowrap",
      width: drawerWidth,
      backgroundColor: sb.bg,
      color: sb.text,
      borderRight: "none",
      transition: theme.transitions.create("width", {
        duration: theme.transitions.duration.enteringScreen
      }),
      overflowY: "clip",
      ...theme.scrollbarStylesSoft,
      "& .MuiDivider-root": { backgroundColor: sb.border },
      "& .MuiListItemIcon-root": {
        color: "inherit",
        minWidth: 36,
        "& .MuiSvgIcon-root": { fontSize: 20 }
      },
      "& .MuiListItem-root": {
        color: sb.text,
        borderRadius: 8,
        margin: "1px 10px",
        width: "auto",
        paddingTop: 7,
        paddingBottom: 7,
        transition: "background-color 150ms, color 150ms",
        "&:hover": {
          backgroundColor: "rgba(255,255,255,0.06)",
          color: sb.textActive
        }
      },
      "& .MuiListItem-root.Mui-selected": {
        backgroundColor: alpha(theme.palette.primary.main, 0.22),
        color: sb.textActive,
        "&::before": {
          content: '""',
          position: "absolute",
          left: -10,
          top: 8,
          bottom: 8,
          width: 3,
          borderRadius: "0 3px 3px 0",
          backgroundColor: theme.palette.primary.main
        },
        "&:hover": { backgroundColor: alpha(theme.palette.primary.main, 0.3) }
      },
      "& .MuiListItemText-primary": { fontSize: 13.5, fontWeight: 500 },
      "& .MuiListSubheader-root": {
        color: `${alpha(sb.text, 0.6)} !important`,
        backgroundColor: "transparent !important",
        fontSize: "10.5px !important",
        fontWeight: 700,
        letterSpacing: "0.09em",
        textTransform: "uppercase",
        lineHeight: "30px",
        height: "auto",
        margin: "10px 0 0 !important",
        paddingLeft: "22px !important"
      },
      "& .MuiBadge-dot": { boxShadow: `0 0 0 2px ${sb.bg}` }
    },
    drawerPaperClose: {
      overflowX: "hidden",
      overflowY: "clip",
      transition: theme.transitions.create("width", {
        duration: theme.transitions.duration.leavingScreen
      }),
      width: 0,
      [theme.breakpoints.up("sm")]: {
        width: collapsedWidth
      },
      "& .MuiListItem-root": {
        justifyContent: "center",
        paddingLeft: 0,
        paddingRight: 0
      },
      "& .MuiListItemIcon-root": { minWidth: 0 },
      "& .MuiListItemText-root": { display: "none" }
    },
    appBarSpacer: {
      minHeight: 61
    },
    content: {
      flex: 1,
      overflow: "auto",
      display: "flex",
      flexDirection: "column",
      ...theme.scrollbarStyles
    },
    pageWrap: {
      flex: 1,
      minHeight: 0,
      display: "flex",
      flexDirection: "column"
    },
    container: {
      paddingTop: theme.spacing(4),
      paddingBottom: theme.spacing(4)
    },
    paper: {
      padding: theme.spacing(2),
      display: "flex",
      overflow: "auto",
      flexDirection: "column"
    },
    containerWithScroll: {
      flex: 1,
      padding: theme.spacing(1, 0),
      overflowY: "auto",
      overflowX: "hidden",
      ...theme.scrollbarStylesSoft
    },
    NotificationsPopOver: {},
    logo: {
      maxWidth: "168px",
      maxHeight: "44px",
      margin: "auto",
      content: `url("${theme.calculatedLogoDark()}")`,
      animation: "tzFadeIn 300ms both"
    },
    logoIcon: {
      width: "36px",
      height: "36px",
      margin: "auto",
      content: `url("${theme.appLogoFavicon ? theme.appLogoFavicon : "/vector/favicon.svg"}")`,
      animation: "tzFadeIn 300ms both"
    },
    hideLogo: {
      display: "none"
    }
  };
});

const initialsOf = name =>
  String(name || "")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(w => w[0] || "")
    .join("")
    .toUpperCase() || "?";

const LoggedInLayout = ({ children, themeToggle }) => {
  const classes = useStyles();
  const history = useHistory();
  const location = useLocation();
  const pageKey = (location.pathname.split("/")[1] || "home").toLowerCase();
  const [userModalOpen, setUserModalOpen] = useState(false);
  const [aboutModalOpen, setAboutModalOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [languageOpen, setLanguageOpen] = useState(false);
  const { handleLogout, loading } = useContext(AuthContext);
  const [drawerOpen, setDrawerOpen] = useState(() => {
    const isDesktop = window.matchMedia("(min-width:600px)").matches;

    if (!isDesktop) {
      return false;
    }

    return getStoredDrawerOpen();
  });
  const [drawerVariant, setDrawerVariant] = useState("permanent");
  // const [dueDate, setDueDate] = useState("");
  const { user } = useContext(AuthContext);

  const theme = useTheme();
  const greaterThenSm = useMediaQuery(theme.breakpoints.up("sm"));
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const isPhone = useMediaQuery(theme.breakpoints.down("xs"), { noSsr: true });
  // Conversa aberta no celular ocupa a tela toda (a seta volta para a lista).
  const fullScreenChat = isPhone && /^\/tickets\/.+/.test(location.pathname);
  const { colorMode } = useContext(ColorModeContext);

  const [currentLanguage, setCurrentLanguage] = useState(i18n.language);

  const { getCurrentUserInfo } = useAuth();
  const [currentUser, setCurrentUser] = useState({});
  const canAccessBackendlogs =
    currentUser?.super || localStorage.getItem("impersonated") === "true";

  const [volume, setVolume] = useState(localStorage.getItem("volume") || 1);

  const { dateToClient } = useDate();

  const socketManager = useContext(SocketContext);
  const [wsConnectionIssue, setWsConnectionIssue] = useState(false);

  const [newTicketContact, setNewTicketContact] = useState(null);

  //################### CODIGOS DE TESTE #########################################
  // useEffect(() => {
  //   navigator.getBattery().then((battery) => {
  //     console.log(`Battery Charging: ${battery.charging}`);
  //     console.log(`Battery Level: ${battery.level * 100}%`);
  //     console.log(`Charging Time: ${battery.chargingTime}`);
  //     console.log(`Discharging Time: ${battery.dischargingTime}`);
  //   })
  // }, []);

  // useEffect(() => {
  //   const geoLocation = navigator.geolocation

  //   geoLocation.getCurrentPosition((position) => {
  //     let lat = position.coords.latitude;
  //     let long = position.coords.longitude;

  //     console.log('latitude: ', lat)
  //     console.log('longitude: ', long)
  //   })
  // }, []);

  // useEffect(() => {
  //   const nucleos = window.navigator.hardwareConcurrency;

  //   console.log('Nucleos: ', nucleos)
  // }, []);

  // useEffect(() => {
  //   console.log('userAgent', navigator.userAgent)
  //   if (
  //     navigator.userAgent.match(/Android/i)
  //     || navigator.userAgent.match(/webOS/i)
  //     || navigator.userAgent.match(/iPhone/i)
  //     || navigator.userAgent.match(/iPad/i)
  //     || navigator.userAgent.match(/iPod/i)
  //     || navigator.userAgent.match(/BlackBerry/i)
  //     || navigator.userAgent.match(/Windows Phone/i)
  //   ) {
  //     console.log('é mobile ', true) //celular
  //   }
  //   else {
  //     console.log('não é mobile: ', false) //nao é celular
  //   }
  // }, []);
  //##############################################################################

  useEffect(() => {
    getCurrentUserInfo().then(user => {
      setCurrentUser(user);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const currentLang = localStorage.getItem("language");
    if (currentLang) {
      setCurrentLanguage(currentLang);
    }
  }, []);

  useEffect(() => {
    window.mentionClick = mention => {
      const contact = {
        id: mention.contactId || mention.id,
        name: mention.name,
        number: mention.number
      };
      setNewTicketContact(contact);
    };
  }, []);

  useEffect(() => {
    if (greaterThenSm) {
      setDrawerVariant("permanent");
      setDrawerOpen(getStoredDrawerOpen());
      return;
    }

    setDrawerVariant("temporary");
    setDrawerOpen(false);
  }, [greaterThenSm]);

  useEffect(() => {
    if (!greaterThenSm) {
      return;
    }

    persistDrawerOpenState(drawerOpen);
  }, [drawerOpen, greaterThenSm]);

  useEffect(() => {
    if (!socketManager?.subscribeWsConnectionIssue) {
      return undefined;
    }

    return socketManager.subscribeWsConnectionIssue(setWsConnectionIssue);
  }, [socketManager]);

  useEffect(() => {
    const companyId = localStorage.getItem("companyId");
    const userId = localStorage.getItem("userId");

    const socket = socketManager.GetSocket(companyId);

    const onCompanyAuthLayout = data => {
      const impersonated = localStorage.getItem("impersonated") === "true";
      if (
        !impersonated &&
        !data.user.impersonated &&
        data.user.id === +userId
      ) {
        toastError("Sua conta foi acessada em outro computador.");
        setTimeout(() => {
          localStorage.clear();
          window.location.reload();
        }, 1000);
      }
    };

    socket.on(`company-${companyId}-auth`, onCompanyAuthLayout);

    socket.emit("userStatus");
    const interval = setInterval(
      () => {
        socket.emit("userStatus");
      },
      1000 * 60 * 5
    );

    return () => {
      socket.disconnect();
      clearInterval(interval);
    };
  }, [socketManager]);

  const handleProfileMenu = event => {
    setAnchorEl(event.currentTarget);
    setMenuOpen(true);
  };

  const handleCloseProfileMenu = () => {
    setAnchorEl(null);
    setMenuOpen(false);
  };

  const handleCloseLanguageMenu = () => {
    setAnchorEl(null);
    setLanguageOpen(false);
  };

  const handleOpenUserModal = () => {
    setUserModalOpen(true);
    handleCloseProfileMenu();
  };

  const handleOpenAboutModal = () => {
    setAboutModalOpen(true);
    handleCloseProfileMenu();
  };

  const handleClickLogout = () => {
    handleCloseProfileMenu();
    handleLogout();
  };

  const drawerClose = () => {
    if (document.body.offsetWidth < 600) {
      setDrawerOpen(false);
    }
  };

  const handleDrawerToggle = () => {
    setDrawerOpen(prevState => {
      const nextState = !prevState;
      if (greaterThenSm) {
        persistDrawerOpenState(nextState);
      }
      return nextState;
    });
  };

  const handleMenuItemClick = () => {
    const { innerWidth: width } = window;
    if (width <= 600) {
      setDrawerOpen(false);
    }
  };

  const toggleColorMode = () => {
    colorMode.toggleColorMode();
  };

  const handleChooseLanguage = language => {
    localStorage.setItem("language", language);
    window.location.reload(false);
  };

  const userCompanyId = Number(user?.companyId ?? user?.company?.id ?? 0);
  const shouldShowCompanyDueDate =
    user?.profile === "admin" && userCompanyId !== 1;
  const companyDueDateText = user?.company?.dueDate
    ? dateToClient(user.company.dueDate)
    : "-";

  if (loading) {
    return <BackdropLoading />;
  }

  return (
    <div className={classes.root}>
      <Drawer
        variant={drawerVariant}
        className={drawerOpen ? classes.drawerPaper : classes.drawerPaperClose}
        onClose={drawerClose}
        classes={{
          paper: clsx(
            classes.drawerPaper,
            !drawerOpen && classes.drawerPaperClose
          )
        }}
        open={drawerOpen}
      >
        <div
          className={classes.toolbarIcon}
          onClick={handleDrawerToggle}
          style={{ cursor: "pointer" }}
        >
          <img
            className={
              drawerOpen
                ? classes.logo
                : !isMobile
                  ? classes.logoIcon
                  : classes.hideLogo
            }
            alt="logo"
          />
        </div>
        <Divider />
        <List className={classes.containerWithScroll}>
          <MainListItems
            drawerClose={drawerClose}
            drawerOpen={drawerOpen}
            collapsed={!drawerOpen}
          />
        </List>
        <Divider />
      </Drawer>
      <UserModal
        open={userModalOpen}
        onClose={() => setUserModalOpen(false)}
        userId={user?.id}
      />
      <AboutModal
        open={aboutModalOpen}
        onClose={() => setAboutModalOpen(false)}
      />
      <AppBar
        position="absolute"
        className={clsx(classes.appBar, drawerOpen && classes.appBarShift)}
        style={fullScreenChat ? { display: "none" } : undefined}
        color="primary"
      >
        <Toolbar variant="dense" className={classes.toolbar}>
          <IconButton
            edge="start"
            variant="contained"
            aria-label="open drawer"
            onClick={handleDrawerToggle}
            className={classes.menuButton}
          >
            {drawerOpen ? <ChevronLeftIcon /> : <MenuIcon />}
          </IconButton>

          <Typography
            component="h2"
            variant="h6"
            color="inherit"
            noWrap
            className={classes.title}
          >
            {localStorage.getItem("impersonated") === "true" && (
              <span className={classes.impersonatedTag}>
                {i18n.t("mainDrawer.appBar.impersonated")}
              </span>
            )}
          </Typography>

          {wsConnectionIssue && (
            <Tooltip title={i18n.t("common.connection")} arrow>
              <span
                aria-label={i18n.t("common.connection")}
                className={classes.wsConnectionAlertButton}
              >
                <Badge
                  variant="dot"
                  overlap="circular"
                  color="secondary"
                  anchorOrigin={{ vertical: "top", horizontal: "right" }}
                  className={classes.wsConnectionBadge}
                >
                  <SettingsEthernetIcon
                    className={classes.wsConnectionAlertIcon}
                  />
                </Badge>
              </span>
            </Tooltip>
          )}

          {canAccessBackendlogs && <Backendlogs />}

          <PhoneCall />

          <NotificationsVolume setVolume={setVolume} volume={volume} />

          {user.id && <NotificationsPopOver volume={volume} />}

          <AnnouncementsPopover />

          <ChatPopover />

          <div className={classes.userInfoWrapper}>
            <div
              aria-label="account of current user"
              aria-controls="menu-appbar"
              aria-haspopup="true"
              onClick={handleProfileMenu}
              onKeyDown={event => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  handleProfileMenu(event);
                }
              }}
              role="button"
              tabIndex={0}
              className={classes.profileTrigger}
            >
              <div className={classes.userInfoPanel}>
                <Typography noWrap className={classes.userInfoName}>
                  {user?.name || currentUser?.name || "-"}
                </Typography>
                <Typography noWrap className={classes.userInfoCompany}>
                  {user?.company?.name || "-"}
                </Typography>
              </div>
              <div className={classes.profileAvatarSlot}>
                <Avatar className={classes.avatar}>
                  {initialsOf(user?.name || currentUser?.name)}
                </Avatar>
              </div>
            </div>
            <Menu
              id="menu-appbar"
              anchorEl={anchorEl}
              getContentAnchorEl={null}
              anchorOrigin={{
                vertical: "bottom",
                horizontal: "right"
              }}
              transformOrigin={{
                vertical: "top",
                horizontal: "right"
              }}
              open={menuOpen}
              onClose={handleCloseProfileMenu}
            >
              <div className={classes.userMenuInfoContainer}>
                <Typography className={classes.userMenuInfoLine}>
                  {i18n.t("common.name")}: {user?.name || "-"}
                </Typography>
                <Typography className={classes.userMenuInfoLine}>
                  {i18n.t("common.company")}: {user?.company?.name || "-"}
                </Typography>
                {shouldShowCompanyDueDate && (
                  <Typography className={classes.userMenuInfoLine}>
                    {i18n.t(
                      "mainDrawer.appBar.user.subscriptionValidUntilLabel"
                    )}
                    : {companyDueDateText}
                  </Typography>
                )}
              </div>
              <Divider />
              <MenuItem onClick={handleOpenUserModal}>
                {i18n.t("mainDrawer.appBar.user.profile")}
              </MenuItem>
              <MenuItem onClick={toggleColorMode}>
                {theme.mode === "dark"
                  ? i18n.t("mainDrawer.appBar.user.lightmode")
                  : i18n.t("mainDrawer.appBar.user.darkmode")}
              </MenuItem>
              <NestedMenuItem
                label={i18n.t("mainDrawer.appBar.user.language")}
                parentMenuOpen={menuOpen}
              >
                {Object.keys(messages).map(m => (
                  <MenuItem onClick={() => handleChooseLanguage(m)}>
                    <div
                      style={{
                        fontWeight: currentLanguage === m ? "bold" : "normal"
                      }}
                    >
                      {messages[m].translations.mainDrawer.appBar.i18n.language}
                    </div>
                  </MenuItem>
                ))}
              </NestedMenuItem>
              <MenuItem onClick={handleOpenAboutModal}>
                {i18n.t("about.aboutthe")}{" "}
                {theme.appName}
              </MenuItem>
              <MenuItem onClick={handleClickLogout}>
                {i18n.t("mainDrawer.appBar.user.logout")}
              </MenuItem>
            </Menu>
          </div>
        </Toolbar>
      </AppBar>
      <NewTicketModal
        modalOpen={!!newTicketContact}
        contact={newTicketContact}
        onClose={ticket => {
          setNewTicketContact(null);
          if (ticket !== undefined && ticket.uuid !== undefined) {
            history.push(`/tickets/${ticket.uuid}`);
          }
        }}
      />
      <main className={classes.content}>
        {!fullScreenChat && <div className={classes.appBarSpacer} />}
        <OnlyForSuperUser user={currentUser} yes={() => <GoogleAnalytics />} />
        {/* Entrada suave a cada troca de tela (por seção, para não remontar
            a tela de atendimento ao trocar de conversa). */}
        <div key={pageKey} className={`${classes.pageWrap} tz-page-enter`}>
          {children ? children : null}
        </div>
      </main>
    </div>
  );
};

export default LoggedInLayout;
